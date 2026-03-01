"use client";

import { Card, CardContent } from "@/components/ui/card";
import { MacroGauge } from "./MacroGauge";
import type { MacroTotals } from "@/lib/types/program";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface MacroSummaryProps {
  targets: MacroTotals;
  consumed: MacroTotals;
}

export function MacroSummary({ targets, consumed }: MacroSummaryProps) {
  const { t } = useTranslations();

  return (
    <Card data-testid="macro-summary">
      <CardContent className="flex items-center justify-around py-5">
        <MacroGauge
          label={t.common.calories}
          consumed={consumed.calories}
          target={targets.calories}
          unit={t.common.kcal}
          color="hsl(var(--primary))"
          size="lg"
        />
        <div className="flex gap-5">
          <MacroGauge
            label={t.common.protein}
            consumed={consumed.protein}
            target={targets.protein}
            color="#ef4444"
          />
          <MacroGauge
            label={t.common.carbs}
            consumed={consumed.carbs}
            target={targets.carbs}
            color="#f59e0b"
          />
          <MacroGauge
            label={t.common.fat}
            consumed={consumed.fat}
            target={targets.fat}
            color="#3b82f6"
          />
        </div>
      </CardContent>
    </Card>
  );
}
