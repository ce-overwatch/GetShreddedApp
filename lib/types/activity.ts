import { z } from "zod/v4";

export const activityLevelEnum = z.enum([
  "SEDENTARY",
  "LIGHTLY_ACTIVE",
  "MODERATELY_ACTIVE",
  "VERY_ACTIVE",
  "EXTREMELY_ACTIVE",
]);

export const createActivityLogSchema = z.object({
  activityLevel: activityLevelEnum,
  steps: z.number().int().min(0).max(100000).optional(),
});

export const patchActivitySchema = z.object({
  waterMl: z.number().int().min(0).max(10000).optional(),
  followedPlan: z.boolean().optional(),
  deviationNotes: z.string().max(1000).optional(),
});

export type CreateActivityLogInput = z.infer<typeof createActivityLogSchema>;
export type PatchActivityInput = z.infer<typeof patchActivitySchema>;

export interface DailyActivityData {
  id: string;
  date: string;
  activityLevel: string | null;
  steps: number | null;
  waterMl: number | null;
  followedPlan: boolean | null;
  deviationNotes: string | null;
}

export const ACTIVITY_LEVEL_OPTIONS = [
  {
    value: "SEDENTARY" as const,
    label: "Sedentary",
    description: "Little to no exercise, desk job",
  },
  {
    value: "LIGHTLY_ACTIVE" as const,
    label: "Lightly Active",
    description: "Light exercise 1-3 days/week",
  },
  {
    value: "MODERATELY_ACTIVE" as const,
    label: "Moderately Active",
    description: "Moderate exercise 3-5 days/week",
  },
  {
    value: "VERY_ACTIVE" as const,
    label: "Very Active",
    description: "Hard exercise 6-7 days/week",
  },
  {
    value: "EXTREMELY_ACTIVE" as const,
    label: "Extremely Active",
    description: "Very hard exercise, physical job",
  },
] as const;
