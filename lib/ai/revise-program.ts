import type { UserProfile } from "@/app/generated/prisma/client";
import { chatCompletion } from "@/lib/ai/client";
import { buildSystemPrompt } from "@/lib/ai/prompts/system";
import { COACHING_TONE_PROMPTS } from "@/lib/ai/prompts/coaching-tones";
import { buildProgramRevisionPrompt } from "@/lib/ai/prompts/program-revision";
import { programOutputSchema, type ProgramOutput } from "@/lib/ai/schemas/program";
import { extractJSON, enforceCalorieFloor } from "@/lib/ai/utils";
import type { Locale } from "@/lib/i18n/config";

export async function reviseProgram(
  profile: UserProfile,
  currentProgram: ProgramOutput,
  revisionRequest: string,
  requestId: string,
  locale: Locale = "en"
): Promise<ProgramOutput> {
  const coachingTone =
    profile.coachingTone && COACHING_TONE_PROMPTS[profile.coachingTone]
      ? COACHING_TONE_PROMPTS[profile.coachingTone]
      : COACHING_TONE_PROMPTS.SCIENCE_COACH;

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${coachingTone}`;
  const userPrompt = buildProgramRevisionPrompt(currentProgram, revisionRequest, profile);

  console.log(`[${requestId}] Sending program revision request to AI...`);
  console.log(`[${requestId}] Revision request: "${revisionRequest.substring(0, 100)}"`);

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

  console.log(`[${requestId}] Revision response length: ${rawText.length} chars`);

  const jsonStr = extractJSON(rawText);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    console.error(`[${requestId}] JSON parse error for revision`);
    console.error(`[${requestId}] Raw text:`, rawText.substring(0, 500));
    throw new Error("Failed to parse AI revision response as JSON");
  }

  const result = programOutputSchema.safeParse(parsed);
  if (!result.success) {
    console.error(`[${requestId}] Zod validation errors:`, result.error.issues);
    throw new Error(
      `Program revision validation failed: ${result.error.issues.map((i) => i.message).join(", ")}`
    );
  }

  const program = enforceCalorieFloor(result.data, profile.sex || "MALE");

  console.log(`[${requestId}] Program revised successfully: "${program.name}" (${program.durationWeeks} weeks)`);

  return program;
}
