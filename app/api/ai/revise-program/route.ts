import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { reviseProgram } from "@/lib/ai/revise-program";
import type { ProgramOutput } from "@/lib/ai/schemas/program";
import { aiLimiter } from "@/lib/utils/rate-limit";
import { getLocaleFromCookie, LOCALE_COOKIE_NAME } from "@/lib/i18n";
import { updateProgramWithLock } from "@/lib/db/optimistic-lock";

export async function POST(req: NextRequest) {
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

    const body = await req.json();
    const { programId, revisionRequest } = body as {
      programId: string;
      revisionRequest: string;
    };

    if (!programId || !revisionRequest?.trim()) {
      return NextResponse.json(
        { success: false, error: "programId and revisionRequest are required" },
        { status: 400 }
      );
    }

    if (revisionRequest.length > 1000) {
      return NextResponse.json(
        { success: false, error: "Revision request must be 1000 characters or less" },
        { status: 400 }
      );
    }

    console.log(`[${requestId}] Program revision requested by user ${session.user.id}`);

    // Fetch the DRAFT program
    const program = await prisma.program.findFirst({
      where: {
        id: programId,
        userId: session.user.id,
        status: "DRAFT",
      },
    });

    if (!program) {
      return NextResponse.json(
        { success: false, error: "Draft program not found" },
        { status: 404 }
      );
    }

    // Fetch user profile
    const profile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, error: "User profile not found" },
        { status: 400 }
      );
    }

    // Reconstruct ProgramOutput from DB fields
    const currentProgram: ProgramOutput = {
      name: program.name,
      durationWeeks: program.durationWeeks,
      dailyCalories: program.dailyCalories,
      proteinGrams: program.proteinGrams,
      carbsGrams: program.carbsGrams,
      fatGrams: program.fatGrams,
      nutritionPlan: program.nutritionPlan as ProgramOutput["nutritionPlan"],
      trainingPlan: program.trainingPlan as ProgramOutput["trainingPlan"],
      weeklyMilestones: program.weeklyMilestones as unknown as ProgramOutput["weeklyMilestones"],
    };

    // Read locale from cookie
    const cookieStore = await cookies();
    const locale = getLocaleFromCookie(cookieStore.get(LOCALE_COOKIE_NAME)?.value);

    // Call AI revision
    const revisedData = await reviseProgram(
      profile,
      currentProgram,
      revisionRequest.trim(),
      requestId,
      locale
    );

    // Update existing DRAFT with revised data (optimistic lock)
    const updated = await updateProgramWithLock(program.id, program.version, {
      name: revisedData.name,
      durationWeeks: revisedData.durationWeeks,
      dailyCalories: revisedData.dailyCalories,
      proteinGrams: revisedData.proteinGrams,
      carbsGrams: revisedData.carbsGrams,
      fatGrams: revisedData.fatGrams,
      nutritionPlan: revisedData.nutritionPlan as object,
      trainingPlan: revisedData.trainingPlan as object,
      weeklyMilestones: revisedData.weeklyMilestones as object[],
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Program was modified by another request. Please try again." },
        { status: 409 }
      );
    }

    console.log(`[${requestId}] Program revised and saved: ${updated.id} (v${updated.version})`);

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id,
        name: updated.name,
        durationWeeks: updated.durationWeeks,
        dailyCalories: updated.dailyCalories,
        proteinGrams: updated.proteinGrams,
        carbsGrams: updated.carbsGrams,
        fatGrams: updated.fatGrams,
        nutritionPlan: updated.nutritionPlan,
        trainingPlan: updated.trainingPlan,
        weeklyMilestones: updated.weeklyMilestones,
      },
    });
  } catch (error) {
    console.error(`[${requestId}] Program revision error:`, error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to revise program",
      },
      { status: 500 }
    );
  }
}
