interface MealLogEntry {
  date: Date;
  calories: number;
}

interface WorkoutLogEntry {
  date: Date;
}

/**
 * Calculate nutrition adherence as % of days where logged calories
 * are within 15% of the daily target.
 */
export function calculateNutritionAdherence(
  mealLogs: MealLogEntry[],
  dailyCalorieTarget: number,
  start: Date,
  end: Date
): number {
  const totalDays = getDayCount(start, end);
  if (totalDays === 0) return 0;

  // Group meal logs by date string
  const dailyCalories = new Map<string, number>();
  for (const log of mealLogs) {
    const key = toDateKey(log.date);
    dailyCalories.set(key, (dailyCalories.get(key) || 0) + log.calories);
  }

  const threshold = dailyCalorieTarget * 0.15;
  let adherentDays = 0;

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const key = toDateKey(d);
    const logged = dailyCalories.get(key);
    if (logged !== undefined) {
      const diff = Math.abs(logged - dailyCalorieTarget);
      if (diff <= threshold) {
        adherentDays++;
      }
    }
  }

  return Math.round((adherentDays / totalDays) * 100);
}

/**
 * Calculate training adherence as % of planned training days
 * that have at least one workout log.
 */
export function calculateTrainingAdherence(
  workoutLogs: WorkoutLogEntry[],
  trainingDaysPerWeek: number,
  start: Date,
  end: Date
): number {
  const totalDays = getDayCount(start, end);
  if (totalDays === 0 || trainingDaysPerWeek === 0) return 0;

  const weeksInRange = totalDays / 7;
  const plannedWorkouts = Math.round(weeksInRange * trainingDaysPerWeek);
  if (plannedWorkouts === 0) return 0;

  // Count unique days with workouts in the range
  const workoutDays = new Set<string>();
  for (const log of workoutLogs) {
    const logDate = new Date(log.date);
    if (logDate >= start && logDate <= end) {
      workoutDays.add(toDateKey(logDate));
    }
  }

  return Math.min(100, Math.round((workoutDays.size / plannedWorkouts) * 100));
}

/**
 * Get 1-indexed week number for a date within a program.
 */
export function getWeekNumber(programStartDate: Date, currentDate: Date): number {
  const start = new Date(programStartDate);
  start.setHours(0, 0, 0, 0);
  const current = new Date(currentDate);
  current.setHours(0, 0, 0, 0);
  const diffMs = current.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.floor(diffDays / 7) + 1;
}

/**
 * Get the start and end dates for a specific week number in a program.
 */
export function getWeekDateRange(
  programStartDate: Date,
  weekNumber: number
): { start: Date; end: Date } {
  const start = new Date(programStartDate);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + (weekNumber - 1) * 7);

  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

function toDateKey(date: Date): string {
  const d = new Date(date);
  return d.toISOString().split("T")[0];
}

function getDayCount(start: Date, end: Date): number {
  const s = new Date(start);
  s.setHours(0, 0, 0, 0);
  const e = new Date(end);
  e.setHours(0, 0, 0, 0);
  return Math.floor((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}
