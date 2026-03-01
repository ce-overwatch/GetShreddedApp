import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { getDayOfWeek } from "@/lib/utils/date-helpers";
import {
  getNutritionForDay,
  getTrainingDayNames,
} from "@/lib/utils/program-plan-helpers";

type AdherenceColor = "green" | "amber" | "red" | "gray" | "rest";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const monthParam = req.nextUrl.searchParams.get("month");
    const yearParam = req.nextUrl.searchParams.get("year");

    const now = new Date();
    const month = monthParam ? parseInt(monthParam) : now.getMonth();
    const year = yearParam ? parseInt(yearParam) : now.getFullYear();

    // First and last day of month
    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);

    // Get active program
    const program = await prisma.program.findFirst({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
      },
      select: {
        id: true,
        startDate: true,
        endDate: true,
        durationWeeks: true,
        trainingPlan: true,
        nutritionPlan: true,
        dailyCalories: true,
      },
    });

    if (!program) {
      return NextResponse.json(
        { success: false, error: "No active program" },
        { status: 404 }
      );
    }

    // Get meal and workout logs with calories for adherence scoring
    const [mealLogs, workoutLogs] = await Promise.all([
      prisma.mealLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        select: { date: true, calories: true },
      }),
      prisma.workoutLog.findMany({
        where: {
          userId: session.user.id,
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        select: { date: true },
      }),
    ]);

    // Aggregate by date string
    const mealCountsByDate: Record<string, number> = {};
    const caloriesByDate: Record<string, number> = {};
    for (const log of mealLogs) {
      const key = log.date.toISOString().split("T")[0];
      mealCountsByDate[key] = (mealCountsByDate[key] ?? 0) + 1;
      caloriesByDate[key] = (caloriesByDate[key] ?? 0) + log.calories;
    }

    const workoutCountsByDate: Record<string, number> = {};
    for (const log of workoutLogs) {
      const key = log.date.toISOString().split("T")[0];
      workoutCountsByDate[key] = (workoutCountsByDate[key] ?? 0) + 1;
    }

    // Determine training days from plan
    const trainingDaySet = getTrainingDayNames(program.trainingPlan);
    const trainingDays = Array.from(trainingDaySet);

    // Compute adherence color per date
    const adherenceByDate: Record<string, AdherenceColor> = {};
    const programStart = program.startDate?.toISOString().split("T")[0] ?? null;
    const programEnd = program.endDate?.toISOString().split("T")[0] ?? null;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

      // Skip dates outside program range
      if (!programStart || !programEnd || dateStr < programStart || dateStr > programEnd) {
        continue;
      }

      // Skip future dates
      const todayStr = now.toISOString().split("T")[0];
      if (dateStr > todayStr) continue;

      const dateObj = new Date(year, month, d);
      const dayOfWeek = getDayOfWeek(dateObj);
      const isTraining = trainingDaySet.has(dayOfWeek);
      const hasMeals = (mealCountsByDate[dateStr] ?? 0) > 0;
      const hasWorkout = (workoutCountsByDate[dateStr] ?? 0) > 0;

      if (!hasMeals && !hasWorkout) {
        // No data logged
        adherenceByDate[dateStr] = isTraining ? "gray" : "rest";
        continue;
      }

      // Get calorie target for this day
      const dayNutrition = getNutritionForDay(program.nutritionPlan, program.trainingPlan, dayOfWeek);
      const dayTarget = dayNutrition?.calories ?? program.dailyCalories;
      const consumed = caloriesByDate[dateStr] ?? 0;

      // Score adherence: combine nutrition + workout (if training day)
      let score = 0;
      let maxScore = 0;

      // Nutrition score (worth 1 point)
      if (hasMeals && dayTarget > 0) {
        const ratio = consumed / dayTarget;
        if (ratio >= 0.9 && ratio <= 1.1) score += 1; // within ±10%
        else if (ratio >= 0.7 && ratio <= 1.3) score += 0.5; // within ±30%
        maxScore += 1;
      } else if (dayTarget > 0) {
        maxScore += 1; // missed nutrition counts against
      }

      // Workout score (worth 1 point, only on training days)
      if (isTraining) {
        maxScore += 1;
        if (hasWorkout) score += 1;
      }

      if (maxScore === 0) {
        adherenceByDate[dateStr] = "rest";
      } else {
        const pct = (score / maxScore) * 100;
        if (pct >= 90) adherenceByDate[dateStr] = "green";
        else if (pct >= 70) adherenceByDate[dateStr] = "amber";
        else adherenceByDate[dateStr] = "red";
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        month,
        year,
        programStartDate: program.startDate?.toISOString() ?? null,
        programEndDate: program.endDate?.toISOString() ?? null,
        trainingDays,
        mealCountsByDate,
        workoutCountsByDate,
        adherenceByDate,
      },
    });
  } catch (error) {
    console.error("Calendar API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load calendar data" },
      { status: 500 }
    );
  }
}
