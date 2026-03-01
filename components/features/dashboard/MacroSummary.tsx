"use client";

import { Card, CardContent } from "@/components/ui/card";
import { MacroGauge } from "./MacroGauge";
import type { MacroTotals } from "@/lib/types/program";

interface MacroSummaryProps {
  targets: MacroTotals;
  consumed: MacroTotals;
}

export function MacroSummary({ targets, consumed }: MacroSummaryProps) {
  return (
    <Card data-testid="macro-summary">
      <CardContent className="flex items-center justify-around py-5">
        <MacroGauge
          label="Calories"
          consumed={consumed.calories}
          target={targets.calories}
          unit="kcal"
          color="hsl(var(--primary))"
          size="lg"
        />
        <div className="flex gap-5">
          <MacroGauge
            label="Protein"
            consumed={consumed.protein}
            target={targets.protein}
            color="#ef4444"
          />
          <MacroGauge
            label="Carbs"
            consumed={consumed.carbs}
            target={targets.carbs}
            color="#f59e0b"
          />
          <MacroGauge
            label="Fat"
            consumed={consumed.fat}
            target={targets.fat}
            color="#3b82f6"
          />
        </div>
      </CardContent>
    </Card>
  );
}
