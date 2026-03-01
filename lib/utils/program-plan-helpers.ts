import type { NutritionDayPlan, TrainingDay } from "@/lib/types/program";
import type { DayOfWeek } from "@/lib/utils/date-helpers";

/**
 * The AI generates nutrition plans as { trainingDay, restDay } and
 * training plans as { schedule: [{ day, workout, exercises }] }.
 * API routes need to resolve these by day of week.
 */

interface StoredNutritionPlan {
  trainingDay: NutritionDayPlan;
  restDay: NutritionDayPlan;
}

interface StoredTrainingScheduleItem {
  day: string;
  workout: string;
  exercises: TrainingDay["exercises"];
}

interface StoredTrainingPlan {
  schedule: StoredTrainingScheduleItem[];
}

/**
 * Build a set of lowercase training day names from the stored schedule.
 */
export function getTrainingDayNames(trainingPlan: unknown): Set<string> {
  const plan = trainingPlan as StoredTrainingPlan;
  const days = new Set<string>();
  if (plan?.schedule) {
    for (const entry of plan.schedule) {
      days.add(entry.day.toLowerCase());
    }
  }
  return days;
}

/**
 * Get the nutrition plan for a specific day of the week.
 * Returns trainingDay or restDay nutrition based on whether the day has a workout.
 */
export function getNutritionForDay(
  nutritionPlan: unknown,
  trainingPlan: unknown,
  dayOfWeek: DayOfWeek
): NutritionDayPlan | undefined {
  const nutrition = nutritionPlan as StoredNutritionPlan;
  if (!nutrition?.trainingDay || !nutrition?.restDay) return undefined;

  const trainingDays = getTrainingDayNames(trainingPlan);
  return trainingDays.has(dayOfWeek) ? nutrition.trainingDay : nutrition.restDay;
}

/**
 * Get the workout planned for a specific day of the week.
 * Returns null if it's a rest day.
 */
export function getWorkoutForDay(
  trainingPlan: unknown,
  dayOfWeek: DayOfWeek
): TrainingDay | null {
  const plan = trainingPlan as StoredTrainingPlan;
  if (!plan?.schedule) return null;

  const entry = plan.schedule.find(
    (s) => s.day.toLowerCase() === dayOfWeek
  );

  if (!entry) return null;

  return {
    name: entry.workout,
    exercises: entry.exercises,
  };
}

/**
 * Build a day-keyed Record<string, TrainingDay> from the stored schedule format.
 * Used by detectMissedWorkouts and other utilities that expect day-keyed data.
 */
export function buildTrainingDayMap(
  trainingPlan: unknown
): Record<string, TrainingDay> {
  const plan = trainingPlan as StoredTrainingPlan;
  const map: Record<string, TrainingDay> = {};
  if (!plan?.schedule) return map;

  for (const entry of plan.schedule) {
    map[entry.day.toLowerCase()] = {
      name: entry.workout,
      exercises: entry.exercises,
    };
  }
  return map;
}
