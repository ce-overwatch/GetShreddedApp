import { z } from "zod/v4";

export const basicInfoSchema = z.object({
  age: z.number().min(16, "Must be at least 16").max(100),
  sex: z.enum(["MALE", "FEMALE"]),
  weight: z.number().min(30, "Weight must be at least 30 kg").max(300),
  height: z.number().min(100, "Height must be at least 100 cm").max(250),
  bodyFat: z.number().min(3).max(60).optional(),
});

export const goalsSchema = z.object({
  targetBodyFat: z.number().min(5).max(50).optional(),
  targetWeight: z.number().min(30).max(300).optional(),
});

export const activitySchema = z.object({
  activityLevel: z.enum([
    "SEDENTARY",
    "LIGHTLY_ACTIVE",
    "MODERATELY_ACTIVE",
    "VERY_ACTIVE",
    "EXTREMELY_ACTIVE",
  ]),
  experienceLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  exerciseFrequency: z.number().min(0).max(7),
  exerciseTypes: z.array(z.string()).min(1, "Select at least one exercise type"),
});

export const dietaryInfoSchema = z.object({
  allergies: z.array(z.string()),
  dietaryRestrictions: z.array(z.string()),
});

export const favoriteFoodsSchema = z.object({
  favoriteFoods: z.array(z.string()),
});

export const mealPreferencesSchema = z.object({
  preferredMealCount: z.number().min(2).max(6),
  mealTiming: z.array(z.string()).min(1),
});

export const workoutPreferencesSchema = z.object({
  preferredWorkoutTypes: z.array(z.string()).min(1, "Select at least one workout type"),
});

export const equipmentSchema = z.object({
  availableEquipment: z.array(z.string()).min(1, "Select at least one"),
});

export const trainingScheduleSchema = z.object({
  trainingDays: z.array(z.string()).min(1, "Select at least one training day"),
});

export const dietaryApproachSchema = z.object({
  dietaryApproach: z.enum(["FLEXIBLE_MACRO", "MEAL_PLAN", "HYBRID"]),
});

export const coachingToneSchema = z.object({
  coachingTone: z.enum(["SCIENCE_COACH", "MOTIVATIONAL_TRAINER", "CALM_MENTOR"]),
});

export interface DayMeals {
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
}

export type EatingDiary = Record<string, DayMeals>;

export interface OnboardingData {
  // Step 1: Basic Info
  age: number | null;
  sex: "MALE" | "FEMALE" | null;
  weight: number | null;
  height: number | null;
  bodyFat: number | null;
  // Step 2: Goals
  targetBodyFat: number | null;
  targetWeight: number | null;
  // Step 3: Activity
  activityLevel: string | null;
  experienceLevel: string | null;
  exerciseFrequency: number | null;
  exerciseTypes: string[];
  // Step 4: Dietary Info
  allergies: string[];
  dietaryRestrictions: string[];
  // Step 5: Eating Diary (optional)
  eatingDiary: EatingDiary | null;
  // Step 6: Favorite Foods
  favoriteFoods: string[];
  // Step 7: Meal Preferences
  preferredMealCount: number | null;
  mealTiming: string[];
  // Step 8: Workout Preferences
  preferredWorkoutTypes: string[];
  // Step 9: Equipment
  availableEquipment: string[];
  // Step 10: Training Schedule
  trainingDays: string[];
  // Step 11: Dietary Approach
  dietaryApproach: string | null;
  // Step 12: Coaching Tone
  coachingTone: string | null;
}

export const TOTAL_STEPS = 12;
