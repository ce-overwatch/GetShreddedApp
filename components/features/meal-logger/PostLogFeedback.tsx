"use client";

import { useMutation } from "@tanstack/react-query";
import { Lightbulb, Loader2 } from "lucide-react";
import { useEffect } from "react";
import type { MacroTotals } from "@/lib/types/program";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface PostLogFeedbackProps {
  calories: number;
  protein: number;
  dailyCalorieTarget: number;
  dailyProteinTarget: number;
  totalCaloriesToday: number;
  totalProteinToday: number;
  showSuggestion?: boolean;
  targets?: MacroTotals;
  consumed?: MacroTotals;
}

interface MealSuggestion {
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function PostLogFeedback({
  dailyCalorieTarget,
  dailyProteinTarget,
  totalCaloriesToday,
  totalProteinToday,
  showSuggestion,
  targets,
  consumed,
}: PostLogFeedbackProps) {
  const { t } = useTranslations();
  if (dailyCalorieTarget === 0) return null;

  const caloriesRemaining = dailyCalorieTarget - totalCaloriesToday;
  const proteinRemaining = dailyProteinTarget - totalProteinToday;
  const isOver = caloriesRemaining < 0;

  return (
    <div className="space-y-3">
      <div
        className={`rounded-lg p-3 text-sm ${
          isOver
            ? "bg-amber-50 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300"
            : "bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300"
        }`}
        data-testid="post-log-feedback"
      >
        {isOver ? (
          <p>
            <span className="font-semibold">{Math.abs(caloriesRemaining)} {t.common.kcal}</span> {t.meals.feedback.overTarget}
          </p>
        ) : (
          <p>
            <span className="font-semibold">{caloriesRemaining} {t.common.kcal}</span> {t.meals.feedback.remaining}
            {dailyProteinTarget > 0 && (
              <>
                {" "}&middot;{" "}
                <span className="font-semibold">{Math.max(0, proteinRemaining)}{t.common.grams} {t.common.protein.toLowerCase()}</span>
              </>
            )}
          </p>
        )}
      </div>

      {showSuggestion && !isOver && caloriesRemaining > 200 && targets && consumed && (
        <MealSuggestionBlock targets={targets} consumed={consumed} />
      )}
    </div>
  );
}

function MealSuggestionBlock({
  targets,
  consumed,
}: {
  targets: MacroTotals;
  consumed: MacroTotals;
}) {
  const { t } = useTranslations();
  const mutation = useMutation({
    mutationFn: async (): Promise<MealSuggestion | null> => {
      const res = await fetch("/api/meals/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targets, consumed }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
  });

  useEffect(() => {
    mutation.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (mutation.isPending) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-muted/60 p-3">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        <p className="text-xs text-muted-foreground">{t.meals.feedback.suggestion}</p>
      </div>
    );
  }

  if (!mutation.data) return null;

  const suggestion = mutation.data;

  return (
    <div
      className="rounded-lg border border-primary/20 bg-primary/5 p-3"
      data-testid="meal-suggestion"
    >
      <div className="flex items-start gap-2">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-medium">
            Next up, try: {suggestion.name}
          </p>
          <p className="text-xs text-muted-foreground">
            ~{suggestion.calories} {t.common.kcal}, {suggestion.protein}{t.common.grams} {t.common.protein.toLowerCase()}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {suggestion.description}
          </p>
        </div>
      </div>
    </div>
  );
}
