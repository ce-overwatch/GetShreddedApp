import type { MacroTotals, TrainingDay } from "@/lib/types/program";

interface MealConsultationContext {
  targets: MacroTotals;
  consumed: MacroTotals;
}

export function buildMealConsultationPrompt(
  question: string,
  context: MealConsultationContext,
  hasImage = false
): string {
  const remaining = {
    calories: Math.max(0, context.targets.calories - context.consumed.calories),
    protein: Math.max(0, context.targets.protein - context.consumed.protein),
    carbs: Math.max(0, context.targets.carbs - context.consumed.carbs),
    fat: Math.max(0, context.targets.fat - context.consumed.fat),
  };

  return `The user is asking about food or a meal BEFORE eating it. Answer their question with practical, specific advice.

## User's Remaining Daily Targets
- Calories: ${remaining.calories} kcal remaining (of ${context.targets.calories} total)
- Protein: ${remaining.protein}g remaining (of ${context.targets.protein}g total)
- Carbs: ${remaining.carbs}g remaining (of ${context.targets.carbs}g total)
- Fat: ${remaining.fat}g remaining (of ${context.targets.fat}g total)

## Already Consumed Today
- Calories: ${context.consumed.calories} kcal
- Protein: ${context.consumed.protein}g
- Carbs: ${context.consumed.carbs}g
- Fat: ${context.consumed.fat}g

## Your Response Should Include
1. General nutritional analysis of the food they're asking about
2. How it fits their current daily targets (specifically referencing the remaining macros)
3. A suggested portion size to stay on plan (if applicable)
${hasImage ? `
## Attached Image
The user has attached a photo. Analyze what you see in the image and incorporate it into your response. If the photo shows food items, ingredients, or products, identify them and provide nutritional guidance. If the photo shows a fridge or pantry, suggest meal ideas from the visible ingredients that fit within their remaining daily targets.` : ""}
Keep your response concise (2-4 short paragraphs). Use specific numbers when possible.

## User's Question
${question}`;
}

interface WorkoutConsultationContext {
  todayWorkout: TrainingDay | null;
  experienceLevel: string | null;
}

export function buildWorkoutConsultationPrompt(
  question: string,
  context: WorkoutConsultationContext,
  hasImage = false
): string {
  const workoutInfo = context.todayWorkout
    ? `## Today's Planned Workout: ${context.todayWorkout.name}
Exercises:
${context.todayWorkout.exercises.map((e) => `- ${e.name}: ${e.sets} sets × ${e.reps} reps (rest: ${e.rest})`).join("\n")}`
    : "## Today: Rest Day (no workout planned)";

  return `The user is asking about an exercise or their workout. Answer their question with practical, specific advice.

${workoutInfo}

## User's Experience Level
${context.experienceLevel || "Not specified"}

## Your Response Should Include (as relevant to the question)
1. Muscles targeted (primary and secondary)
2. Form cues and common mistakes to avoid
3. How it fits into today's training plan
4. Estimated calorie burn or cardiovascular/metabolic effects if asked

Keep your response concise (2-4 short paragraphs). Be specific and actionable.
${hasImage ? `
## Attached Image
The user has attached a photo. Analyze what you see in the image and incorporate it into your response. If the photo shows an exercise setup, equipment, or form, provide relevant feedback.` : ""}
## User's Question
${question}`;
}
