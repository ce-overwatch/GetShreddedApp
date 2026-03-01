"use client";

import { AlertTriangle, Loader2, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { MissedWorkout } from "@/lib/types/program";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface MissedWorkoutCardProps {
  missedWorkouts: MissedWorkout[];
  rescheduling?: boolean;
  onReschedule: (workout: MissedWorkout) => Promise<void>;
}

export function MissedWorkoutCard({
  missedWorkouts,
  rescheduling,
  onReschedule,
}: MissedWorkoutCardProps) {
  const { t } = useTranslations();
  if (missedWorkouts.length === 0) return null;

  return (
    <Card className="border-amber-500/30 bg-amber-50/50 dark:bg-amber-900/10" data-testid="missed-workout-card">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-4 w-4" />
          {t.dashboard.missedWorkout.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {missedWorkouts.map((workout) => (
          <div
            key={workout.originalDay}
            className="flex items-center justify-between rounded-md border border-amber-200 bg-white p-3 dark:border-amber-800 dark:bg-zinc-900"
          >
            <div>
              <p className="text-sm font-medium">{workout.workoutName}</p>
              <p className="text-xs capitalize text-muted-foreground">
                {t.common.planned} {workout.originalDay}
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onReschedule(workout)}
              disabled={rescheduling}
              data-testid={`reschedule-${workout.originalDay}`}
            >
              {rescheduling ? (
                <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
              ) : (
                <RotateCcw className="mr-1 h-3.5 w-3.5" />
              )}
              {t.dashboard.missedWorkout.reschedule}
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
