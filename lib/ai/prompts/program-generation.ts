import type { UserProfile } from "@/app/generated/prisma/client";
import type { EatingDiary, DayMeals } from "@/lib/types/onboarding";

function formatEatingDiary(diary: EatingDiary): string {
  const days = Object.entries(diary).filter(([, meals]) =>
    Object.values(meals as DayMeals).some((v) => v.trim() !== "")
  );

  if (days.length === 0) return "";

  const lines = days.map(([day, meals]) => {
    const m = meals as DayMeals;
    const parts: string[] = [];
    if (m.breakfast.trim()) parts.push(`  - Breakfast: ${m.breakfast.trim()}`);
    if (m.lunch.trim()) parts.push(`  - Lunch: ${m.lunch.trim()}`);
    if (m.dinner.trim()) parts.push(`  - Dinner: ${m.dinner.trim()}`);
    if (m.snacks.trim()) parts.push(`  - Snacks: ${m.snacks.trim()}`);
    return `**${day.charAt(0).toUpperCase() + day.slice(1)}:**\n${parts.join("\n")}`;
  });

  return lines.join("\n\n");
}

export function buildProgramGenerationPrompt(profile: UserProfile): string {
  const diarySection = profile.eatingDiary
    ? formatEatingDiary(profile.eatingDiary as unknown as EatingDiary)
    : "";

  return `Generate a complete body recomposition program for the following user. Return ONLY valid JSON matching the schema described below — no markdown, no explanation, no code blocks.

## User Profile

- Age: ${profile.age}
- Sex: ${profile.sex}
- Weight: ${profile.weight} kg
- Height: ${profile.height} cm
- Body Fat: ${profile.bodyFat ? `${profile.bodyFat}%` : "Unknown (estimate based on other data)"}
- Target Body Fat: ${profile.targetBodyFat ? `${profile.targetBodyFat}%` : "Not specified"}
- Target Weight: ${profile.targetWeight ? `${profile.targetWeight} kg` : "Not specified"}

## Activity & Training

- Activity Level: ${profile.activityLevel}
- Experience Level: ${profile.experienceLevel}
- Exercise Frequency: ${profile.exerciseFrequency} days/week
- Exercise Types: ${profile.exerciseTypes?.join(", ") || "Not specified"}
- Preferred Workout Types: ${profile.preferredWorkoutTypes?.join(", ") || "Not specified"}
- Available Equipment: ${profile.availableEquipment?.join(", ") || "Not specified"}
- Training Days: ${profile.trainingDays?.join(", ") || "Not specified"}

## Nutrition Preferences

- Allergies: ${profile.allergies?.join(", ") || "None"}
- Dietary Restrictions: ${profile.dietaryRestrictions?.join(", ") || "None"}
- Favorite Foods: ${profile.favoriteFoods?.join(", ") || "Not specified"}
- Preferred Meal Count: ${profile.preferredMealCount || "Not specified"}
- Meal Timing: ${profile.mealTiming?.join(", ") || "Not specified"}
- Dietary Approach: ${profile.dietaryApproach || "Not specified"}
${diarySection ? `
## Current Eating Habits (7-Day Diary)

The user provided a diary of what they typically eat. Use this to estimate their current daily caloric intake and design a gradual transition.

${diarySection}
` : ""}
## Required JSON Output Schema

{
  "name": "string - creative program name",
  "durationWeeks": number (6-16),
  "dailyCalories": number (average daily calories),
  "proteinGrams": number,
  "carbsGrams": number,
  "fatGrams": number,
  "nutritionPlan": {
    "trainingDay": {
      "calories": number,
      "protein": number,
      "carbs": number,
      "fat": number,
      "meals": [{ "name": "string", "calories": number, "protein": number, "carbs": number, "fat": number }]
    },
    "restDay": {
      "calories": number,
      "protein": number,
      "carbs": number,
      "fat": number,
      "meals": [{ "name": "string", "calories": number, "protein": number, "carbs": number, "fat": number }]
    }
  },
  "trainingPlan": {
    "schedule": [
      {
        "day": "string (day name)",
        "workout": "string (workout name, e.g., 'Upper Body Strength')",
        "exercises": [{ "name": "string", "sets": number, "reps": "string (e.g., '8-10')", "rest": "string (e.g., '90s')" }]
      }
    ]
  },
  "weeklyMilestones": [{ "week": number, "goal": "string" }]
}

## Rules

1. Daily calories must be at MINIMUM ${profile.sex === "FEMALE" ? "1200" : "1500"} kcal.
2. Protein should be 1.6-2.2g per kg bodyweight.
3. Training day calories should be higher than rest day (more carbs around training).
4. Program duration should reflect realistic fat loss rate of 0.5-1% bodyweight per week.
5. Include 4-6 exercises per training day.
6. Each meal's macros should sum to the day's totals.
7. Respect the user's allergies, restrictions, and food preferences.
8. Match exercises to available equipment.
9. Include a milestone for every 2 weeks of the program.
10. If a 7-day eating diary is provided, estimate current daily caloric intake and avoid a deficit greater than 500 kcal/day from current habits.

Return ONLY the JSON object. No other text.`;
}
