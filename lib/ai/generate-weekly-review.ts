import { chatCompletion } from "@/lib/ai/client";
import { buildSystemPrompt } from "@/lib/ai/prompts/system";
import { COACHING_TONE_PROMPTS } from "@/lib/ai/prompts/coaching-tones";
import { buildWeeklyCheckInPrompt } from "@/lib/ai/prompts/weekly-check-in";
import {
  weeklyCheckInOutputSchema,
  type WeeklyCheckInOutput,
} from "@/lib/ai/schemas/weekly-check-in";
import { extractJSON } from "@/lib/ai/utils";
import type { Locale } from "@/lib/i18n/config";

const CALORIE_FLOOR = {
  MALE: 1500,
  FEMALE: 1200,
} as const;

function enforceCalorieFloor(
  output: WeeklyCheckInOutput,
  sex: string
): WeeklyCheckInOutput {
  const floor = sex === "FEMALE" ? CALORIE_FLOOR.FEMALE : CALORIE_FLOOR.MALE;

  for (const adj of output.adjustments) {
    if (adj.field === "dailyCalories" && adj.newValue < floor) {
      console.warn(
        `[AI Safety] Calorie floor enforced on adjustment: ${adj.newValue} -> ${floor} for ${sex}`
      );
      adj.newValue = floor;
    }
  }

  return output;
}

interface GenerateWeeklyReviewInput {
  currentWeek: number;
  totalWeeks: number;
  sex: string;
  currentWeight: number;
  currentBodyFat: number;
  weightHistory: { week: number; weight: number }[];
  bodyFatHistory: { week: number; bodyFat: number }[];
  currentCalories: number;
  currentProtein: number;
  currentCarbs: number;
  currentFat: number;
  nutritionAdherence: number;
  trainingAdherence: number;
  measurements?: {
    waist?: number;
    chest?: number;
    arms?: number;
  };
  targetBodyFat?: number;
  targetWeight?: number;
  coachingTone?: string;
  activityData?: {
    avgSteps: number;
    avgActivityLevel: string;
    daysLogged: number;
  };
}

export async function generateWeeklyReview(
  input: GenerateWeeklyReviewInput,
  requestId: string,
  locale: Locale = "en"
): Promise<WeeklyCheckInOutput> {
  const coachingTone =
    input.coachingTone && COACHING_TONE_PROMPTS[input.coachingTone]
      ? COACHING_TONE_PROMPTS[input.coachingTone]
      : COACHING_TONE_PROMPTS.SCIENCE_COACH;

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${coachingTone}`;
  const userPrompt = buildWeeklyCheckInPrompt(input);

  console.log(`[${requestId}] Sending weekly check-in review to AI...`);
  console.log(`[${requestId}] System prompt length: ${systemPrompt.length} chars`);
  console.log(`[${requestId}] User prompt length: ${userPrompt.length} chars`);

  const response = await chatCompletion(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { max_tokens: 2048 }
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

  const jsonStr = extractJSON(rawText);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (parseError) {
    console.error(`[${requestId}] JSON parse error:`, parseError);
    console.error(`[${requestId}] Raw text:`, rawText.substring(0, 500));
    throw new Error("Failed to parse AI response as JSON");
  }

  const result = weeklyCheckInOutputSchema.safeParse(parsed);
  if (!result.success) {
    console.error(`[${requestId}] Zod validation errors:`, result.error.issues);
    throw new Error(
      `Weekly review validation failed: ${result.error.issues.map((i) => i.message).join(", ")}`
    );
  }

  const output = enforceCalorieFloor(result.data, input.sex || "MALE");

  console.log(
    `[${requestId}] Weekly review generated: ${output.progressAssessment}, ${output.adjustments.length} adjustments`
  );

  return output;
}
