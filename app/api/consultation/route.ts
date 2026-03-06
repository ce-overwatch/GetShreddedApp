import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { formatDateForQuery, getDayOfWeek } from "@/lib/utils/date-helpers";
import { calculateMacroTotals } from "@/lib/utils/macro-calculations";
import { consultationRequestSchema } from "@/lib/types/consultation";
import {
  streamMealConsultation,
  streamWorkoutConsultation,
} from "@/lib/ai/generate-consultation";
import { getNutritionForDay, getWorkoutForDay } from "@/lib/utils/program-plan-helpers";
import type { TrainingDay } from "@/lib/types/program";
import { randomUUID } from "crypto";
import { aiHighLimiter } from "@/lib/utils/rate-limit";
import { getLocaleFromCookie, LOCALE_COOKIE_NAME } from "@/lib/i18n";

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
    const parsed = consultationRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid request", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { question, type, image } = parsed.data;

    // Validate image size if present (4MB max base64)
    if (image && image.length > 4 * 1024 * 1024 * 1.37) {
      return NextResponse.json(
        { success: false, error: "Image too large (max 4MB)" },
        { status: 400 }
      );
    }
    const date = new Date();
    const dayOfWeek = getDayOfWeek(date);
    const { start, end } = formatDateForQuery(date);

    const [program, profile, mealLogs] = await Promise.all([
      prisma.program.findFirst({
        where: { userId: session.user.id, status: "ACTIVE" },
      }),
      prisma.userProfile.findUnique({
        where: { userId: session.user.id },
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

    const cookieStore = await cookies();
    const locale = getLocaleFromCookie(cookieStore.get(LOCALE_COOKIE_NAME)?.value);

    const todayNutrition = getNutritionForDay(program.nutritionPlan, program.trainingPlan, dayOfWeek);
    const todayWorkout: TrainingDay | null = getWorkoutForDay(program.trainingPlan, dayOfWeek);
    const coachingTone = profile?.coachingTone ?? null;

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

    const stream =
      type === "meal"
        ? streamMealConsultation(question, { targets, consumed }, coachingTone, requestId, locale, image)
        : streamWorkoutConsultation(
            question,
            { todayWorkout, experienceLevel: profile?.experienceLevel ?? null },
            coachingTone,
            requestId,
            locale,
            image
          );

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err) {
          console.error(`[${requestId}] Stream error:`, err);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: "Stream failed" })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error(`[${requestId}] Consultation error:`, error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to get consultation",
      },
      { status: 500 }
    );
  }
}
