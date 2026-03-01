"use client";

import { CheckCircle2, Clock, Dumbbell, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/useTranslations";
import type { ExerciseLog } from "@/lib/types/workout";

interface WorkoutSummaryProps {
  name: string;
  duration: number;
  exercises: ExerciseLog[];
  onDone: () => void;
}

export function WorkoutSummary({
  name,
  duration,
  exercises,
  onDone,
}: WorkoutSummaryProps) {
  const { t } = useTranslations();
  const totalSets = exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );
  const totalVolume = exercises.reduce(
    (sum, ex) =>
      sum +
      ex.sets
        .filter((s) => s.completed)
        .reduce((vs, s) => vs + s.reps * s.weight, 0),
    0
  );

  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4"
      data-testid="workout-summary"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
        <CheckCircle2 className="h-8 w-8 text-green-600" />
      </div>

      <div className="text-center">
        <h2 className="text-xl font-bold">{t.dashboard.workout.completed}!</h2>
        <p className="text-muted-foreground">{name}</p>
      </div>

      <div className="grid w-full max-w-xs grid-cols-3 gap-3">
        <Card>
          <CardContent className="flex flex-col items-center gap-1 py-3">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-lg font-bold tabular-nums">{duration}</span>
            <span className="text-[10px] text-muted-foreground">{t.common.min}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center gap-1 py-3">
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
            <span className="text-lg font-bold tabular-nums">{totalSets}</span>
            <span className="text-[10px] text-muted-foreground">{t.common.sets}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center gap-1 py-3">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <span className="text-lg font-bold tabular-nums">
              {Math.round(totalVolume)}
            </span>
            <span className="text-[10px] text-muted-foreground">{t.common.kg}</span>
          </CardContent>
        </Card>
      </div>

      <Button className="w-full max-w-xs" onClick={onDone} data-testid="workout-done">
        {t.workouts.summary.done}
      </Button>
    </div>
  );
}
