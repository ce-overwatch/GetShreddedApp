export interface WeightTrendPoint {
  week: number;
  label: string;
  weight: number | null;
  bodyFat: number | null;
}

export interface MacroAdherenceWeek {
  week: number;
  label: string;
  targetCalories: number;
  actualCalories: number;
  daysLogged: number;
}

export interface TrainingCompletionWeek {
  week: number;
  label: string;
  planned: number;
  completed: number;
}

export interface TrainingVolumeWeek {
  week: number;
  weekLabel: string;
  totalVolume: number;
  totalSets: number;
}

export interface InsightsData {
  weightTrend: WeightTrendPoint[];
  macroAdherence: MacroAdherenceWeek[];
  trainingCompletion: TrainingCompletionWeek[];
  trainingVolume: TrainingVolumeWeek[];
  summary: {
    totalWeeks: number;
    avgNutritionAdherence: number;
    avgTrainingAdherence: number;
    totalWorkouts: number;
    weightChange: number | null;
    bodyFatChange: number | null;
  };
}
