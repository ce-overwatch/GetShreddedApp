import type { MacroTotals } from "@/lib/types/program";

interface MealRecognitionContext {
  targets: MacroTotals;
  consumed: MacroTotals;
}

export function buildMealRecognitionPrompt(context: MealRecognitionContext): string {
  const remaining = {
    calories: Math.max(0, context.targets.calories - context.consumed.calories),
    protein: Math.max(0, context.targets.protein - context.consumed.protein),
    carbs: Math.max(0, context.targets.carbs - context.consumed.carbs),
    fat: Math.max(0, context.targets.fat - context.consumed.fat),
  };

  return `Analyze this food photo and identify ALL visible food items.

## Instructions

1. Identify each distinct food item in the image.
2. Estimate the portion size in grams using visual cues and common serving sizes.
3. Calculate the macronutrient breakdown for each item based on the estimated portion.
4. Assign a confidence score (0.0 to 1.0) to each item. Use < 0.70 if you are uncertain about the identification.
5. If confidence < 0.70 for any item, include 2-3 alternative food names in an \`alternatives\` array for that item.
6. Provide a contextual note about how this meal fits the user's remaining daily targets.

## User's Remaining Daily Targets
- Calories: ${remaining.calories} kcal
- Protein: ${remaining.protein}g
- Carbs: ${remaining.carbs}g
- Fat: ${remaining.fat}g

## Output Format

Respond with ONLY valid JSON (no markdown, no explanation outside JSON):

{
  "items": [
    {
      "name": "food item name",
      "estimatedGrams": 150,
      "calories": 250,
      "protein": 20,
      "carbs": 15,
      "fat": 12,
      "confidence": 0.92,
      "alternatives": []
    },
    {
      "name": "uncertain item",
      "estimatedGrams": 100,
      "calories": 180,
      "protein": 8,
      "carbs": 20,
      "fat": 7,
      "confidence": 0.55,
      "alternatives": ["alternative name 1", "alternative name 2"]
    }
  ],
  "overallConfidence": 0.85,
  "contextualNote": "Brief note on how this meal fits the remaining daily targets"
}

Important:
- Round all macro values to whole numbers.
- Use common serving sizes as reference (e.g., a chicken breast ~170g, a cup of rice ~185g cooked).
- If an item is partially obscured or hard to identify, still include it with a lower confidence score.
- The contextualNote should mention whether this meal keeps the user on track or if adjustments are needed for the rest of the day.`;
}
