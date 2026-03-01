"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, TrendingDown, TrendingUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n/useTranslations";
import type { CheckInAISummary, CheckInAdjustment } from "@/lib/types/check-in";

interface PreviousWeekData {
  weight: number | null;
  bodyFat: number | null;
  nutritionAdherence: number | null;
  trainingAdherence: number | null;
}

interface CheckInSummaryProps {
  summary: CheckInAISummary;
  nutritionAdherence: number;
  trainingAdherence: number;
  currentWeight?: number;
  currentBodyFat?: number;
  previousWeek?: PreviousWeekData | null;
}

const ASSESSMENT_CONFIG = {
  ON_TRACK: { label: "On Track", variant: "default" as const, color: "text-green-600" },
  TOO_SLOW: { label: "Too Slow", variant: "secondary" as const, color: "text-yellow-600" },
  TOO_FAST: { label: "Too Fast", variant: "secondary" as const, color: "text-orange-600" },
  LOW_ADHERENCE: { label: "Low Adherence", variant: "destructive" as const, color: "text-red-600" },
};

export function CheckInSummary({
  summary,
  nutritionAdherence,
  trainingAdherence,
  currentWeight,
  currentBodyFat,
  previousWeek,
}: CheckInSummaryProps) {
  const { t } = useTranslations();
  const assessment = ASSESSMENT_CONFIG[summary.progressAssessment];

  return (
    <div className="space-y-4" data-testid="check-in-summary">
      {/* Progress Badge */}
      <div className="flex items-center gap-2">
        <Badge variant={assessment.variant}>{assessment.label}</Badge>
        <span className="text-sm text-muted-foreground">{summary.weekSummary}</span>
      </div>

      {/* Week-over-Week Comparison */}
      {previousWeek ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t.checkin.summary.weekOverWeek}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <ComparisonRow
                label={t.checkin.summary.weightChange}
                previous={previousWeek.weight}
                current={currentWeight ?? null}
                unit="kg"
                lowerIsBetter
              />
              <ComparisonRow
                label={t.checkin.summary.bodyFatChange}
                previous={previousWeek.bodyFat}
                current={currentBodyFat ?? null}
                unit="%"
                lowerIsBetter
              />
              <ComparisonRow
                label={t.checkin.summary.nutritionAdherence}
                previous={previousWeek.nutritionAdherence}
                current={nutritionAdherence}
                unit="%"
                lowerIsBetter={false}
              />
              <ComparisonRow
                label={t.checkin.summary.trainingAdherence}
                previous={previousWeek.trainingAdherence}
                current={trainingAdherence}
                unit="%"
                lowerIsBetter={false}
              />
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-4">
            <p className="text-center text-xs text-muted-foreground">
              {t.checkin.summary.noAdjustments}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Adherence Bars */}
      <Card>
        <CardContent className="space-y-3 pt-4">
          <div>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span>{t.checkin.summary.nutritionAdherence}</span>
              <span className="font-medium">{nutritionAdherence}%</span>
            </div>
            <Progress value={nutritionAdherence} />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span>{t.checkin.summary.trainingAdherence}</span>
              <span className="font-medium">{trainingAdherence}%</span>
            </div>
            <Progress value={trainingAdherence} />
          </div>
        </CardContent>
      </Card>

      {/* Adjustments */}
      {summary.adjustments.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t.checkin.summary.programAdjustments}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {summary.adjustments.map((adj, i) => (
              <AdjustmentRow key={i} adjustment={adj} />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Coaching Note */}
      <Card>
        <CardContent className="pt-4">
          <p className="text-sm leading-relaxed">{summary.coachingNote}</p>
        </CardContent>
      </Card>

      {/* Focus Next Week */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">{t.checkin.summary.nextWeekFocus}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{summary.focusNextWeek}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function ComparisonRow({
  label,
  previous,
  current,
  unit,
  lowerIsBetter,
}: {
  label: string;
  previous: number | null;
  current: number | null;
  unit: string;
  lowerIsBetter: boolean;
}) {
  if (previous == null || current == null) return null;

  const delta = Math.round((current - previous) * 10) / 10;
  const isFavorable = lowerIsBetter ? delta < 0 : delta > 0;
  const isNeutral = delta === 0;

  return (
    <div className="grid grid-cols-[1fr_4rem_1rem_4rem_4rem] items-center gap-1 text-sm">
      <span className="font-medium">{label}</span>
      <span className="text-right text-muted-foreground tabular-nums">
        {previous}{unit}
      </span>
      <ArrowRight className="mx-auto h-3 w-3 text-muted-foreground" />
      <span className="text-right font-medium tabular-nums">
        {current}{unit}
      </span>
      <span
        className={cn(
          "flex items-center justify-end gap-0.5 text-xs font-medium tabular-nums",
          isNeutral && "text-muted-foreground",
          !isNeutral && isFavorable && "text-green-600",
          !isNeutral && !isFavorable && "text-amber-600"
        )}
      >
        {isNeutral ? (
          <Minus className="h-3 w-3" />
        ) : delta > 0 ? (
          <TrendingUp className="h-3 w-3" />
        ) : (
          <TrendingDown className="h-3 w-3" />
        )}
        {delta > 0 ? "+" : ""}{delta}{unit}
      </span>
    </div>
  );
}

function AdjustmentRow({ adjustment }: { adjustment: CheckInAdjustment }) {
  const { t } = useTranslations();

  const FIELD_LABELS: Record<string, string> = {
    dailyCalories: t.common.calories,
    proteinGrams: t.common.protein,
    carbsGrams: t.common.carbs,
    fatGrams: t.common.fat,
  };

  const label = FIELD_LABELS[adjustment.field] ?? adjustment.field;
  const unit = adjustment.field === "dailyCalories" ? ` ${t.common.kcal}` : t.common.grams;

  return (
    <div className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2 text-sm">
      <span className="font-medium">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">
          {adjustment.previousValue}{unit}
        </span>
        <ArrowRight className="h-3 w-3 text-muted-foreground" />
        <span className="font-medium">
          {adjustment.newValue}{unit}
        </span>
      </div>
    </div>
  );
}
