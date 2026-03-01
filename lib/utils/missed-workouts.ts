import { getDayOfWeek } from "@/lib/utils/date-helpers";
import { getWeekNumber, getWeekDateRange } from "@/lib/utils/adherence-calculations";
import type { TrainingDay, MissedWorkout } from "@/lib/types/program";

export type { MissedWorkout } from "@/lib/types/program";

interface WorkoutLogEntry {
  date: Date;
}

export function detectMissedWorkouts(
  trainingPlan: Record<string, TrainingDay>,
  workoutLogs: WorkoutLogEntry[],
  programStartDate: Date,
  today: Date
): MissedWorkout[] {
  const weekNumber = getWeekNumber(programStartDate, today);
  const { start } = getWeekDateRange(programStartDate, weekNumber);

  // Build set of days that have workout logs
  const loggedDays = new Set<string>();
  for (const log of workoutLogs) {
    const d = new Date(log.date);
    loggedDays.add(d.toISOString().split("T")[0]);
  }

  const missed: MissedWorkout[] = [];
  const todayStr = today.toISOString().split("T")[0];

  // Check each day from week start to yesterday
  const current = new Date(start);
  current.setHours(0, 0, 0, 0);

  while (current.toISOString().split("T")[0] < todayStr) {
    const dayOfWeek = getDayOfWeek(current);
    const planned = trainingPlan[dayOfWeek];

    if (planned) {
      const dateStr = current.toISOString().split("T")[0];
      if (!loggedDays.has(dateStr)) {
        missed.push({
          originalDay: dayOfWeek,
          workoutName: planned.name,
          exercises: planned.exercises,
        });
      }
    }

    current.setDate(current.getDate() + 1);
  }

  return missed;
}
