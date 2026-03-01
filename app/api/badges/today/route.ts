import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import {
  getDayOfWeek,
  formatDateForQuery,
} from "@/lib/utils/date-helpers";
import { calculateMacroTotals } from "@/lib/utils/macro-calculations";
import { generateDailyNote } from "@/lib/ai/generate-daily-note";
import { getNutritionForDay, getWorkoutForDay } from "@/lib/utils/program-plan-helpers";
import type { Badge } from "@/lib/types/badges";
import { getLocaleFromCookie, LOCALE_COOKIE_NAME } from "@/lib/i18n";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const includeNote = req.nextUrl.searchParams.get("note") === "true";

    const today = new Date();
    const dayOfWeek = getDayOfWeek(today);
    const { start, end } = formatDateForQuery(today);

    // Fetch program, meals, workout, and activity in parallel
    const [program, mealLogs, workoutLog, activityLog] = await Promise.all([
      prisma.program.findFirst({
        where: { userId: session.user.id, status: "ACTIVE" },
      }),
      prisma.mealLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: start, lte: end },
        },
      }),
      prisma.workoutLog.findFirst({
        where: {
          userId: session.user.id,
          date: { gte: start, lte: end },
        },
      }),
      prisma.dailyActivityLog.findFirst({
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

    // Calculate targets and consumed
    const todayNutrition = getNutritionForDay(program.nutritionPlan, program.trainingPlan, dayOfWeek);
    const todayWorkout = getWorkoutForDay(program.trainingPlan, dayOfWeek);
    const isTrainingDay = todayWorkout !== null;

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

    // Compute badges
    const badges: Badge[] = [];

    // Nutrition On Track: within ±10% of calorie target
    const caloriePct = targets.calories > 0 ? consumed.calories / targets.calories : 0;
    badges.push({
      id: "nutrition-on-track",
      label: "Nutrition On Track",
      description: "Logged calories within 10% of target",
      earned: mealLogs.length > 0 && caloriePct >= 0.9 && caloriePct <= 1.1,
      icon: "utensils",
    });

    // Protein Hit: protein >= target
    badges.push({
      id: "protein-hit",
      label: "Protein Hit",
      description: "Hit your daily protein target",
      earned: mealLogs.length > 0 && consumed.protein >= targets.protein,
      icon: "beef",
    });

    // Workout Complete (only on training days)
    if (isTrainingDay) {
      badges.push({
        id: "workout-complete",
        label: "Workout Complete",
        description: "Completed today's planned workout",
        earned: workoutLog !== null,
        icon: "dumbbell",
      });
    }

    // Hydrated: water >= 2000ml
    const waterMl = activityLog?.waterMl ?? 0;
    badges.push({
      id: "hydrated",
      label: "Hydrated",
      description: "Drank at least 2L of water",
      earned: waterMl >= 2000,
      icon: "droplets",
    });

    // Activity Logged
    badges.push({
      id: "activity-logged",
      label: "Activity Logged",
      description: "Recorded your daily activity level",
      earned: activityLog?.activityLevel !== null && activityLog?.activityLevel !== undefined,
      icon: "footprints",
    });

    // Calculate logging streak
    const streak = await calculateStreak(session.user.id);

    // Generate AI coaching note (only if requested and user has logged data)
    let coachingNote: string | null = null;
    if (includeNote && mealLogs.length > 0) {
      try {
        const profile = await prisma.userProfile.findUnique({
          where: { userId: session.user.id },
          select: { coachingTone: true },
        });

        const cookieStore = await cookies();
        const locale = getLocaleFromCookie(cookieStore.get(LOCALE_COOKIE_NAME)?.value);

        const earnedCount = badges.filter((b) => b.earned).length;
        coachingNote = await generateDailyNote(
          {
            calorieTarget: targets.calories,
            caloriesConsumed: consumed.calories,
            proteinTarget: targets.protein,
            proteinConsumed: consumed.protein,
            workoutCompleted: workoutLog !== null,
            isTrainingDay,
            streak,
            earnedBadgeCount: earnedCount,
            totalBadgeCount: badges.length,
          },
          profile?.coachingTone ?? null,
          `badges-note-${session.user.id}-${today.toISOString().split("T")[0]}`,
          locale
        );
      } catch (err) {
        console.error("Failed to generate daily note:", err);
      }
    }

    // Calculate energy balance
    let energyBalance: { tdee: number; consumed: number; balance: number; isDeficit: boolean } | undefined;
    try {
      const { calculateBMR, calculateTDEE, estimateEnergyBalance } = await import(
        "@/lib/utils/tdee-calculator"
      );

      const [userProfile, latestHealth] = await Promise.all([
        prisma.userProfile.findUnique({
          where: { userId: session.user.id },
          select: { sex: true, height: true, age: true, activityLevel: true },
        }),
        prisma.healthEntry.findFirst({
          where: { userId: session.user.id },
          orderBy: { createdAt: "desc" },
          select: { weight: true },
        }),
      ]);

      if (userProfile?.height && latestHealth?.weight && userProfile.age) {
        const bmr = calculateBMR(
          userProfile.sex ?? "male",
          latestHealth.weight,
          userProfile.height,
          userProfile.age
        );
        const tdee = calculateTDEE(bmr, userProfile.activityLevel ?? "sedentary");
        energyBalance = estimateEnergyBalance(tdee, consumed.calories);
      }
    } catch (err) {
      console.error("Failed to calculate energy balance:", err);
    }

    return NextResponse.json({
      success: true,
      data: { badges, streak, coachingNote, energyBalance },
    });
  } catch (error) {
    console.error("Badges API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to compute badges" },
      { status: 500 }
    );
  }
}

async function calculateStreak(userId: string): Promise<number> {
  let streak = 0;
  const now = new Date();

  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(now);
    checkDate.setDate(checkDate.getDate() - i);
    const { start, end } = formatDateForQuery(checkDate);

    const hasMeal = await prisma.mealLog.findFirst({
      where: {
        userId,
        date: { gte: start, lte: end },
      },
      select: { id: true },
    });

    if (hasMeal) {
      streak++;
    } else {
      // If it's today and no meals yet, don't break the streak — skip to yesterday
      if (i === 0) continue;
      break;
    }
  }

  return streak;
}
