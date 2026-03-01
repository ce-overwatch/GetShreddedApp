import { z } from "zod/v4";

export const createJournalEntrySchema = z
  .object({
    weight: z.number().min(20).max(300).optional(),
    bodyFat: z.number().min(3).max(60).optional(),
    waist: z.number().min(30).max(200).optional(),
    chest: z.number().min(30).max(200).optional(),
    arms: z.number().min(15).max(70).optional(),
    photoUrl: z.string().optional(),
  })
  .refine(
    (data) =>
      data.weight !== undefined ||
      data.bodyFat !== undefined ||
      data.waist !== undefined ||
      data.chest !== undefined ||
      data.arms !== undefined ||
      data.photoUrl !== undefined,
    { message: "At least one field must be provided" }
  );

export type CreateJournalEntryInput = z.infer<typeof createJournalEntrySchema>;

export interface JournalEntry {
  id: string;
  date: string;
  weight: number | null;
  bodyFat: number | null;
  waist: number | null;
  chest: number | null;
  arms: number | null;
  hasPhoto: boolean;
}
