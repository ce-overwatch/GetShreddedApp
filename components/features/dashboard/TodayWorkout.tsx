"use client";

import { useState } from "react";
import Link from "next/link";
import { Dumbbell, CheckCircle2, Moon, MessageCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConsultationSheet } from "@/components/features/consultation/ConsultationSheet";
import type { TrainingDay } from "@/lib/types/program";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface TodayWorkoutProps {
  workout: TrainingDay | null;
  workoutLogged: boolean;
}

export function TodayWorkout({ workout, workoutLogged }: TodayWorkoutProps) {
  const { t } = useTranslations();
  const [consultOpen, setConsultOpen] = useState(false);

  if (!workout) {
    return (
      <Card data-testid="today-workout">
        <CardContent className="flex items-center gap-3 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
            <Moon className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">{t.dashboard.workout.restDay}</p>
            <p className="text-sm text-muted-foreground">
              {t.dashboard.workout.restDayDescription}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (workoutLogged) {
    return (
      <Card data-testid="today-workout">
        <CardContent className="flex items-center gap-3 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          </div>
          <div className="flex-1">
            <p className="font-medium">{workout.name}</p>
            <p className="text-sm text-green-600">{t.dashboard.workout.completed}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card data-testid="today-workout">
        <CardHeader className="flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">{t.dashboard.workout.title}</CardTitle>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConsultOpen(true)}
              data-testid="workout-ask-ai-button"
            >
              <MessageCircle className="mr-1 h-4 w-4" />
              {t.consultation.title}
            </Button>
            <Button size="sm" asChild data-testid="start-workout-button">
              <Link href="/workout">
                <Dumbbell className="mr-1 h-4 w-4" />
                {t.dashboard.workout.startWorkout}
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="mb-2 font-medium">{workout.name}</p>
          <div className="space-y-1">
            {workout.exercises.slice(0, 4).map((ex, i) => (
              <p key={i} className="text-sm text-muted-foreground">
                {ex.name} — {ex.sets} &times; {ex.reps}
              </p>
            ))}
            {workout.exercises.length > 4 && (
              <p className="text-xs text-muted-foreground">
                +{workout.exercises.length - 4} more exercises
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <ConsultationSheet
        open={consultOpen}
        onOpenChange={setConsultOpen}
        type="workout"
      />
    </>
  );
}
