import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import {
  getDayOfWeek,
  getProgramDayNumber,
  formatDateForQuery,
} from "@/lib/utils/date-helpers";
import { getWeekNumber, getWeekDateRange } from "@/lib/utils/adherence-calculations";
import { calculateMacroTotals } from "@/lib/utils/macro-calculations";
import { detectMissedWorkouts } from "@/lib/utils/missed-workouts";
import {
  getNutritionForDay,
  getWorkoutForDay,
  buildTrainingDayMap,
} from "@/lib/utils/program-plan-helpers";
import type {
  DaySummary,
  TrainingDay,
  PlannedMeal,
} from "@/lib/types/program";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const dateParam = req.nextUrl.searchParams.get("date");
    const date = dateParam ? new Date(dateParam) : new Date();
    const dayOfWeek = getDayOfWeek(date);
    const { start, end } = formatDateForQuery(date);

    // Get active program
    const program = await prisma.program.findFirst({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
      },
    });

    if (!program) {
      return NextResponse.json(
        { success: false, error: "No active program" },
        { status: 404 }
      );
    }

    // Get today's logs
    const [mealLogs, workoutLog] = await Promise.all([
      prisma.mealLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: start, lte: end },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.workoutLog.findFirst({
        where: {
          userId: session.user.id,
          date: { gte: start, lte: end },
        },
      }),
    ]);

    // Get today's planned nutrition and workout from stored AI format
    const todayNutrition = getNutritionForDay(program.nutritionPlan, program.trainingPlan, dayOfWeek);
    const todayWorkout = getWorkoutForDay(program.trainingPlan, dayOfWeek);
    const trainingDayMap = buildTrainingDayMap(program.trainingPlan);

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

    const plannedMeals: PlannedMeal[] = todayNutrition?.meals ?? [];

    const programDayNumber = program.startDate
      ? getProgramDayNumber(program.startDate, date)
      : 1;

    // Check for rescheduled workout in today's activity log
    const todayActivity = await prisma.dailyActivityLog.findFirst({
      where: {
        userId: session.user.id,
        date: { gte: start, lte: end },
      },
      select: { rescheduledWorkout: true },
    });

    const rescheduled = todayActivity?.rescheduledWorkout as {
      originalDay: string;
      workoutName: string;
      exercises: TrainingDay["exercises"];
    } | null;

    // Detect missed workouts for the current week
    let missedWorkouts;
    const isRestDay = todayWorkout === null;
    const workoutAlreadyLogged = workoutLog !== null;

    if ((isRestDay || workoutAlreadyLogged) && program.startDate) {
      const weekNum = getWeekNumber(program.startDate, date);
      const weekRange = getWeekDateRange(program.startDate, weekNum);

      const weekWorkoutLogs = await prisma.workoutLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: weekRange.start, lte: weekRange.end },
        },
        select: { date: true },
      });

      const detected = detectMissedWorkouts(
        trainingDayMap,
        weekWorkoutLogs,
        program.startDate,
        date
      );

      if (detected.length > 0) {
        // Filter out the workout that was rescheduled to today
        missedWorkouts = rescheduled
          ? detected.filter((m) => m.originalDay !== rescheduled.originalDay)
          : detected;
        if (missedWorkouts.length === 0) missedWorkouts = undefined;
      }
    }

    // If a workout was rescheduled to today, use it as the planned workout
    const effectiveWorkout = rescheduled
      ? { name: rescheduled.workoutName, exercises: rescheduled.exercises }
      : todayWorkout;

    const summary: DaySummary = {
      date: date.toISOString().split("T")[0],
      dayOfWeek,
      programDayNumber,
      isTrainingDay: todayWorkout !== null || rescheduled !== null,
      targets,
      consumed,
      plannedMeals,
      plannedWorkout: effectiveWorkout,
      loggedMeals: mealLogs.map((m) => ({
        id: m.id,
        name: m.name,
        mealType: m.mealType,
        calories: m.calories,
        protein: m.protein,
        carbs: m.carbs,
        fat: m.fat,
        logMethod: m.logMethod,
        createdAt: m.createdAt.toISOString(),
      })),
      workoutLogged: workoutLog !== null,
      workoutLogId: workoutLog?.id,
      missedWorkouts,
    };

    return NextResponse.json(
      { success: true, data: summary },
      { headers: { "Cache-Control": "private, max-age=60" } }
    );
  } catch (error) {
    console.error("Dashboard today error:", error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { success: false, error: `Failed to load today's data: ${message}` },
      { status: 500 }
    );
  }
}
