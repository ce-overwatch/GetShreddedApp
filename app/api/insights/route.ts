import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { getWeekDateRange } from "@/lib/utils/adherence-calculations";
import {
  aggregateWeightTrend,
  aggregateMacroAdherence,
  aggregateTrainingCompletion,
  aggregateTrainingVolume,
} from "@/lib/utils/monthly-aggregation";
import type {
  InsightsData,
  WeightTrendPoint,
  MacroAdherenceWeek,
  TrainingCompletionWeek,
  TrainingVolumeWeek,
} from "@/lib/types/insights";

interface ExerciseLog {
  sets: number;
  reps: number;
  weight: number;
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const range = req.nextUrl.searchParams.get("range") ?? "weekly";

    const program = await prisma.program.findFirst({
      where: { userId: session.user.id, status: "ACTIVE" },
    });
    if (!program || !program.startDate) {
      return NextResponse.json({
        success: true,
        data: {
          weightTrend: [],
          macroAdherence: [],
          trainingCompletion: [],
          trainingVolume: [],
          summary: {
            totalWeeks: 0,
            avgNutritionAdherence: 0,
            avgTrainingAdherence: 0,
            totalWorkouts: 0,
            weightChange: null,
            bodyFatChange: null,
          },
        } satisfies InsightsData,
      });
    }

    // Get all check-ins
    const checkIns = await prisma.weeklyCheckIn.findMany({
      where: { userId: session.user.id },
      orderBy: { weekNumber: "asc" },
    });

    // Build weight trend from check-ins
    const weightTrend: WeightTrendPoint[] = checkIns.map((ci) => ({
      week: ci.weekNumber,
      label: `Wk ${ci.weekNumber}`,
      weight: ci.weight,
      bodyFat: ci.bodyFat,
    }));

    // Get training plan schedule length
    const trainingPlan = program.trainingPlan as unknown as { schedule: { day: string }[] };
    const trainingDaysPerWeek = trainingPlan?.schedule?.length ?? 0;

    // For each program week with a check-in, aggregate data
    const macroAdherence: MacroAdherenceWeek[] = [];
    const trainingCompletion: TrainingCompletionWeek[] = [];
    const trainingVolume: TrainingVolumeWeek[] = [];

    const weeksToShow = checkIns.length > 0
      ? Math.max(...checkIns.map((c) => c.weekNumber))
      : 0;

    for (let week = 1; week <= weeksToShow; week++) {
      const { start, end } = getWeekDateRange(program.startDate, week);
      const weekLabel = `Wk ${week}`;

      // Aggregate meal calories for the week
      const weekMeals = await prisma.mealLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: start, lte: end },
        },
      });

      const totalCalories = weekMeals.reduce((sum, m) => sum + m.calories, 0);
      const daysWithMeals = new Set(
        weekMeals.map((m) => m.date.toISOString().split("T")[0])
      ).size;

      macroAdherence.push({
        week,
        label: weekLabel,
        targetCalories: program.dailyCalories * 7,
        actualCalories: totalCalories,
        daysLogged: daysWithMeals,
      });

      // Count workouts and compute volume
      const weekWorkouts = await prisma.workoutLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: start, lte: end },
        },
      });

      trainingCompletion.push({
        week,
        label: weekLabel,
        planned: trainingDaysPerWeek,
        completed: weekWorkouts.length,
      });

      // Compute training volume: sum(sets × reps × weight) across all exercises
      let totalVolume = 0;
      let totalSets = 0;
      for (const workout of weekWorkouts) {
        const exercises = workout.exercises as unknown as ExerciseLog[] | null;
        if (Array.isArray(exercises)) {
          for (const ex of exercises) {
            const sets = ex.sets ?? 0;
            const reps = ex.reps ?? 0;
            const weight = ex.weight ?? 0;
            totalVolume += sets * reps * weight;
            totalSets += sets;
          }
        }
      }

      trainingVolume.push({
        week,
        weekLabel,
        totalVolume: Math.round(totalVolume),
        totalSets,
      });
    }

    // Compute summary
    const totalWorkouts = trainingCompletion.reduce((sum, w) => sum + w.completed, 0);
    const avgNutrition =
      checkIns.length > 0
        ? Math.round(
            checkIns.reduce((sum, c) => sum + (c.nutritionAdherence ?? 0), 0) /
              checkIns.length
          )
        : 0;
    const avgTraining =
      checkIns.length > 0
        ? Math.round(
            checkIns.reduce((sum, c) => sum + (c.trainingAdherence ?? 0), 0) /
              checkIns.length
          )
        : 0;

    const firstCheckIn = checkIns[0];
    const lastCheckIn = checkIns[checkIns.length - 1];
    const weightChange =
      firstCheckIn?.weight != null && lastCheckIn?.weight != null
        ? Math.round((lastCheckIn.weight - firstCheckIn.weight) * 10) / 10
        : null;
    const bodyFatChange =
      firstCheckIn?.bodyFat != null && lastCheckIn?.bodyFat != null
        ? Math.round((lastCheckIn.bodyFat - firstCheckIn.bodyFat) * 10) / 10
        : null;

    let data: InsightsData = {
      weightTrend,
      macroAdherence,
      trainingCompletion,
      trainingVolume,
      summary: {
        totalWeeks: weeksToShow,
        avgNutritionAdherence: avgNutrition,
        avgTrainingAdherence: avgTraining,
        totalWorkouts,
        weightChange,
        bodyFatChange,
      },
    };

    // Aggregate to monthly if requested
    if (range === "monthly" && weeksToShow > 0) {
      data = {
        ...data,
        weightTrend: aggregateWeightTrend(weightTrend),
        macroAdherence: aggregateMacroAdherence(macroAdherence),
        trainingCompletion: aggregateTrainingCompletion(trainingCompletion),
        trainingVolume: aggregateTrainingVolume(trainingVolume),
      };
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Get insights error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load insights" },
      { status: 500 }
    );
  }
}
