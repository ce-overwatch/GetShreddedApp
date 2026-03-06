"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Sparkles, Moon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { DaySummary } from "@/lib/types/program";
import type { DailyBadgesData } from "@/lib/types/badges";
import { useTranslations } from "@/lib/i18n/useTranslations";

export function DailyRecapCard() {
  const { t } = useTranslations();
  const queryClient = useQueryClient();

  const MACROS = [
    { key: "calories" as const, label: t.common.calories, unit: t.common.kcal },
    { key: "protein" as const, label: t.common.protein, unit: t.common.grams },
    { key: "carbs" as const, label: t.common.carbs, unit: t.common.grams },
    { key: "fat" as const, label: t.common.fat, unit: t.common.grams },
  ];

  const { data: dashboard } = useQuery<DaySummary>({
    queryKey: ["dashboard", "today"],
    queryFn: async () => {
      const res = await fetch("/api/dashboard/today");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: badges } = useQuery<DailyBadgesData>({
    queryKey: ["badges", "today"],
    queryFn: async () => {
      const res = await fetch("/api/badges/today");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
  });

  const hour = new Date().getHours();
  const hasMeals = dashboard && dashboard.loggedMeals.length >= 1;
  const visible = hour >= 20 && hasMeals;

  // Auto-fetch coaching note when recap is visible and no note cached
  useQuery<DailyBadgesData>({
    queryKey: ["badges", "today", "note"],
    queryFn: async () => {
      const res = await fetch("/api/badges/today?note=true");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      const noteData = json.data as DailyBadgesData;
      // Write back to shared cache so DailyBadges stays in sync
      queryClient.setQueryData<DailyBadgesData>(["badges", "today"], (old) =>
        old ? { ...old, coachingNote: noteData.coachingNote } : noteData
      );
      return noteData;
    },
    enabled: !!visible && !badges?.coachingNote,
    staleTime: Infinity,
  });

  if (!visible) return null;

  if (!dashboard || !badges) {
    return (
      <Card>
        <CardContent className="space-y-3 p-4">
          <Skeleton className="h-5 w-32" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const { targets, consumed, workoutLogged, plannedWorkout } = dashboard;

  return (
    <Card data-testid="daily-recap">
      <CardContent className="space-y-4 p-4">
        <div className="flex items-center gap-2">
          <Moon className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">{t.dashboard.recap.title}</h3>
        </div>

        {/* Nutrition — per-macro progress bars */}
        <div className="space-y-2">
          {MACROS.map(({ key, label, unit }) => {
            const target = targets[key];
            const value = consumed[key];
            const pct = target > 0 ? Math.round((value / target) * 100) : 0;
            return (
              <div key={key}>
                <div className="mb-0.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="tabular-nums">
                    {Math.round(value)}/{Math.round(target)}
                    {unit} ({pct}%)
                  </span>
                </div>
                <Progress value={Math.min(pct, 100)} className="h-2" />
              </div>
            );
          })}
        </div>

        {/* Workout status */}
        <div className="flex items-center gap-2 rounded-md bg-muted/50 px-3 py-2 text-sm">
          {!plannedWorkout ? (
            <>
              <Moon className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">{t.dashboard.workout.restDay}</span>
            </>
          ) : workoutLogged ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="font-medium text-green-600">
                {t.dashboard.workout.completed}
              </span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 text-amber-600" />
              <span className="font-medium text-amber-600">
                {t.dashboard.missedWorkout.title}
              </span>
            </>
          )}
        </div>

        {/* Energy balance */}
        {badges.energyBalance && (
          <div className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2 text-sm">
            <span
              className={
                badges.energyBalance.isDeficit
                  ? "font-medium text-green-600 dark:text-green-400"
                  : "font-medium text-amber-600 dark:text-amber-400"
              }
            >
              {t.dashboard.recap.estimatedBalance}: {badges.energyBalance.balance > 0 ? "+" : ""}
              {badges.energyBalance.balance} {t.common.kcal}
              {badges.energyBalance.isDeficit ? " (deficit)" : " (surplus)"}
            </span>
          </div>
        )}

        {/* AI coaching note */}
        {badges.coachingNote && (
          <div className="rounded-md bg-muted/50 p-3">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed">{badges.coachingNote}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
