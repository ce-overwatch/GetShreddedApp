import { z } from "zod/v4";

export const recognizedItemSchema = z.object({
  name: z.string(),
  estimatedGrams: z.number().min(0),
  calories: z.number().min(0),
  protein: z.number().min(0),
  carbs: z.number().min(0),
  fat: z.number().min(0),
  confidence: z.number().min(0).max(1),
  alternatives: z.array(z.string()).optional(),
});

export const mealRecognitionOutputSchema = z.object({
  items: z.array(recognizedItemSchema).min(1),
  overallConfidence: z.number().min(0).max(1),
  contextualNote: z.string(),
});

export type RecognizedItem = z.infer<typeof recognizedItemSchema>;
export type MealRecognitionOutput = z.infer<typeof mealRecognitionOutputSchema>;
