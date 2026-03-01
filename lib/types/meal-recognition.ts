export interface RecognizedItem {
  name: string;
  estimatedGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
  alternatives?: string[];
}

export interface MealRecognitionResult {
  items: RecognizedItem[];
  overallConfidence: number;
  contextualNote: string;
}
