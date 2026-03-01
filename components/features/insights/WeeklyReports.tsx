"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { CheckInSummary } from "@/components/features/check-in/CheckInSummary";
import type { CheckInData } from "@/lib/types/check-in";
import { useTranslations } from "@/lib/i18n/useTranslations";

export function WeeklyReports() {
  const { t } = useTranslations();
  const { data: checkIns, isLoading } = useQuery<CheckInData[]>({
    queryKey: ["check-in"],
    queryFn: async () => {
      const res = await fetch("/api/check-in");
      const json = await res.json();
      if (!json.success) return [];
      return json.data;
    },
  });

  const [expandedWeek, setExpandedWeek] = useState<number | null>(null);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="space-y-3 p-4">
          <Skeleton className="h-5 w-36" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </CardContent>
      </Card>
    );
  }

  // Sorted descending by week number (most recent first)
  const sorted = checkIns
    ?.filter((c) => c.aiSummary)
    .sort((a, b) => b.weekNumber - a.weekNumber);

  if (!sorted || sorted.length === 0) return null;

  return (
    <Card data-testid="weekly-reports">
      <CardContent className="space-y-2 p-4">
        <h3 className="text-sm font-semibold">{t.insights.weeklyReports.title}</h3>

        {sorted.map((checkIn, idx) => {
          const isOpen = expandedWeek === checkIn.weekNumber;
          // The next item in the sorted array is the previous week
          const previousCheckIn = sorted[idx + 1] ?? null;
          const previousWeek = previousCheckIn
            ? {
                weight: previousCheckIn.weight,
                bodyFat: previousCheckIn.bodyFat,
                nutritionAdherence: previousCheckIn.nutritionAdherence,
                trainingAdherence: previousCheckIn.trainingAdherence,
              }
            : null;

          return (
            <div key={checkIn.id} className="rounded-lg border">
              <Button
                variant="ghost"
                className="flex w-full items-center justify-between px-3 py-2 text-left"
                onClick={() =>
                  setExpandedWeek(isOpen ? null : checkIn.weekNumber)
                }
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">
                    {t.common.week} {checkIn.weekNumber}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {checkIn.weight != null && `${checkIn.weight} kg`}
                    {checkIn.weight != null && checkIn.bodyFat != null && " · "}
                    {checkIn.bodyFat != null && `${checkIn.bodyFat}% BF`}
                  </span>
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-muted-foreground transition-transform",
                    isOpen && "rotate-180"
                  )}
                />
              </Button>

              {isOpen && checkIn.aiSummary && (
                <div className="border-t px-3 py-3">
                  <CheckInSummary
                    summary={checkIn.aiSummary}
                    nutritionAdherence={checkIn.nutritionAdherence ?? 0}
                    trainingAdherence={checkIn.trainingAdherence ?? 0}
                    currentWeight={checkIn.weight ?? undefined}
                    currentBodyFat={checkIn.bodyFat ?? undefined}
                    previousWeek={previousWeek}
                  />
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
