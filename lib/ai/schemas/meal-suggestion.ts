import { z } from "zod/v4";

export const mealSuggestionSchema = z.object({
  name: z.string(),
  description: z.string(),
  calories: z.number().min(0),
  protein: z.number().min(0),
  carbs: z.number().min(0),
  fat: z.number().min(0),
});

export type MealSuggestion = z.infer<typeof mealSuggestionSchema>;
