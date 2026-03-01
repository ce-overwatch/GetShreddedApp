import { z } from "zod/v4";

export interface SetLog {
  setNumber: number;
  reps: number;
  weight: number;
  completed: boolean;
}

export interface ExerciseLog {
  name: string;
  targetSets: number;
  targetReps: string;
  rest: string;
  sets: SetLog[];
}

export const createWorkoutLogSchema = z.object({
  name: z.string().min(1, "Workout name is required"),
  programDay: z.number().int().optional(),
  duration: z.number().int().min(1, "Duration must be at least 1 minute").optional(),
  notes: z.string().optional(),
  exercises: z.array(
    z.object({
      name: z.string(),
      targetSets: z.number().int(),
      targetReps: z.string(),
      rest: z.string(),
      sets: z.array(
        z.object({
          setNumber: z.number().int(),
          reps: z.number().int().min(0),
          weight: z.number().min(0),
          completed: z.boolean(),
        })
      ),
    })
  ),
});

export type CreateWorkoutLogInput = z.infer<typeof createWorkoutLogSchema>;
