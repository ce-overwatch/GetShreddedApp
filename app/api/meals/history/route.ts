import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import type { MealHistoryItem } from "@/lib/types/meal";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const grouped = await prisma.mealLog.groupBy({
      by: ["name", "mealType"],
      where: {
        userId: session.user.id,
        date: { gte: thirtyDaysAgo },
      },
      _count: { name: true },
      _avg: {
        calories: true,
        protein: true,
        carbs: true,
        fat: true,
      },
      orderBy: { _count: { name: "desc" } },
      take: 20,
    });

    const items: MealHistoryItem[] = grouped.map((g) => ({
      name: g.name,
      mealType: g.mealType,
      count: g._count.name,
      avgCalories: Math.round(g._avg.calories ?? 0),
      avgProtein: Math.round(g._avg.protein ?? 0),
      avgCarbs: Math.round(g._avg.carbs ?? 0),
      avgFat: Math.round(g._avg.fat ?? 0),
    }));

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error("Meal history error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load meal history" },
      { status: 500 }
    );
  }
}
