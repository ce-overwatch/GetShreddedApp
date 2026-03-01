import { chatCompletion } from "@/lib/ai/client";
import { buildSystemPrompt } from "@/lib/ai/prompts/system";
import { COACHING_TONE_PROMPTS } from "@/lib/ai/prompts/coaching-tones";
import type { Locale } from "@/lib/i18n/config";

interface DailyNoteContext {
  calorieTarget: number;
  caloriesConsumed: number;
  proteinTarget: number;
  proteinConsumed: number;
  workoutCompleted: boolean;
  isTrainingDay: boolean;
  streak: number;
  earnedBadgeCount: number;
  totalBadgeCount: number;
}

export async function generateDailyNote(
  context: DailyNoteContext,
  coachingTone: string | null,
  requestId: string,
  locale: Locale = "en"
): Promise<string> {
  const tone =
    coachingTone && COACHING_TONE_PROMPTS[coachingTone]
      ? COACHING_TONE_PROMPTS[coachingTone]
      : COACHING_TONE_PROMPTS.SCIENCE_COACH;

  const calorieAdherence =
    context.calorieTarget > 0
      ? Math.round((context.caloriesConsumed / context.calorieTarget) * 100)
      : 0;
  const proteinAdherence =
    context.proteinTarget > 0
      ? Math.round((context.proteinConsumed / context.proteinTarget) * 100)
      : 0;

  const systemPrompt = `${buildSystemPrompt(locale)}\n\n${tone}\n\nYou are writing a short daily coaching note (1-2 sentences max). Be encouraging and specific to the data provided. Do not use markdown formatting.`;

  const userPrompt = `Today's stats:
- Calorie adherence: ${calorieAdherence}% (${context.caloriesConsumed} / ${context.calorieTarget} kcal)
- Protein adherence: ${proteinAdherence}% (${context.proteinConsumed}g / ${context.proteinTarget}g)
- ${context.isTrainingDay ? `Training day: workout ${context.workoutCompleted ? "completed" : "not completed"}` : "Rest day"}
- Logging streak: ${context.streak} day${context.streak !== 1 ? "s" : ""}
- Badges earned today: ${context.earnedBadgeCount} / ${context.totalBadgeCount}

Write a 1-2 sentence coaching note for this user based on today's performance.`;

  console.log(`[${requestId}] Daily coaching note request`);

  const response = await chatCompletion(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { max_tokens: 150, temperature: 0.8 }
  );

  const note = response.choices?.[0]?.message?.content;
  if (!note) {
    throw new Error("No response from AI for daily note");
  }

  console.log(`[${requestId}] Daily note response: ${note.length} chars`);
  return note.trim();
}
