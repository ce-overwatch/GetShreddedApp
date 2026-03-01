import { chatCompletion } from "@/lib/ai/client";
import { buildSystemPrompt } from "@/lib/ai/prompts/system";
import { COACHING_TONE_PROMPTS } from "@/lib/ai/prompts/coaching-tones";
import { buildTrainingAdjustmentPrompt } from "@/lib/ai/prompts/training-adjustment";
import {
  trainingAdjustmentOutputSchema,
  type TrainingAdjustmentOutput,
} from "@/lib/ai/schemas/training-adjustment";
import { extractJSON } from "@/lib/ai/utils";
import type { Locale } from "@/lib/i18n/config";

interface ExercisePerformance {
  name: string;
  targetSets: number;
  targetReps: string;
  rest: string;
  sets: { setNumber: number; reps: number; weight: number; completed: boolean }[];
}

interface WorkoutLogData {
  day: string;
  exercises: ExercisePerformance[];
}

interface GenerateTrainingAdjustmentInput {
  currentWeek: number;
  trainingPlan: {
    schedule: {
      day: string;
      workout: string;
      exercises: { name: string; sets: number; reps: string; rest: string }[];
    }[];
  };
  thisWeekWorkouts: WorkoutLogData[];
  previousWeekWorkouts: WorkoutLogData[];
  trainingAdherence: number;
  coachingTone?: string;
}

export async function generateTrainingAdjustment(
  input: GenerateTrainingAdjustmentInput,
  requestId: string,
  locale: Locale = "en"
): Promise<TrainingAdjustmentOutput> {
  const coachingTone =
    input.coachingTone && COACHING_TONE_PROMPTS[input.coachingTone]
      ? COACHING_TONE_PROMPTS[input.coachingTone]
      : COACHING_TONE_PROMPTS.SCIENCE_COACH;

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${coachingTone}`;
  const userPrompt = buildTrainingAdjustmentPrompt(input);

  console.log(`[${requestId}] Sending training adjustment to AI...`);
  console.log(`[${requestId}] User prompt length: ${userPrompt.length} chars`);

  const response = await chatCompletion(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { max_tokens: 4096 }
  );

  const rawText = response.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error("No text response from AI");
  }

  console.log(`[${requestId}] Raw response length: ${rawText.length} chars`);
  if (response.usage) {
    console.log(
      `[${requestId}] Usage: input=${response.usage.prompt_tokens} output=${response.usage.completion_tokens}`
    );
  }

  const jsonStr = extractJSON(rawText);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (parseError) {
    console.error(`[${requestId}] JSON parse error:`, parseError);
    console.error(`[${requestId}] Raw text:`, rawText.substring(0, 500));
    throw new Error("Failed to parse training adjustment response as JSON");
  }

  const result = trainingAdjustmentOutputSchema.safeParse(parsed);
  if (!result.success) {
    console.error(`[${requestId}] Zod validation errors:`, result.error.issues);
    throw new Error(
      `Training adjustment validation failed: ${result.error.issues.map((i) => i.message).join(", ")}`
    );
  }

  console.log(
    `[${requestId}] Training adjustment generated: ${result.data.exerciseAdjustments.length} adjustments`
  );

  return result.data;
}
