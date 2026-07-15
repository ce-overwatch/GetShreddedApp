import { chatCompletionWithImage, VISION_MODEL } from "@/lib/ai/client";
import type { MultimodalMessage } from "@/lib/ai/client";
import { buildSystemPrompt } from "@/lib/ai/prompts/system";
import { buildMealRecognitionPrompt } from "@/lib/ai/prompts/meal-recognition";
import { mealRecognitionOutputSchema, type MealRecognitionOutput } from "@/lib/ai/schemas/meal-recognition";
import type { MacroTotals } from "@/lib/types/program";
import type { Locale } from "@/lib/i18n/config";

function extractJSON(text: string): string {
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) return codeBlockMatch[1].trim();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) return jsonMatch[0];

  return text;
}

interface RecognitionContext {
  targets: MacroTotals;
  consumed: MacroTotals;
}

export async function generateMealRecognition(
  imageBase64: string,
  context: RecognitionContext,
  requestId: string,
  locale: Locale = "en"
): Promise<MealRecognitionOutput> {
  const systemPrompt = `${buildSystemPrompt(locale)}\n\nYou are analyzing a food photo to identify items and estimate their nutritional content. Be accurate with portion estimates and macronutrient calculations.`;
  const userPrompt = buildMealRecognitionPrompt(context);

  console.log(`[${requestId}] Sending meal recognition request to AI...`);
  console.log(`[${requestId}] Vision model: ${VISION_MODEL}`);

  const messages: MultimodalMessage[] = [
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: [
        { type: "text", text: userPrompt },
        { type: "image_url", image_url: { url: imageBase64 } },
      ],
    },
  ];

  const response = await chatCompletionWithImage(messages, {
    max_tokens: 2048,
    temperature: 0.3,
  });

  const rawText = response.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error("No response from AI for meal recognition");
  }

  console.log(`[${requestId}] Raw response length: ${rawText.length} chars`);
  if (response.usage) {
    console.log(`[${requestId}] Usage: input=${response.usage.prompt_tokens} output=${response.usage.completion_tokens}`);
  }

  const jsonStr = extractJSON(rawText);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    console.error(`[${requestId}] JSON parse error. Raw text:`, rawText.substring(0, 500));
    throw new Error("Failed to parse AI meal recognition response as JSON");
  }

  const result = mealRecognitionOutputSchema.safeParse(parsed);
  if (!result.success) {
    console.error(`[${requestId}] Zod validation errors:`, result.error.issues);
    throw new Error(`Meal recognition validation failed: ${result.error.issues.map((i) => i.message).join(", ")}`);
  }

  const itemCount = result.data.items.length;
  const lowConfidence = result.data.items.filter((i) => i.confidence < 0.7).length;
  console.log(`[${requestId}] Recognized ${itemCount} items (${lowConfidence} low confidence)`);

  return result.data;
}
