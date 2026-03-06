import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { generateProgram } from "@/lib/ai/generate-program";
import { aiLimiter, acquireInFlight, releaseInFlight } from "@/lib/utils/rate-limit";
import { getLocaleFromCookie, LOCALE_COOKIE_NAME } from "@/lib/i18n";

export async function POST() {
  const requestId = uuidv4().slice(0, 8);

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { allowed, retryAfterMs } = aiLimiter.check(session.user.id);
    if (!allowed) {
      return NextResponse.json(
        { success: false, error: "Too many requests" },
        { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
      );
    }

    console.log(`[${requestId}] Program generation requested by user ${session.user.id}`);

    // Fetch user profile
    const profile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, error: "User profile not found. Complete onboarding first." },
        { status: 400 }
      );
    }

    // Validate minimum required fields
    if (!profile.age || !profile.sex || !profile.weight || !profile.height) {
      return NextResponse.json(
        { success: false, error: "Incomplete profile data. Please complete all onboarding steps." },
        { status: 400 }
      );
    }

    // Prevent duplicate generation — if a DRAFT already exists, return it
    const existingDraft = await prisma.program.findFirst({
      where: { userId: session.user.id, status: "DRAFT" },
    });
    if (existingDraft) {
      console.log(`[${requestId}] Returning existing DRAFT: ${existingDraft.id}`);
      return NextResponse.json({
        success: true,
        data: {
          id: existingDraft.id,
          name: existingDraft.name,
          durationWeeks: existingDraft.durationWeeks,
          dailyCalories: existingDraft.dailyCalories,
          proteinGrams: existingDraft.proteinGrams,
          carbsGrams: existingDraft.carbsGrams,
          fatGrams: existingDraft.fatGrams,
          nutritionPlan: existingDraft.nutritionPlan,
          trainingPlan: existingDraft.trainingPlan,
          weeklyMilestones: existingDraft.weeklyMilestones,
        },
      });
    }

    // Read locale from cookie
    const cookieStore = await cookies();
    const locale = getLocaleFromCookie(cookieStore.get(LOCALE_COOKIE_NAME)?.value);

    // Prevent concurrent generation for the same user
    const lockKey = `generate-program:${session.user.id}`;
    if (!acquireInFlight(lockKey)) {
      return NextResponse.json(
        { success: false, error: "Program generation already in progress" },
        { status: 409 }
      );
    }

    let programData;
    try {
      // Generate program via Claude
      programData = await generateProgram(profile, requestId, locale);
    } finally {
      releaseInFlight(lockKey);
    }

    // Save as DRAFT program
    const program = await prisma.program.create({
      data: {
        userId: session.user.id,
        status: "DRAFT",
        name: programData.name,
        durationWeeks: programData.durationWeeks,
        dailyCalories: programData.dailyCalories,
        proteinGrams: programData.proteinGrams,
        carbsGrams: programData.carbsGrams,
        fatGrams: programData.fatGrams,
        nutritionPlan: programData.nutritionPlan as object,
        trainingPlan: programData.trainingPlan as object,
        weeklyMilestones: programData.weeklyMilestones as object[],
      },
    });

    console.log(`[${requestId}] Program saved as DRAFT: ${program.id}`);

    return NextResponse.json({
      success: true,
      data: {
        id: program.id,
        name: program.name,
        durationWeeks: program.durationWeeks,
        dailyCalories: program.dailyCalories,
        proteinGrams: program.proteinGrams,
        carbsGrams: program.carbsGrams,
        fatGrams: program.fatGrams,
        nutritionPlan: program.nutritionPlan,
        trainingPlan: program.trainingPlan,
        weeklyMilestones: program.weeklyMilestones,
      },
    });
  } catch (error) {
    console.error(`[${requestId}] Program generation error:`, error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to generate program",
      },
      { status: 500 }
    );
  }
}
