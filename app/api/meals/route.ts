import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { createMealLogSchema } from "@/lib/types/meal";
import { formatDateForQuery } from "@/lib/utils/date-helpers";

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
    const parsed = createMealLogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid data", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const meal = await prisma.mealLog.create({
      data: {
        userId: session.user.id,
        date: new Date(),
        ...parsed.data,
      },
    });

    // Fetch daily summary: today's totals + program targets
    const { start, end } = formatDateForQuery(new Date());
    const [todayMeals, program] = await Promise.all([
      prisma.mealLog.findMany({
        where: { userId: session.user.id, date: { gte: start, lte: end } },
        select: { calories: true, protein: true, carbs: true, fat: true },
      }),
      prisma.program.findFirst({
        where: { userId: session.user.id, status: "ACTIVE" },
        select: { dailyCalories: true, proteinGrams: true, carbsGrams: true, fatGrams: true },
      }),
    ]);

    const totalCalories = todayMeals.reduce((sum, m) => sum + m.calories, 0);
    const totalProtein = todayMeals.reduce((sum, m) => sum + (m.protein ?? 0), 0);
    const totalCarbs = todayMeals.reduce((sum, m) => sum + (m.carbs ?? 0), 0);
    const totalFat = todayMeals.reduce((sum, m) => sum + (m.fat ?? 0), 0);

    const dailySummary = {
      calorieTarget: program?.dailyCalories ?? 0,
      proteinTarget: program?.proteinGrams ?? 0,
      carbsTarget: program?.carbsGrams ?? 0,
      fatTarget: program?.fatGrams ?? 0,
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
    };

    return NextResponse.json(
      { success: true, data: { mealLog: meal, dailySummary } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create meal log error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to log meal" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await req.json();
    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { success: false, error: "Meal log ID is required" },
        { status: 400 }
      );
    }

    // Ensure the meal belongs to this user
    const meal = await prisma.mealLog.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!meal) {
      return NextResponse.json(
        { success: false, error: "Meal log not found" },
        { status: 404 }
      );
    }

    await prisma.mealLog.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete meal log error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete meal" },
      { status: 500 }
    );
  }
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

    const dateParam = req.nextUrl.searchParams.get("date");
    const date = dateParam ? new Date(dateParam) : new Date();
    const { start, end } = formatDateForQuery(date);

    const meals = await prisma.mealLog.findMany({
      where: {
        userId: session.user.id,
        date: { gte: start, lte: end },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ success: true, data: meals });
  } catch (error) {
    console.error("Get meals error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load meals" },
      { status: 500 }
    );
  }
}
