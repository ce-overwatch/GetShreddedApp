import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { createCheckInSchema } from "@/lib/types/check-in";
import { generateWeeklyReview } from "@/lib/ai/generate-weekly-review";
import { generateTrainingAdjustment } from "@/lib/ai/generate-training-adjustment";
import {
  getWeekNumber,
  getWeekDateRange,
  calculateNutritionAdherence,
  calculateTrainingAdherence,
} from "@/lib/utils/adherence-calculations";
import type { WeeklyCheckInOutput } from "@/lib/ai/schemas/weekly-check-in";
import type { TrainingAdjustmentOutput } from "@/lib/ai/schemas/training-adjustment";
import { getLocaleFromCookie, LOCALE_COOKIE_NAME } from "@/lib/i18n";
import { updateProgramWithLock } from "@/lib/db/optimistic-lock";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = createCheckInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid data", details: parsed.error.issues },
        { status: 400 }
      );
    }

    // Get active program
    const program = await prisma.program.findFirst({
      where: { userId: session.user.id, status: "ACTIVE" },
    });
    if (!program || !program.startDate) {
      return NextResponse.json(
        { success: false, error: "No active program found" },
        { status: 404 }
      );
    }

    // Get user profile
    const profile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (!profile) {
      return NextResponse.json(
        { success: false, error: "Profile not found" },
        { status: 404 }
      );
    }

    // Compute week number
    const weekNumber = getWeekNumber(program.startDate, new Date());

    // Check for duplicate check-in this week
    const existingCheckIn = await prisma.weeklyCheckIn.findFirst({
      where: { userId: session.user.id, weekNumber },
    });
    if (existingCheckIn) {
      return NextResponse.json(
        { success: false, error: "Check-in already exists for this week", data: existingCheckIn },
        { status: 409 }
      );
    }

    // Get week date range for adherence calculations
    const { start, end } = getWeekDateRange(program.startDate, weekNumber);

    // Query meal logs, workout logs, and activity logs for the week
    const [mealLogs, workoutLogs, activityLogs] = await Promise.all([
      prisma.mealLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: start, lte: end },
        },
      }),
      prisma.workoutLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: start, lte: end },
        },
      }),
      prisma.dailyActivityLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: start, lte: end },
        },
      }),
    ]);

    // Aggregate activity data
    const activityData = activityLogs.length > 0
      ? {
          avgSteps: Math.round(
            activityLogs.reduce((sum, log) => sum + (log.steps ?? 0), 0) /
              activityLogs.filter((l) => l.steps != null).length || 0
          ),
          avgActivityLevel: (() => {
            const levels = activityLogs
              .filter((l) => l.activityLevel != null)
              .map((l) => l.activityLevel!);
            if (levels.length === 0) return "Unknown";
            const counts: Record<string, number> = {};
            for (const l of levels) {
              counts[l] = (counts[l] ?? 0) + 1;
            }
            return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
              .replace(/_/g, " ")
              .toLowerCase();
          })(),
          daysLogged: activityLogs.length,
        }
      : undefined;

    // Calculate adherence
    const trainingPlan = program.trainingPlan as unknown as { schedule: { day: string }[] };
    const trainingDaysPerWeek = trainingPlan?.schedule?.length ?? 0;

    const nutritionAdherence = calculateNutritionAdherence(
      mealLogs,
      program.dailyCalories,
      start,
      end
    );
    const trainingAdherence = calculateTrainingAdherence(
      workoutLogs,
      trainingDaysPerWeek,
      start,
      end
    );

    // Get weight/BF history from previous check-ins
    const previousCheckIns = await prisma.weeklyCheckIn.findMany({
      where: { userId: session.user.id },
      orderBy: { weekNumber: "asc" },
    });

    const weightHistory = previousCheckIns
      .filter((c) => c.weight != null)
      .map((c) => ({ week: c.weekNumber, weight: c.weight! }));
    weightHistory.push({ week: weekNumber, weight: parsed.data.weight });

    const bodyFatHistory = previousCheckIns
      .filter((c) => c.bodyFat != null)
      .map((c) => ({ week: c.weekNumber, bodyFat: c.bodyFat! }));
    bodyFatHistory.push({ week: weekNumber, bodyFat: parsed.data.bodyFat });

    // Read locale from cookie
    const cookieStore = await cookies();
    const locale = getLocaleFromCookie(cookieStore.get(LOCALE_COOKIE_NAME)?.value);

    // Generate AI review
    const requestId = `checkin-${session.user.id}-w${weekNumber}`;
    let aiResult: WeeklyCheckInOutput;
    try {
      aiResult = await generateWeeklyReview(
        {
          currentWeek: weekNumber,
          totalWeeks: program.durationWeeks,
          sex: profile.sex || "MALE",
          currentWeight: parsed.data.weight,
          currentBodyFat: parsed.data.bodyFat,
          weightHistory,
          bodyFatHistory,
          currentCalories: program.dailyCalories,
          currentProtein: program.proteinGrams,
          currentCarbs: program.carbsGrams,
          currentFat: program.fatGrams,
          nutritionAdherence,
          trainingAdherence,
          measurements: {
            waist: parsed.data.waist,
            chest: parsed.data.chest,
            arms: parsed.data.arms,
          },
          targetBodyFat: profile.targetBodyFat ?? undefined,
          targetWeight: profile.targetWeight ?? undefined,
          coachingTone: profile.coachingTone ?? undefined,
          activityData,
        },
        requestId,
        locale
      );
    } catch (aiError) {
      console.error(`[${requestId}] AI review failed:`, aiError);
      // Create check-in without AI summary rather than failing entirely
      aiResult = {
        weekSummary: "AI analysis is temporarily unavailable.",
        progressAssessment: "ON_TRACK",
        adjustments: [],
        coachingNote: "Keep following your plan this week. We'll have a full analysis next time.",
        focusNextWeek: "Maintain consistency with your nutrition and training.",
      };
    }

    // Generate training adjustment
    let trainingResult: TrainingAdjustmentOutput | null = null;
    try {
      const trainingPlan = program.trainingPlan as unknown as {
        schedule: {
          day: string;
          workout: string;
          exercises: { name: string; sets: number; reps: string; rest: string }[];
        }[];
      };

      // Get previous week's workout logs for progressive overload comparison
      const prevWeekRange = getWeekDateRange(program.startDate, Math.max(1, weekNumber - 1));
      const previousWeekWorkouts = weekNumber > 1
        ? await prisma.workoutLog.findMany({
            where: {
              userId: session.user.id,
              date: { gte: prevWeekRange.start, lte: prevWeekRange.end },
            },
          })
        : [];

      // Only run training adjustment if we have workout data
      if (workoutLogs.length > 0 && trainingPlan?.schedule) {
        const mapWorkoutLog = (log: typeof workoutLogs[number]) => ({
          day: new Date(log.date).toLocaleDateString("en-US", { weekday: "long" }),
          exercises: (log.exercises as unknown as {
            name: string;
            targetSets: number;
            targetReps: string;
            rest: string;
            sets: { setNumber: number; reps: number; weight: number; completed: boolean }[];
          }[]) || [],
        });

        trainingResult = await generateTrainingAdjustment(
          {
            currentWeek: weekNumber,
            trainingPlan,
            thisWeekWorkouts: workoutLogs.map(mapWorkoutLog),
            previousWeekWorkouts: previousWeekWorkouts.map(mapWorkoutLog),
            trainingAdherence,
            coachingTone: profile.coachingTone ?? undefined,
          },
          `${requestId}-training`,
          locale
        );
      }
    } catch (trainingError) {
      console.error(`[${requestId}] Training adjustment failed:`, trainingError);
      // Non-fatal — nutrition adjustments still proceed
    }

    // Create check-in record + health entry in a transaction
    const [checkIn] = await prisma.$transaction([
      prisma.weeklyCheckIn.create({
        data: {
          userId: session.user.id,
          weekNumber,
          date: new Date(),
          weight: parsed.data.weight,
          bodyFat: parsed.data.bodyFat,
          waist: parsed.data.waist ?? null,
          chest: parsed.data.chest ?? null,
          arms: parsed.data.arms ?? null,
          photoUrl: parsed.data.photoUrl ?? null,
          nutritionAdherence,
          trainingAdherence,
          aiSummary: JSON.parse(JSON.stringify(aiResult)),
          adjustments: JSON.parse(JSON.stringify(aiResult.adjustments)),
        },
      }),
      prisma.healthEntry.create({
        data: {
          userId: session.user.id,
          weight: parsed.data.weight,
          bodyFat: parsed.data.bodyFat,
          waist: parsed.data.waist ?? null,
          chest: parsed.data.chest ?? null,
          arms: parsed.data.arms ?? null,
        },
      }),
    ]);

    // Apply adjustments to program if any
    const programUpdates: Record<string, unknown> = {};

    if (aiResult.adjustments.length > 0) {
      for (const adj of aiResult.adjustments) {
        programUpdates[adj.field] = adj.newValue;
      }
      console.log(`[${requestId}] Nutrition adjustments:`, programUpdates);
    }

    if (trainingResult?.updatedSchedule) {
      programUpdates.trainingPlan = trainingResult.updatedSchedule;
      console.log(`[${requestId}] Training plan updated with ${trainingResult.exerciseAdjustments.length} exercise adjustments`);
    }

    if (Object.keys(programUpdates).length > 0) {
      const updated = await updateProgramWithLock(
        program.id,
        program.version,
        programUpdates
      );
      if (!updated) {
        console.warn(`[${requestId}] Program version conflict — another update was applied first`);
      } else {
        console.log(`[${requestId}] Program updated successfully (v${program.version} -> v${updated.version})`);
      }
    }

    // Fetch previous week's check-in for comparison
    const previousWeek = previousCheckIns.length > 0
      ? previousCheckIns[previousCheckIns.length - 1]
      : null;

    return NextResponse.json(
      {
        success: true,
        data: {
          checkIn,
          aiSummary: aiResult,
          trainingAdjustment: trainingResult,
          nutritionAdherence,
          trainingAdherence,
          previousWeek: previousWeek
            ? {
                weight: previousWeek.weight,
                bodyFat: previousWeek.bodyFat,
                nutritionAdherence: previousWeek.nutritionAdherence,
                trainingAdherence: previousWeek.trainingAdherence,
              }
            : null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Check-in error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process check-in" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const checkIns = await prisma.weeklyCheckIn.findMany({
      where: { userId: session.user.id },
      orderBy: { weekNumber: "asc" },
    });

    return NextResponse.json({ success: true, data: checkIns });
  } catch (error) {
    console.error("Get check-ins error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load check-ins" },
      { status: 500 }
    );
  }
}
