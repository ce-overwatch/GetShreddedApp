const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extremely_active: 1.9,
};

export function calculateBMR(
  sex: string,
  weightKg: number,
  heightCm: number,
  age: number
): number {
  // Mifflin-St Jeor equation
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "female" ? base - 161 : base + 5;
}

export function calculateTDEE(bmr: number, activityLevel: string): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.2;
  return Math.round(bmr * multiplier);
}

export interface EnergyBalanceResult {
  tdee: number;
  consumed: number;
  balance: number;
  isDeficit: boolean;
}

export function estimateEnergyBalance(
  tdee: number,
  consumedCalories: number
): EnergyBalanceResult {
  const balance = consumedCalories - tdee;
  return {
    tdee,
    consumed: consumedCalories,
    balance,
    isDeficit: balance < 0,
  };
}
