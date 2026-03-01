import { chatCompletion } from "@/lib/ai/client";
import { buildSystemPrompt } from "@/lib/ai/prompts/system";
import { COACHING_TONE_PROMPTS } from "@/lib/ai/prompts/coaching-tones";
import {
  buildMealConsultationPrompt,
  buildWorkoutConsultationPrompt,
} from "@/lib/ai/prompts/consultation";
import type { MacroTotals, TrainingDay } from "@/lib/types/program";
import type { Locale } from "@/lib/i18n/config";

interface MealContext {
  targets: MacroTotals;
  consumed: MacroTotals;
}

interface WorkoutContext {
  todayWorkout: TrainingDay | null;
  experienceLevel: string | null;
}

export async function generateMealConsultation(
  question: string,
  context: MealContext,
  coachingTone: string | null,
  requestId: string,
  locale: Locale = "en"
): Promise<string> {
  const tone =
    coachingTone && COACHING_TONE_PROMPTS[coachingTone]
      ? COACHING_TONE_PROMPTS[coachingTone]
      : COACHING_TONE_PROMPTS.SCIENCE_COACH;

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${tone}\n\nYou are acting as a pre-meal nutrition consultant. Help the user make informed decisions about what to eat.`;
  const userPrompt = buildMealConsultationPrompt(question, context);

  console.log(`[${requestId}] Meal consultation request`);

  const response = await chatCompletion(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { max_tokens: 1024, temperature: 0.7 }
  );

  const answer = response.choices?.[0]?.message?.content;
  if (!answer) {
    throw new Error("No response from AI for meal consultation");
  }

  console.log(`[${requestId}] Consultation response: ${answer.length} chars`);
  return answer;
}

export async function generateWorkoutConsultation(
  question: string,
  context: WorkoutContext,
  coachingTone: string | null,
  requestId: string,
  locale: Locale = "en"
): Promise<string> {
  const tone =
    coachingTone && COACHING_TONE_PROMPTS[coachingTone]
      ? COACHING_TONE_PROMPTS[coachingTone]
      : COACHING_TONE_PROMPTS.SCIENCE_COACH;

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${tone}\n\nYou are acting as a pre-workout exercise consultant. Help the user understand exercises, form, and how their workout fits their goals.`;
  const userPrompt = buildWorkoutConsultationPrompt(question, context);

  console.log(`[${requestId}] Workout consultation request`);

  const response = await chatCompletion(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { max_tokens: 1024, temperature: 0.7 }
  );

  const answer = response.choices?.[0]?.message?.content;
  if (!answer) {
    throw new Error("No response from AI for workout consultation");
  }

  console.log(`[${requestId}] Consultation response: ${answer.length} chars`);
  return answer;
}
