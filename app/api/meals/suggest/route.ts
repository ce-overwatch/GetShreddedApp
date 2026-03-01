import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { chatCompletion } from "@/lib/ai/client";
import { buildMealSuggestionPrompt } from "@/lib/ai/prompts/meal-suggestion";
import { mealSuggestionSchema } from "@/lib/ai/schemas/meal-suggestion";
import type { MacroTotals } from "@/lib/types/program";
import { aiHighLimiter } from "@/lib/utils/rate-limit";

export async function POST(req: NextRequest) {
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
    const { targets, consumed } = body as {
      targets: MacroTotals;
      consumed: MacroTotals;
    };

    if (!targets || !consumed) {
      return NextResponse.json(
        { success: false, error: "Missing targets or consumed data" },
        { status: 400 }
      );
    }

    const remaining = {
      calories: Math.max(0, targets.calories - consumed.calories),
      protein: Math.max(0, targets.protein - consumed.protein),
      carbs: Math.max(0, targets.carbs - consumed.carbs),
      fat: Math.max(0, targets.fat - consumed.fat),
    };

    // Don't suggest if under 200 kcal remaining
    if (remaining.calories < 200) {
      return NextResponse.json({
        success: true,
        data: null,
      });
    }

    const profile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
    });

    // Estimate meals left based on time of day
    const hour = new Date().getHours();
    let mealsLeft = 1;
    if (hour < 11) mealsLeft = 3;
    else if (hour < 15) mealsLeft = 2;

    const prompt = buildMealSuggestionPrompt({
      remainingCalories: remaining.calories,
      remainingProtein: remaining.protein,
      remainingCarbs: remaining.carbs,
      remainingFat: remaining.fat,
      mealsLeftToday: mealsLeft,
      allergies: profile?.allergies ?? [],
      dietaryRestrictions: profile?.dietaryRestrictions ?? [],
      favoriteFoods: profile?.favoriteFoods ?? [],
      coachingTone: profile?.coachingTone ?? "SCIENCE_COACH",
    });

    const response = await chatCompletion(
      [
        { role: "system", content: prompt },
        { role: "user", content: "Suggest a meal for my remaining macros." },
      ],
      { max_tokens: 512 }
    );

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { success: false, error: "No AI response" },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(content);
    const suggestion = mealSuggestionSchema.parse(parsed);

    return NextResponse.json({ success: true, data: suggestion });
  } catch (error) {
    console.error("Meal suggestion error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate suggestion" },
      { status: 500 }
    );
  }
}
