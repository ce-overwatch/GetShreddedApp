"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, ClipboardCheck } from "lucide-react";
import { toast } from "sonner";
import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MacroSummary } from "./MacroSummary";
import { WaterTracker } from "./WaterTracker";
import { TodayMeals } from "./TodayMeals";
import { TodayWorkout } from "./TodayWorkout";
import { ActivityLogCard } from "./ActivityLogCard";
import { DailyBadges } from "./DailyBadges";
import { DailyRecapCard } from "./DailyRecapCard";
import { EndOfDaySheet } from "./EndOfDaySheet";
import { MissedWorkoutCard } from "./MissedWorkoutCard";
import { CheckInSheet } from "@/components/features/check-in/CheckInSheet";
import { SnapLogSheet } from "@/components/features/meal-logger/SnapLogSheet";
import type { DailyActivityData } from "@/lib/types/activity";
import type { DaySummary, MissedWorkout } from "@/lib/types/program";
import { useTranslations } from "@/lib/i18n/useTranslations";

async function fetchToday(date?: string): Promise<DaySummary> {
  const params = date ? `?date=${date}` : "";
  const res = await fetch(`/api/dashboard/today${params}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

export function DashboardPage() {
  const { t } = useTranslations();
  const queryClient = useQueryClient();
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [snapLogOpen, setSnapLogOpen] = useState(false);
  const [endOfDayOpen, setEndOfDayOpen] = useState(false);
  const [endOfDayChecked, setEndOfDayChecked] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard", "today"],
    queryFn: () => fetchToday(),
    staleTime: 5 * 60 * 1000, // 5 min — mutations invalidate on change
  });

  // Check if weekly check-in is due (no check-in for the current week)
  const { data: checkIns } = useQuery({
    queryKey: ["check-in"],
    queryFn: async () => {
      const res = await fetch("/api/check-in");
      const json = await res.json();
      if (!json.success) return [];
      return json.data as { weekNumber: number }[];
    },
  });

  // Check end-of-day conditions when activity data arrives
  const checkEndOfDay = useCallback(
    (activityResult: DailyActivityData | null) => {
      if (endOfDayChecked || !data) return;
      setEndOfDayChecked(true);

      const hour = new Date().getHours();
      const noMealsLogged = data.loggedMeals.length === 0;
      const noWorkoutLogged = !data.workoutLogged;
      const noPlanResponse = activityResult?.followedPlan == null;

      if (hour >= 20 && noMealsLogged && noWorkoutLogged && noPlanResponse) {
        setEndOfDayOpen(true);
      }
    },
    [data, endOfDayChecked]
  );

  // Fetch activity data for end-of-day prompt logic (also used by WaterTracker)
  useQuery<DailyActivityData | null>({
    queryKey: ["activity", "today"],
    queryFn: async () => {
      const res = await fetch("/api/activity");
      const json = await res.json();
      if (!json.success) return null;
      const result = json.data as DailyActivityData | null;
      checkEndOfDay(result);
      return result;
    },
  });

  const currentWeek = data?.programDayNumber
    ? Math.floor((data.programDayNumber - 1) / 7) + 1
    : 1;
  const hasCheckedInThisWeek = checkIns?.some(
    (c) => c.weekNumber === currentWeek
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        {/* Macro gauges */}
        <div className="flex justify-around py-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <Skeleton className="h-20 w-20 rounded-full" />
              <Skeleton className="h-3 w-12" />
            </div>
          ))}
        </div>
        {/* Water tracker */}
        <Skeleton className="h-20 w-full rounded-xl" />
        {/* Meals card */}
        <div className="rounded-xl border p-4 space-y-3">
          <Skeleton className="h-5 w-16" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
        {/* Workout card */}
        <Skeleton className="h-28 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "Failed to load dashboard"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="dashboard-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold capitalize">{data.dayOfWeek}</h1>
          <p className="text-sm text-muted-foreground">
            Day {data.programDayNumber}
          </p>
        </div>
        <Badge variant={data.isTrainingDay ? "default" : "secondary"}>
          {data.isTrainingDay ? t.onboarding.programReview.trainingDay : t.dashboard.workout.restDay}
        </Badge>
      </div>

      {/* Weekly Check-in CTA */}
      {!hasCheckedInThisWeek && (
        <Card
          className="cursor-pointer border-primary/30 bg-primary/5 transition-colors hover:bg-primary/10"
          onClick={() => setCheckInOpen(true)}
          data-testid="check-in-cta"
        >
          <CardContent className="flex items-center gap-3 p-3">
            <ClipboardCheck className="h-5 w-5 text-primary" />
            <div className="flex-1">
              <p className="text-sm font-medium">{t.checkin.sheet.title}</p>
              <p className="text-xs text-muted-foreground">
                {t.checkin.sheet.description}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <CheckInSheet
        open={checkInOpen}
        onOpenChange={setCheckInOpen}
        currentWeek={currentWeek}
      />

      {/* Missed Workouts */}
      {data.missedWorkouts && data.missedWorkouts.length > 0 && (
        <MissedWorkoutCard
          missedWorkouts={data.missedWorkouts}
          rescheduling={rescheduling}
          onReschedule={async (missed: MissedWorkout) => {
            setRescheduling(true);
            try {
              const res = await fetch("/api/workouts/reschedule", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  originalDay: missed.originalDay,
                  workoutName: missed.workoutName,
                  exercises: missed.exercises,
                }),
              });
              const json = await res.json();
              if (!json.success) throw new Error(json.error);
              queryClient.invalidateQueries({ queryKey: ["dashboard", "today"] });
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed to reschedule workout");
            } finally {
              setRescheduling(false);
            }
          }}
        />
      )}

      {/* Macro Gauges */}
      <MacroSummary targets={data.targets} consumed={data.consumed} />

      {/* Water Tracker */}
      <WaterTracker />

      {/* Meals */}
      <TodayMeals
        plannedMeals={data.plannedMeals}
        loggedMeals={data.loggedMeals}
      />

      {/* Workout */}
      <TodayWorkout
        workout={data.plannedWorkout}
        workoutLogged={data.workoutLogged}
      />

      {/* Activity Log */}
      <ActivityLogCard />

      {/* Daily Badges */}
      <DailyBadges />

      {/* Daily Recap (visible after 8pm if meals logged) */}
      <DailyRecapCard />

      {/* End of Day Prompt */}
      <EndOfDaySheet open={endOfDayOpen} onOpenChange={setEndOfDayOpen} />

      {/* Snap & Log FAB */}
      <Button
        size="lg"
        className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] right-4 z-40 h-14 w-14 rounded-full shadow-lg"
        onClick={() => setSnapLogOpen(true)}
        data-testid="snap-log-fab"
      >
        <Camera className="h-6 w-6" />
        <span className="sr-only">{t.dashboard.snapLog}</span>
      </Button>

      <SnapLogSheet open={snapLogOpen} onOpenChange={setSnapLogOpen} />
    </div>
  );
}
