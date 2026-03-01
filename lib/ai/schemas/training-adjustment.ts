import { z } from "zod/v4";
import { programOutputSchema } from "@/lib/ai/schemas/program";

const exerciseAdjustmentSchema = z.object({
  exerciseName: z.string(),
  adjustment: z.enum([
    "INCREASE_WEIGHT",
    "INCREASE_REPS",
    "INCREASE_SETS",
    "DECREASE_WEIGHT",
    "DECREASE_REPS",
    "MAINTAIN",
    "SWAP_EXERCISE",
  ]),
  previousValue: z.string(),
  newValue: z.string(),
  reason: z.string(),
});

export const trainingAdjustmentOutputSchema = z.object({
  trainingAssessment: z.string(),
  exerciseAdjustments: z.array(exerciseAdjustmentSchema),
  updatedSchedule: programOutputSchema.shape.trainingPlan,
  trainingNote: z.string(),
});

export type TrainingAdjustmentOutput = z.infer<
  typeof trainingAdjustmentOutputSchema
>;
