import { z } from "zod/v4";

const adjustmentSchema = z.object({
  field: z.enum(["dailyCalories", "proteinGrams", "carbsGrams", "fatGrams"]),
  previousValue: z.number(),
  newValue: z.number(),
  reason: z.string(),
});

export const weeklyCheckInOutputSchema = z.object({
  weekSummary: z.string(),
  progressAssessment: z.enum(["ON_TRACK", "TOO_SLOW", "TOO_FAST", "LOW_ADHERENCE"]),
  adjustments: z.array(adjustmentSchema),
  coachingNote: z.string(),
  focusNextWeek: z.string(),
});

export type WeeklyCheckInOutput = z.infer<typeof weeklyCheckInOutputSchema>;
