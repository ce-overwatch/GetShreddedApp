"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { ExerciseCard } from "./ExerciseCard";
import { WorkoutSummary } from "./WorkoutSummary";
import type { DaySummary } from "@/lib/types/program";
import type { ExerciseLog, SetLog, CreateWorkoutLogInput } from "@/lib/types/workout";

interface PreviousWorkoutExercise {
  name: string;
  sets: SetLog[];
}

function buildExerciseLogs(workout: DaySummary["plannedWorkout"]): ExerciseLog[] {
  if (!workout) return [];
  return workout.exercises.map((ex) => {
    const targetRepsNum = parseInt(ex.reps) || 10;
    return {
      name: ex.name,
      targetSets: ex.sets,
      targetReps: ex.reps,
      rest: ex.rest,
      sets: Array.from({ length: ex.sets }, (_, i) => ({
        setNumber: i + 1,
        reps: targetRepsNum,
        weight: 0,
        completed: false,
      })),
    };
  });
}

export function WorkoutSession() {
  const { t } = useTranslations();
  const router = useRouter();
  const queryClient = useQueryClient();
  const startTimeRef = useRef(0);
  const [exercises, setExercises] = useState<ExerciseLog[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [finalDuration, setFinalDuration] = useState(1);

  useEffect(() => {
    startTimeRef.current = Date.now();
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", "today"],
    queryFn: async (): Promise<DaySummary> => {
      const res = await fetch("/api/dashboard/today");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    staleTime: 5 * 60 * 1000,
    select: (d) => {
      if (!initialized && d.plannedWorkout) {
        setExercises(buildExerciseLogs(d.plannedWorkout));
        setInitialized(true);
      }
      return d;
    },
  });

  // Fetch previous week's workout for progressive overload comparison
  const { data: prevWeekExercises } = useQuery({
    queryKey: ["workouts", "previous-week"],
    queryFn: async (): Promise<PreviousWorkoutExercise[]> => {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      const dateStr = lastWeek.toISOString().split("T")[0];
      const res = await fetch(`/api/workouts?date=${dateStr}`);
      const json = await res.json();
      if (!json.success || !json.data?.length) return [];
      const exercises = json.data[0].exercises as PreviousWorkoutExercise[];
      return exercises ?? [];
    },
  });

  const handleSetUpdate = useCallback(
    (
      exerciseIndex: number,
      setIndex: number,
      field: keyof SetLog,
      value: number | boolean
    ) => {
      setExercises((prev) => {
        const next = [...prev];
        const exercise = { ...next[exerciseIndex] };
        const sets = [...exercise.sets];
        sets[setIndex] = { ...sets[setIndex], [field]: value };
        exercise.sets = sets;
        next[exerciseIndex] = exercise;
        return next;
      });
    },
    []
  );

  const finishMutation = useMutation({
    mutationFn: async (payload: CreateWorkoutLogInput) => {
      const res = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "today"] });
      const elapsed = Math.round(
        (Date.now() - startTimeRef.current) / 60000
      );
      setFinalDuration(Math.max(1, elapsed));
      setShowSummary(true);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t.common.somethingWentWrong
      );
    },
  });

  const handleFinish = () => {
    const duration = Math.round((Date.now() - startTimeRef.current) / 60000);
    finishMutation.mutate({
      name: data?.plannedWorkout?.name ?? "Workout",
      programDay: data?.programDayNumber,
      duration: Math.max(1, duration),
      exercises,
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-md" />
          <div className="space-y-1">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border p-4 space-y-3">
            <Skeleton className="h-5 w-36" />
            {Array.from({ length: 3 }).map((_, j) => (
              <Skeleton key={j} className="h-10 w-full rounded-md" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (!data?.plannedWorkout) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">{t.dashboard.workout.noWorkout}</p>
        <Button variant="outline" onClick={() => router.push("/home")}>
          {t.common.back}
        </Button>
      </div>
    );
  }

  if (showSummary) {
    return (
      <WorkoutSummary
        name={data.plannedWorkout.name}
        duration={finalDuration}
        exercises={exercises}
        onDone={() => router.push("/home")}
      />
    );
  }

  return (
    <div className="space-y-4" data-testid="workout-session">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/home")}
          aria-label="Back to home"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-lg font-bold">{data.plannedWorkout.name}</h1>
          <p className="text-xs text-muted-foreground">
            {t.dashboard.workout.exercises.replace("{count}", String(exercises.length))}
          </p>
        </div>
      </div>

      {/* Exercise Cards */}
      {exercises.map((ex, i) => {
        const prevExercise = prevWeekExercises?.find(
          (p) => p.name.toLowerCase() === ex.name.toLowerCase()
        );
        return (
          <ExerciseCard
            key={i}
            exercise={ex}
            exerciseIndex={i}
            previousWeekSets={prevExercise?.sets}
            onSetUpdate={handleSetUpdate}
          />
        );
      })}

      {/* Finish Button */}
      <Button
        className="w-full"
        size="lg"
        onClick={handleFinish}
        disabled={finishMutation.isPending}
        data-testid="finish-workout"
      >
        {finishMutation.isPending && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}
        {t.workouts.session.finishWorkout}
      </Button>
    </div>
  );
}
