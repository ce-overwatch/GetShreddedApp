import type { ProgramOutput } from "@/lib/ai/schemas/program";

const CALORIE_FLOOR = {
  MALE: 1500,
  FEMALE: 1200,
} as const;

export function extractJSON(text: string): string {
  // Try to extract JSON from the response, handling markdown code blocks
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) return codeBlockMatch[1].trim();

  // Try to find raw JSON object
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) return jsonMatch[0];

  return text;
}

export function enforceCalorieFloor(program: ProgramOutput, sex: string): ProgramOutput {
  const floor = sex === "FEMALE" ? CALORIE_FLOOR.FEMALE : CALORIE_FLOOR.MALE;

  if (program.dailyCalories < floor) {
    console.warn(
      `[AI Safety] Calorie floor enforced: ${program.dailyCalories} -> ${floor} for ${sex}`
    );
    program.dailyCalories = floor;
  }

  if (program.nutritionPlan.trainingDay.calories < floor) {
    program.nutritionPlan.trainingDay.calories = floor;
  }

  if (program.nutritionPlan.restDay.calories < floor) {
    program.nutritionPlan.restDay.calories = floor;
  }

  return program;
}
