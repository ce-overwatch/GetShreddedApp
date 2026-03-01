import { z } from "zod/v4";

const mealSchema = z.object({
  name: z.string(),
  calories: z.number().min(0),
  protein: z.number().min(0),
  carbs: z.number().min(0),
  fat: z.number().min(0),
});

const dayPlanSchema = z.object({
  calories: z.number().min(0),
  protein: z.number().min(0),
  carbs: z.number().min(0),
  fat: z.number().min(0),
  meals: z.array(mealSchema).min(1),
});

const exerciseSchema = z.object({
  name: z.string(),
  sets: z.number().min(1),
  reps: z.string(),
  rest: z.string(),
});

const trainingDaySchema = z.object({
  day: z.string(),
  workout: z.string(),
  exercises: z.array(exerciseSchema).min(1),
});

const milestoneSchema = z.object({
  week: z.number().min(1),
  goal: z.string(),
});

export const programOutputSchema = z.object({
  name: z.string(),
  durationWeeks: z.number().min(4).max(24),
  dailyCalories: z.number().min(1200),
  proteinGrams: z.number().min(0),
  carbsGrams: z.number().min(0),
  fatGrams: z.number().min(0),
  nutritionPlan: z.object({
    trainingDay: dayPlanSchema,
    restDay: dayPlanSchema,
  }),
  trainingPlan: z.object({
    schedule: z.array(trainingDaySchema).min(1),
  }),
  weeklyMilestones: z.array(milestoneSchema),
});

export type ProgramOutput = z.infer<typeof programOutputSchema>;
