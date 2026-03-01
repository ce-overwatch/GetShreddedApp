import { z } from "zod/v4";

export const createCheckInSchema = z.object({
  weight: z.number().min(20, "Weight must be at least 20 kg").max(300, "Weight must be under 300 kg"),
  bodyFat: z.number().min(3, "Body fat must be at least 3%").max(60, "Body fat must be under 60%"),
  waist: z.number().min(30).max(200).optional(),
  chest: z.number().min(30).max(200).optional(),
  arms: z.number().min(15).max(70).optional(),
  photoUrl: z.string().optional(),
});

export type CheckInFormInput = z.infer<typeof createCheckInSchema>;

export interface CheckInAdjustment {
  field: string;
  previousValue: number;
  newValue: number;
  reason: string;
}

export interface CheckInAISummary {
  weekSummary: string;
  progressAssessment: "ON_TRACK" | "TOO_SLOW" | "TOO_FAST" | "LOW_ADHERENCE";
  adjustments: CheckInAdjustment[];
  coachingNote: string;
  focusNextWeek: string;
}

export interface CheckInData {
  id: string;
  weekNumber: number;
  date: string;
  weight: number | null;
  bodyFat: number | null;
  waist: number | null;
  chest: number | null;
  arms: number | null;
  nutritionAdherence: number | null;
  trainingAdherence: number | null;
  aiSummary: CheckInAISummary | null;
  adjustments: CheckInAdjustment[] | null;
}
