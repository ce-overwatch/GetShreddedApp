import type { SetLog } from "@/lib/types/workout";

export interface ExerciseFeedbackPromptData {
  exerciseName: string;
  targetSets: number;
  targetReps: string;
  completedSets: SetLog[];
  previousWeekSets?: SetLog[];
  coachingTone?: string;
}

export function buildExerciseFeedbackPrompt(data: ExerciseFeedbackPromptData): string {
  const completedSummary = data.completedSets
    .filter((s) => s.completed)
    .map((s) => `Set ${s.setNumber}: ${s.weight}kg × ${s.reps} reps`)
    .join("\n  ");

  const skippedSets = data.completedSets.filter((s) => !s.completed);
  const skippedNote = skippedSets.length > 0
    ? `\n- Skipped sets: ${skippedSets.map((s) => s.setNumber).join(", ")}`
    : "";

  let previousSection = "";
  if (data.previousWeekSets && data.previousWeekSets.length > 0) {
    const prevSummary = data.previousWeekSets
      .filter((s) => s.completed)
      .map((s) => `Set ${s.setNumber}: ${s.weight}kg × ${s.reps} reps`)
      .join("\n  ");
    previousSection = `\n## Previous Week Performance\n  ${prevSummary || "No completed sets"}`;
  }

  return `Provide brief feedback on this exercise performance. Return ONLY valid JSON — no markdown, no code blocks.

## Exercise: ${data.exerciseName}

## Target
- ${data.targetSets} sets × ${data.targetReps} reps

## This Week's Performance
  ${completedSummary || "No completed sets"}${skippedNote}
${previousSection}

## Instructions

Compare actual performance against the target. If previous week data is provided, assess progressive overload (weight or reps increasing week-over-week).

Return JSON:
{
  "feedback": "1-2 sentence performance assessment with one actionable tip",
  "progressStatus": "ON_TRACK" | "EXCEEDING" | "BEHIND"
}

Rules:
- ON_TRACK: hit target reps and weight, or minor variance
- EXCEEDING: increased weight or reps beyond target, or improved vs last week
- BEHIND: missed significant reps/sets or decreased vs last week
- Keep feedback concise and specific to this exercise
- Return ONLY the JSON object`;
}
