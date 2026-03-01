"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingDown, Dumbbell, Target } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WeightTrendChart } from "./WeightTrendChart";
import { MacroAdherenceChart } from "./MacroAdherenceChart";
import { TrainingCompletionChart } from "./TrainingCompletionChart";
import { TrainingVolumeChart } from "./TrainingVolumeChart";
import { WeeklyReports } from "./WeeklyReports";
import type { InsightsData } from "@/lib/types/insights";
import { useTranslations } from "@/lib/i18n/useTranslations";

type TimeRange = "weekly" | "monthly";

async function fetchInsights(range: TimeRange): Promise<InsightsData> {
  const res = await fetch(`/api/insights?range=${range}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

export function InsightsPage() {
  const { t } = useTranslations();
  const [range, setRange] = useState<TimeRange>("weekly");

  const { data, isLoading, error } = useQuery({
    queryKey: ["insights", range],
    queryFn: () => fetchInsights(range),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-20" />
          <Skeleton className="h-8 w-36 rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          {error instanceof Error ? error.message : t.common.somethingWentWrong}
        </p>
      </div>
    );
  }

  if (!data || data.summary.totalWeeks === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2" data-testid="insights-empty">
        <Target className="h-10 w-10 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{t.common.noData}</p>
        <p className="text-xs text-muted-foreground">
          {t.insights.weeklyReports.noReports}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="insights-page">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{t.insights.title}</h1>
        <div className="flex gap-1 rounded-lg border p-0.5">
          <Button
            variant={range === "weekly" ? "default" : "ghost"}
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => setRange("weekly")}
          >
            {t.insights.timeRange.oneWeek}
          </Button>
          <Button
            variant={range === "monthly" ? "default" : "ghost"}
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => setRange("monthly")}
          >
            {t.insights.timeRange.oneMonth}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard
          icon={<Target className="h-4 w-4" />}
          label={t.insights.macros.averageAdherence}
          value={`${data.summary.avgNutritionAdherence}%`}
        />
        <SummaryCard
          icon={<Dumbbell className="h-4 w-4" />}
          label={t.insights.training.completionRate}
          value={`${data.summary.avgTrainingAdherence}%`}
        />
        <SummaryCard
          icon={<Dumbbell className="h-4 w-4" />}
          label={t.insights.training.workoutsCompleted}
          value={`${data.summary.totalWorkouts}`}
        />
        <SummaryCard
          icon={<TrendingDown className="h-4 w-4" />}
          label={t.insights.weight.change}
          value={
            data.summary.weightChange != null
              ? `${data.summary.weightChange > 0 ? "+" : ""}${data.summary.weightChange} kg`
              : "—"
          }
        />
      </div>

      {/* Charts */}
      <WeightTrendChart data={data.weightTrend} />
      <MacroAdherenceChart data={data.macroAdherence} />
      <TrainingCompletionChart data={data.trainingCompletion} />
      <TrainingVolumeChart data={data.trainingVolume} />

      {/* Past Weekly Check-in Reports */}
      <WeeklyReports />
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-3">
        <div className="text-muted-foreground">{icon}</div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
