import { z } from "zod/v4";

export const updateProfileSchema = z.object({
  targetBodyFat: z.number().min(3).max(60).optional(),
  targetWeight: z.number().min(20).max(300).optional(),
  coachingTone: z.enum(["SCIENCE_COACH", "MOTIVATIONAL_TRAINER", "CALM_MENTOR"]).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export interface ProfileData {
  user: {
    id: string;
    name: string | null;
    email: string;
    createdAt: string;
  };
  profile: {
    age: number | null;
    sex: string | null;
    weight: number | null;
    height: number | null;
    bodyFat: number | null;
    targetBodyFat: number | null;
    targetWeight: number | null;
    activityLevel: string | null;
    experienceLevel: string | null;
    coachingTone: string | null;
  };
  latestHealth: {
    weight: number | null;
    bodyFat: number | null;
    date: string;
  } | null;
  activeProgram: {
    id: string;
    name: string;
    durationWeeks: number;
    startDate: string | null;
    dailyCalories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    currentWeek: number;
  } | null;
}
