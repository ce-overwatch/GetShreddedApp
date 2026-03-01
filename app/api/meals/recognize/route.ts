import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { formatDateForQuery, getDayOfWeek } from "@/lib/utils/date-helpers";
import { calculateMacroTotals } from "@/lib/utils/macro-calculations";
import { generateMealRecognition } from "@/lib/ai/generate-meal-recognition";
import { getNutritionForDay } from "@/lib/utils/program-plan-helpers";
import { randomUUID } from "crypto";
import { aiHighLimiter } from "@/lib/utils/rate-limit";
import { getLocaleFromCookie, LOCALE_COOKIE_NAME } from "@/lib/i18n";

const MAX_IMAGE_SIZE = 4 * 1024 * 1024; // 4MB

export async function POST(req: NextRequest) {
  const requestId = randomUUID().slice(0, 8);

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { allowed, retryAfterMs } = aiHighLimiter.check(session.user.id);
    if (!allowed) {
      return NextResponse.json(
        { success: false, error: "Too many requests" },
        { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
      );
    }

    const body = await req.json();
    const { image } = body as { image?: string };

    if (!image || typeof image !== "string") {
      return NextResponse.json(
        { success: false, error: "Image is required (base64 data URL)" },
        { status: 400 }
      );
    }

    // Check approximate base64 size (base64 is ~4/3 the original size)
    const base64Data = image.split(",")[1] || image;
    if (base64Data.length > MAX_IMAGE_SIZE * 1.37) {
      return NextResponse.json(
        { success: false, error: "Image too large. Maximum 4MB." },
        { status: 400 }
      );
    }

    // Get active program and today's consumed macros
    const date = new Date();
    const dayOfWeek = getDayOfWeek(date);
    const { start, end } = formatDateForQuery(date);

    const [program, mealLogs] = await Promise.all([
      prisma.program.findFirst({
        where: { userId: session.user.id, status: "ACTIVE" },
      }),
      prisma.mealLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: start, lte: end },
        },
      }),
    ]);

    if (!program) {
      return NextResponse.json(
        { success: false, error: "No active program" },
        { status: 404 }
      );
    }

    const todayNutrition = getNutritionForDay(program.nutritionPlan, program.trainingPlan, dayOfWeek);

    const targets = todayNutrition
      ? {
          calories: todayNutrition.calories,
          protein: todayNutrition.protein,
          carbs: todayNutrition.carbs,
          fat: todayNutrition.fat,
        }
      : {
          calories: program.dailyCalories,
          protein: program.proteinGrams,
          carbs: program.carbsGrams,
          fat: program.fatGrams,
        };

    const consumed = calculateMacroTotals(
      mealLogs.map((m) => ({
        calories: m.calories,
        protein: m.protein,
        carbs: m.carbs,
        fat: m.fat,
      }))
    );

    const cookieStore = await cookies();
    const locale = getLocaleFromCookie(cookieStore.get(LOCALE_COOKIE_NAME)?.value);

    console.log(`[${requestId}] Meal recognition request from user ${session.user.id}`);

    const result = await generateMealRecognition(image, { targets, consumed }, requestId, locale);

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error(`[${requestId}] Meal recognition error:`, error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to recognize meal",
      },
      { status: 500 }
    );
  }
}
