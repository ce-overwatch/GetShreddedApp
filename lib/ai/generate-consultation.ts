import { chatCompletion, chatCompletionStream, chatCompletionStreamWithImage } from "@/lib/ai/client";
import type { MultimodalMessage } from "@/lib/ai/client";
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

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${tone}\n\nYou are acting as a pre-meal nutrition consultant. Help the user make informed decisions about what to eat.\n\n## Consultation Language Rule\nIMPORTANT: In this consultation chat, always reply in the SAME LANGUAGE the user writes to you. If the user writes in Hebrew, reply in Hebrew. If they write in English, reply in English. If they write in Russian, reply in Russian. This overrides any other language instruction above. Detect the language from the user's message and match it exactly.`;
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

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${tone}\n\nYou are acting as a pre-workout exercise consultant. Help the user understand exercises, form, and how their workout fits their goals.\n\n## Consultation Language Rule\nIMPORTANT: In this consultation chat, always reply in the SAME LANGUAGE the user writes to you. If the user writes in Hebrew, reply in Hebrew. If they write in English, reply in English. If they write in Russian, reply in Russian. This overrides any other language instruction above. Detect the language from the user's message and match it exactly.`;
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

export async function* streamMealConsultation(
  question: string,
  context: MealContext,
  coachingTone: string | null,
  requestId: string,
  locale: Locale = "en",
  image?: string
): AsyncGenerator<string> {
  const tone =
    coachingTone && COACHING_TONE_PROMPTS[coachingTone]
      ? COACHING_TONE_PROMPTS[coachingTone]
      : COACHING_TONE_PROMPTS.SCIENCE_COACH;

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${tone}\n\nYou are acting as a pre-meal nutrition consultant. Help the user make informed decisions about what to eat.\n\n## Consultation Language Rule\nIMPORTANT: In this consultation chat, always reply in the SAME LANGUAGE the user writes to you. If the user writes in Hebrew, reply in Hebrew. If they write in English, reply in English. If they write in Russian, reply in Russian. This overrides any other language instruction above. Detect the language from the user's message and match it exactly.`;
  const userPrompt = buildMealConsultationPrompt(question, context, !!image);

  console.log(`[${requestId}] Streaming meal consultation${image ? " (with image)" : ""}`);

  if (image) {
    const messages: MultimodalMessage[] = [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: [
          { type: "image_url", image_url: { url: image } },
          { type: "text", text: userPrompt },
        ],
      },
    ];
    yield* chatCompletionStreamWithImage(messages, { max_tokens: 1024, temperature: 0.7 });
  } else {
    yield* chatCompletionStream(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      { max_tokens: 1024, temperature: 0.7 }
    );
  }
}

export async function* streamWorkoutConsultation(
  question: string,
  context: WorkoutContext,
  coachingTone: string | null,
  requestId: string,
  locale: Locale = "en",
  image?: string
): AsyncGenerator<string> {
  const tone =
    coachingTone && COACHING_TONE_PROMPTS[coachingTone]
      ? COACHING_TONE_PROMPTS[coachingTone]
      : COACHING_TONE_PROMPTS.SCIENCE_COACH;

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${tone}\n\nYou are acting as a pre-workout exercise consultant. Help the user understand exercises, form, and how their workout fits their goals.\n\n## Consultation Language Rule\nIMPORTANT: In this consultation chat, always reply in the SAME LANGUAGE the user writes to you. If the user writes in Hebrew, reply in Hebrew. If they write in English, reply in English. If they write in Russian, reply in Russian. This overrides any other language instruction above. Detect the language from the user's message and match it exactly.`;
  const userPrompt = buildWorkoutConsultationPrompt(question, context, !!image);

  console.log(`[${requestId}] Streaming workout consultation${image ? " (with image)" : ""}`);

  if (image) {
    const messages: MultimodalMessage[] = [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: [
          { type: "image_url", image_url: { url: image } },
          { type: "text", text: userPrompt },
        ],
      },
    ];
    yield* chatCompletionStreamWithImage(messages, { max_tokens: 1024, temperature: 0.7 });
  } else {
    yield* chatCompletionStream(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      { max_tokens: 1024, temperature: 0.7 }
    );
  }
}
