interface ExercisePerformance {
  name: string;
  targetSets: number;
  targetReps: string;
  rest: string;
  sets: { setNumber: number; reps: number; weight: number; completed: boolean }[];
}

interface WorkoutLogData {
  day: string;
  exercises: ExercisePerformance[];
}

interface TrainingAdjustmentInput {
  currentWeek: number;
  trainingPlan: {
    schedule: {
      day: string;
      workout: string;
      exercises: { name: string; sets: number; reps: string; rest: string }[];
    }[];
  };
  thisWeekWorkouts: WorkoutLogData[];
  previousWeekWorkouts: WorkoutLogData[];
  trainingAdherence: number;
}

export function buildTrainingAdjustmentPrompt(
  data: TrainingAdjustmentInput
): string {
  return `## Training Program Adjustment — Week ${data.currentWeek}

You are analyzing a user's training performance to adjust their program for next week.

### Current Training Plan
\`\`\`json
${JSON.stringify(data.trainingPlan, null, 2)}
\`\`\`

### This Week's Workout Logs
\`\`\`json
${JSON.stringify(data.thisWeekWorkouts, null, 2)}
\`\`\`

### Previous Week's Workout Logs
\`\`\`json
${JSON.stringify(data.previousWeekWorkouts, null, 2)}
\`\`\`

### Training Adherence
${Math.round(data.trainingAdherence * 100)}% of planned workouts completed this week.

### Analysis Instructions

1. **Progressive overload check:** Compare actual weights and reps this week vs. previous week for each exercise. If the user consistently hit all target reps at the prescribed weight, increase weight by 2.5-5kg (upper body) or 5-10kg (lower body) for next week.

2. **Performance assessment:** If the user fell short of target reps on multiple sets, consider:
   - Maintaining the same weight for another week
   - Reducing weight if they're consistently missing targets by 3+ reps

3. **Volume adjustment:** If the user completed all sets with ease (completing more reps than target), consider adding 1 set to that exercise.

4. **Missed workouts:** If training adherence < 75%, consider simplifying the program (fewer exercises per session) rather than adding volume.

5. **Exercise swaps:** Only suggest swapping an exercise if the user consistently skipped it or performed 0 reps (suggesting equipment issues or injury avoidance).

### Output Format

Return valid JSON matching this schema:
\`\`\`json
{
  "trainingAssessment": "Brief summary of how training went this week",
  "exerciseAdjustments": [
    {
      "exerciseName": "Exercise Name",
      "adjustment": "INCREASE_WEIGHT | INCREASE_REPS | INCREASE_SETS | DECREASE_WEIGHT | DECREASE_REPS | MAINTAIN | SWAP_EXERCISE",
      "previousValue": "e.g., 60kg x 8 reps",
      "newValue": "e.g., 65kg x 8 reps",
      "reason": "Brief reason for the change"
    }
  ],
  "updatedSchedule": {
    "schedule": [
      {
        "day": "Monday",
        "workout": "Workout Name",
        "exercises": [
          { "name": "Exercise", "sets": 4, "reps": "8-10", "rest": "90s" }
        ]
      }
    ]
  },
  "trainingNote": "Coaching note about training progress for next week"
}
\`\`\`

Return ONLY the JSON object, no additional text.`;
}
