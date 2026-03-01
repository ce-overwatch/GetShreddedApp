export interface PlannedMeal {
  name: string;
  mealType: "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface PlannedExercise {
  name: string;
  sets: number;
  reps: string; // e.g. "8-12" or "10"
  rest: string; // e.g. "90s"
  notes?: string;
}

export interface TrainingDay {
  name: string;
  exercises: PlannedExercise[];
}

export interface NutritionDayPlan {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  meals: PlannedMeal[];
}

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface MissedWorkout {
  originalDay: string;
  workoutName: string;
  exercises: PlannedExercise[];
}

export interface DaySummary {
  date: string;
  dayOfWeek: string;
  programDayNumber: number;
  isTrainingDay: boolean;
  targets: MacroTotals;
  consumed: MacroTotals;
  plannedMeals: PlannedMeal[];
  plannedWorkout: TrainingDay | null;
  loggedMeals: LoggedMeal[];
  workoutLogged: boolean;
  workoutLogId?: string;
  missedWorkouts?: MissedWorkout[];
}

export interface LoggedMeal {
  id: string;
  name: string;
  mealType: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  logMethod: string;
  createdAt: string;
}
