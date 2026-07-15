import type { UserProfile } from "@/app/generated/prisma/client";
import { chatCompletion, TEXT_MODEL } from "@/lib/ai/client";
import { buildSystemPrompt } from "@/lib/ai/prompts/system";
import { COACHING_TONE_PROMPTS } from "@/lib/ai/prompts/coaching-tones";
import { buildProgramGenerationPrompt } from "@/lib/ai/prompts/program-generation";
import { programOutputSchema, type ProgramOutput } from "@/lib/ai/schemas/program";
import { extractJSON, enforceCalorieFloor } from "@/lib/ai/utils";
import type { Locale } from "@/lib/i18n/config";

export async function generateProgram(
  profile: UserProfile,
  requestId: string,
  locale: Locale = "en"
): Promise<ProgramOutput> {
  const coachingTone =
    profile.coachingTone && COACHING_TONE_PROMPTS[profile.coachingTone]
      ? COACHING_TONE_PROMPTS[profile.coachingTone]
      : COACHING_TONE_PROMPTS.SCIENCE_COACH;

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${coachingTone}`;
  const userPrompt = buildProgramGenerationPrompt(profile);

  console.log(`[${requestId}] Sending program generation request to AI (OpenRouter)...`);
  console.log(`[${requestId}] Model: ${TEXT_MODEL}`);
  console.log(`[${requestId}] System prompt length: ${systemPrompt.length} chars`);
  console.log(`[${requestId}] User prompt length: ${userPrompt.length} chars`);

  const response = await chatCompletion(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { max_tokens: 8192 }
  );

  const rawText = response.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error("No text response from AI");
  }

  console.log(`[${requestId}] Raw response length: ${rawText.length} chars`);
  console.log(`[${requestId}] Finish reason: ${response.choices[0].finish_reason}`);
  if (response.usage) {
    console.log(
      `[${requestId}] Usage: input=${response.usage.prompt_tokens} output=${response.usage.completion_tokens}`
    );
  }

  // Parse JSON from response
  const jsonStr = extractJSON(rawText);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (parseError) {
    console.error(`[${requestId}] JSON parse error:`, parseError);
    console.error(`[${requestId}] Raw text:`, rawText.substring(0, 500));
    throw new Error("Failed to parse AI response as JSON");
  }

  // Validate with Zod schema
  const result = programOutputSchema.safeParse(parsed);
  if (!result.success) {
    console.error(`[${requestId}] Zod validation errors:`, result.error.issues);
    console.error(`[${requestId}] Parsed JSON keys:`, Object.keys(parsed as Record<string, unknown>));
    throw new Error(
      `Program validation failed: ${result.error.issues.map((i) => i.message).join(", ")}`
    );
  }

  // Belt AND suspenders: enforce calorie floor
  const program = enforceCalorieFloor(result.data, profile.sex || "MALE");

  console.log(`[${requestId}] Program generated successfully: "${program.name}" (${program.durationWeeks} weeks)`);

  return program;
}
