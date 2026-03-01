import type { UserProfile } from "@/app/generated/prisma/client";
import type { ProgramOutput } from "@/lib/ai/schemas/program";

export function buildProgramRevisionPrompt(
  currentProgram: ProgramOutput,
  revisionRequest: string,
  profile: UserProfile
): string {
  return `You are revising an existing body recomposition program based on the user's feedback. Modify ONLY the aspects the user requested. Keep everything else unchanged.

Return ONLY valid JSON matching the same schema — no markdown, no explanation, no code blocks.

## User Profile

- Age: ${profile.age}
- Sex: ${profile.sex}
- Weight: ${profile.weight} kg
- Height: ${profile.height} cm
- Body Fat: ${profile.bodyFat ? `${profile.bodyFat}%` : "Unknown"}
- Target Body Fat: ${profile.targetBodyFat ? `${profile.targetBodyFat}%` : "Not specified"}
- Target Weight: ${profile.targetWeight ? `${profile.targetWeight} kg` : "Not specified"}
- Activity Level: ${profile.activityLevel}
- Experience Level: ${profile.experienceLevel}
- Allergies: ${profile.allergies?.join(", ") || "None"}
- Dietary Restrictions: ${profile.dietaryRestrictions?.join(", ") || "None"}

## Current Program (JSON)

${JSON.stringify(currentProgram, null, 2)}

## User's Revision Request

"${revisionRequest}"

## Instructions

1. Read the user's revision request carefully.
2. Modify ONLY the parts of the program that the user asked to change.
3. Ensure the revised program remains internally consistent (e.g., if calories change, update meals to match).
4. Daily calories must be at MINIMUM ${profile.sex === "FEMALE" ? "1200" : "1500"} kcal.
5. Protein should remain 1.6-2.2g per kg bodyweight.
6. Each meal's macros should sum to the day's totals.
7. Respect the user's allergies, restrictions, and food preferences.
8. Match exercises to available equipment.

## Required JSON Output Schema

{
  "name": "string - program name (keep original unless user asked to change)",
  "durationWeeks": number (6-16),
  "dailyCalories": number,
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
        "day": "string",
        "workout": "string",
        "exercises": [{ "name": "string", "sets": number, "reps": "string", "rest": "string" }]
      }
    ]
  },
  "weeklyMilestones": [{ "week": number, "goal": "string" }]
}

Return ONLY the JSON object. No other text.`;
}
