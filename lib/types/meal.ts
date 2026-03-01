import { z } from "zod/v4";

export const createMealLogSchema = z.object({
  name: z.string().min(1, "Meal name is required"),
  mealType: z.enum(["BREAKFAST", "LUNCH", "DINNER", "SNACK"]),
  calories: z.number().int().min(0, "Calories must be 0 or more"),
  protein: z.number().min(0, "Protein must be 0 or more"),
  carbs: z.number().min(0, "Carbs must be 0 or more"),
  fat: z.number().min(0, "Fat must be 0 or more"),
  fiber: z.number().min(0).optional(),
  logMethod: z.enum(["PHOTO_AI", "BARCODE", "DATABASE_SEARCH", "QUICK_ADD", "MANUAL"]),
});

export type CreateMealLogInput = z.infer<typeof createMealLogSchema>;

export interface MealHistoryItem {
  name: string;
  mealType: string;
  count: number;
  avgCalories: number;
  avgProtein: number;
  avgCarbs: number;
  avgFat: number;
}

export interface BarcodeProduct {
  barcode: string;
  name: string;
  brand?: string;
  servingSize: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  imageUrl?: string;
}

export interface FoodSearchResult {
  fdcId: number;
  name: string;
  brand?: string;
  servingSize: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
}
