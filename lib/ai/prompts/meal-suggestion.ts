import { COACHING_TONE_PROMPTS } from "./coaching-tones";

interface MealSuggestionContext {
  remainingCalories: number;
  remainingProtein: number;
  remainingCarbs: number;
  remainingFat: number;
  mealsLeftToday: number;
  allergies: string[];
  dietaryRestrictions: string[];
  favoriteFoods: string[];
  coachingTone: string;
}

export function buildMealSuggestionPrompt(context: MealSuggestionContext): string {
  const tonePrompt = COACHING_TONE_PROMPTS[context.coachingTone] || COACHING_TONE_PROMPTS.SCIENCE_COACH;

  return `You are an AI nutrition coach for a body recomposition app.

${tonePrompt}

## Task
Suggest ONE simple meal (3-5 ingredients) that fits the user's remaining macro targets for today.

## Remaining Macros
- Calories: ${context.remainingCalories} kcal
- Protein: ${context.remainingProtein}g
- Carbs: ${context.remainingCarbs}g
- Fat: ${context.remainingFat}g
- Meals left today: ${context.mealsLeftToday}

## User Preferences
${context.allergies.length > 0 ? `- Allergies: ${context.allergies.join(", ")}` : "- No allergies"}
${context.dietaryRestrictions.length > 0 ? `- Dietary restrictions: ${context.dietaryRestrictions.join(", ")}` : "- No dietary restrictions"}
${context.favoriteFoods.length > 0 ? `- Favorite foods: ${context.favoriteFoods.join(", ")}` : ""}

## Rules
- Suggest a realistic, easy-to-prepare meal
- The meal should fit within the remaining macros (does not need to use all of them)
- Respect allergies and dietary restrictions absolutely
- Prefer the user's favorite foods when possible
- Keep it simple: 3-5 ingredients max
- Do NOT recommend supplements or medications
- Do NOT suggest calorie targets below safe minimums

Respond with valid JSON only, no markdown fences.`;
}
