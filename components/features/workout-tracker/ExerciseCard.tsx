"use client";

import { useState } from "react";
import { Check, Loader2, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n/useTranslations";
import type { ExerciseLog, SetLog } from "@/lib/types/workout";

interface ExerciseFeedback {
  feedback: string;
  progressStatus: "ON_TRACK" | "EXCEEDING" | "BEHIND";
}

interface ExerciseCardProps {
  exercise: ExerciseLog;
  exerciseIndex: number;
  previousWeekSets?: SetLog[];
  onSetUpdate: (
    exerciseIndex: number,
    setIndex: number,
    field: keyof SetLog,
    value: number | boolean
  ) => void;
}

const STATUS_CONFIG = {
  ON_TRACK: { label: "On Track", className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
  EXCEEDING: { label: "Exceeding", className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
  BEHIND: { label: "Behind", className: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" },
} as const;

export function ExerciseCard({
  exercise,
  exerciseIndex,
  previousWeekSets,
  onSetUpdate,
}: ExerciseCardProps) {
  const { t } = useTranslations();
  const [feedback, setFeedback] = useState<ExerciseFeedback | null>(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);

  const allSetsCompleted = exercise.sets.every((s) => s.completed);

  const handleGetFeedback = async () => {
    setIsLoadingFeedback(true);
    try {
      const res = await fetch("/api/workouts/exercise-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseName: exercise.name,
          targetSets: exercise.targetSets,
          targetReps: exercise.targetReps,
          completedSets: exercise.sets,
          previousWeekSets,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setFeedback(json.data);
      }
    } catch {
      // Silently fail — feedback is non-critical
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  return (
    <Card data-testid={`exercise-card-${exerciseIndex}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">{exercise.name}</CardTitle>
        <p className="text-xs text-muted-foreground">
          {exercise.targetSets} {t.common.sets} &times; {exercise.targetReps} {t.common.reps} &middot;{" "}
          {exercise.rest} {t.common.rest}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          {/* Header row */}
          <div className="grid grid-cols-[2.5rem_1fr_1fr_2.5rem] gap-2 text-xs font-medium text-muted-foreground">
            <span>{t.workouts.exercise.logSet}</span>
            <span>{t.workouts.exercise.weight}</span>
            <span>{t.common.reps}</span>
            <span></span>
          </div>

          {exercise.sets.map((set, setIndex) => (
            <div
              key={setIndex}
              className={cn(
                "grid grid-cols-[2.5rem_1fr_1fr_2.5rem] items-center gap-2",
                set.completed && "opacity-50"
              )}
            >
              <span className="text-center text-sm font-medium tabular-nums">
                {set.setNumber}
              </span>
              <Input
                type="number"
                inputMode="decimal"
                value={set.weight || ""}
                placeholder={t.common.kg}
                className="h-9 text-center"
                aria-label={`Weight in kg for ${exercise.name} set ${set.setNumber}`}
                onChange={(e) =>
                  onSetUpdate(
                    exerciseIndex,
                    setIndex,
                    "weight",
                    Number(e.target.value)
                  )
                }
              />
              <Input
                type="number"
                inputMode="numeric"
                value={set.reps || ""}
                placeholder={t.common.reps}
                className="h-9 text-center"
                aria-label={`Reps for ${exercise.name} set ${set.setNumber}`}
                onChange={(e) =>
                  onSetUpdate(
                    exerciseIndex,
                    setIndex,
                    "reps",
                    Number(e.target.value)
                  )
                }
              />
              <Button
                variant={set.completed ? "default" : "outline"}
                size="icon"
                className="h-9 w-9"
                aria-label={`Mark set ${set.setNumber} of ${exercise.name} as ${set.completed ? "incomplete" : "complete"}`}
                onClick={() =>
                  onSetUpdate(
                    exerciseIndex,
                    setIndex,
                    "completed",
                    !set.completed
                  )
                }
              >
                <Check className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        {/* Get Feedback button — appears when all sets are completed */}
        {allSetsCompleted && !feedback && (
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs"
            onClick={handleGetFeedback}
            disabled={isLoadingFeedback}
            data-testid={`get-feedback-${exerciseIndex}`}
          >
            {isLoadingFeedback ? (
              <Loader2 className="mr-1 h-3 w-3 animate-spin" />
            ) : (
              <MessageSquare className="mr-1 h-3 w-3" />
            )}
            {t.workouts.summary.coachFeedback}
          </Button>
        )}

        {/* Feedback display */}
        {feedback && (
          <div
            className="rounded-md bg-muted/50 p-3 space-y-2"
            data-testid={`exercise-feedback-${exerciseIndex}`}
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="h-3.5 w-3.5 text-primary" />
              <Badge
                variant="secondary"
                className={cn("text-[10px]", STATUS_CONFIG[feedback.progressStatus].className)}
              >
                {STATUS_CONFIG[feedback.progressStatus].label}
              </Badge>
            </div>
            <p className="text-xs leading-relaxed">{feedback.feedback}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
