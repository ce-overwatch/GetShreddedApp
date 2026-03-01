interface WeeklyCheckInPromptData {
  currentWeek: number;
  totalWeeks: number;
  sex: string;
  currentWeight: number;
  currentBodyFat: number;
  weightHistory: { week: number; weight: number }[];
  bodyFatHistory: { week: number; bodyFat: number }[];
  currentCalories: number;
  currentProtein: number;
  currentCarbs: number;
  currentFat: number;
  nutritionAdherence: number;
  trainingAdherence: number;
  measurements?: {
    waist?: number;
    chest?: number;
    arms?: number;
  };
  targetBodyFat?: number;
  targetWeight?: number;
  activityData?: {
    avgSteps: number;
    avgActivityLevel: string;
    daysLogged: number;
  };
}

export function buildWeeklyCheckInPrompt(data: WeeklyCheckInPromptData): string {
  const weightTrend = data.weightHistory
    .slice(-4)
    .map((w) => `Week ${w.week}: ${w.weight} kg`)
    .join(", ");

  const bfTrend = data.bodyFatHistory
    .slice(-4)
    .map((b) => `Week ${b.week}: ${b.bodyFat}%`)
    .join(", ");

  const measurements = data.measurements
    ? `\n- Waist: ${data.measurements.waist ?? "N/A"} cm\n- Chest: ${data.measurements.chest ?? "N/A"} cm\n- Arms: ${data.measurements.arms ?? "N/A"} cm`
    : "\n- No measurements provided this week";

  const activitySection = data.activityData
    ? `\n## Daily Activity This Week\n\n- Average Steps: ${data.activityData.avgSteps}\n- Average Activity Level: ${data.activityData.avgActivityLevel}\n- Days Logged: ${data.activityData.daysLogged} of 7`
    : "\n## Daily Activity This Week\n\n- No activity data logged this week";

  return `Analyze this user's weekly check-in and provide coaching feedback. Return ONLY valid JSON matching the schema described below — no markdown, no explanation, no code blocks.

## Program Context

- Week: ${data.currentWeek} of ${data.totalWeeks}
- Sex: ${data.sex}
- Target Body Fat: ${data.targetBodyFat ? `${data.targetBodyFat}%` : "Not set"}
- Target Weight: ${data.targetWeight ? `${data.targetWeight} kg` : "Not set"}

## Current Targets

- Daily Calories: ${data.currentCalories} kcal
- Protein: ${data.currentProtein}g | Carbs: ${data.currentCarbs}g | Fat: ${data.currentFat}g

## This Week's Check-in

- Weight: ${data.currentWeight} kg
- Body Fat: ${data.currentBodyFat}%
- Nutrition Adherence: ${data.nutritionAdherence}%
- Training Adherence: ${data.trainingAdherence}%${measurements}
${activitySection}

## Trends (last 4 weeks)

- Weight: ${weightTrend || "First check-in"}
- Body Fat: ${bfTrend || "First check-in"}

## Analysis Instructions

1. Calculate the rate of weight loss (target: 0.5-1% of bodyweight per week).
2. Assess whether progress is on track, too slow, too fast, or if low adherence is the issue.
3. If progress is too slow: reduce calories by 5-10% (but NEVER below ${data.sex === "FEMALE" ? "1200" : "1500"} kcal).
4. If progress is too fast (risk of muscle loss): increase calories by 5-10%, especially carbs.
5. If adherence is below 70%: focus coaching on adherence rather than making calorie adjustments.
6. If on track: maintain current targets.
7. Consider daily activity levels when assessing energy expenditure. Higher activity may justify maintaining or increasing calories even if scale weight isn't dropping. Lower-than-expected activity may explain a plateau.

## Required JSON Output

{
  "weekSummary": "Brief 1-2 sentence summary of the week's progress",
  "progressAssessment": "ON_TRACK" | "TOO_SLOW" | "TOO_FAST" | "LOW_ADHERENCE",
  "adjustments": [
    {
      "field": "dailyCalories" | "proteinGrams" | "carbsGrams" | "fatGrams",
      "previousValue": number,
      "newValue": number,
      "reason": "string explaining why this change was made"
    }
  ],
  "coachingNote": "Personalized coaching feedback (2-4 sentences in the selected coaching tone)",
  "focusNextWeek": "One specific focus area for the coming week"
}

If no adjustments are needed, return an empty adjustments array.
Return ONLY the JSON object. No other text.`;
}
