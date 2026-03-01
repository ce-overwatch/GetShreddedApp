"use client";

import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import type { DaySummary } from "@/lib/types/program";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface DayDetailProps {
  date: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

async function fetchDay(date: string): Promise<DaySummary> {
  const res = await fetch(`/api/dashboard/today?date=${date}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

export function DayDetail({ date, open, onOpenChange }: DayDetailProps) {
  const { t } = useTranslations();
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", "today", date],
    queryFn: () => fetchDay(date!),
    enabled: !!date && open,
  });

  const displayDate = date
    ? new Date(date + "T12:00:00").toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[70vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{displayDate}</SheetTitle>
          <SheetDescription>
            {data
              ? data.isTrainingDay
                ? t.calendar.dayDetail.training
                : t.calendar.dayDetail.restDay
              : t.common.loading}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4 pb-6">
          {isLoading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          )}

          {data && (
            <>
              {/* Macro targets */}
              <div>
                <h3 className="mb-2 text-sm font-semibold">{t.common.target}</h3>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {(
                    [
                      [t.common.calories, data.targets.calories, t.common.kcal],
                      [t.common.protein, data.targets.protein, t.common.grams],
                      [t.common.carbs, data.targets.carbs, t.common.grams],
                      [t.common.fat, data.targets.fat, t.common.grams],
                    ] as const
                  ).map(([label, val, unit]) => (
                    <div
                      key={label}
                      className="rounded-md bg-muted px-2 py-1.5"
                    >
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-sm font-semibold tabular-nums">
                        {val}
                        <span className="text-xs font-normal">{unit}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Logged meals */}
              {data.loggedMeals.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold">{t.calendar.dayDetail.mealsLogged}</h3>
                  <div className="space-y-2">
                    {data.loggedMeals.map((meal) => (
                      <div
                        key={meal.id}
                        className="flex items-center justify-between rounded-md border p-2"
                      >
                        <div>
                          <p className="text-sm font-medium">{meal.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {meal.calories} {t.common.kcal}
                          </p>
                        </div>
                        <Badge variant="secondary" className="text-[10px]">
                          {meal.mealType}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Workout */}
              {data.plannedWorkout && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold">
                    {t.dashboard.workout.title}: {data.plannedWorkout.name}
                  </h3>
                  {data.workoutLogged ? (
                    <Badge
                      variant="default"
                      className="bg-green-600 text-white"
                    >
                      {t.calendar.dayDetail.statusCompleted}
                    </Badge>
                  ) : (
                    <div className="space-y-1">
                      {data.plannedWorkout.exercises.map((ex, i) => (
                        <p key={i} className="text-sm text-muted-foreground">
                          {ex.name} — {ex.sets} &times; {ex.reps}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {data.loggedMeals.length === 0 && !data.workoutLogged && (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  {t.common.noData}
                </p>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
