"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MealHistoryItem } from "@/lib/types/meal";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { PostLogFeedback } from "./PostLogFeedback";

interface DailySummary {
  calorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

interface QuickAddSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickAddSheet({ open, onOpenChange }: QuickAddSheetProps) {
  const { t } = useTranslations();
  const queryClient = useQueryClient();
  const [logResult, setLogResult] = useState<{ calories: number; protein: number; dailySummary: DailySummary } | null>(null);

  const { data: items, isLoading } = useQuery<MealHistoryItem[]>({
    queryKey: ["meals", "history"],
    queryFn: async () => {
      const res = await fetch("/api/meals/history");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    enabled: open,
  });

  const logMutation = useMutation({
    mutationFn: async (item: MealHistoryItem) => {
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: item.name,
          mealType: item.mealType,
          calories: item.avgCalories,
          protein: item.avgProtein,
          carbs: item.avgCarbs,
          fat: item.avgFat,
          logMethod: "QUICK_ADD",
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data as { mealLog: { calories: number; protein: number | null }; dailySummary?: DailySummary };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "today"] });
      toast.success(t.meals.feedback.title);
      if (data.dailySummary) {
        setLogResult({
          calories: data.mealLog.calories,
          protein: data.mealLog.protein ?? 0,
          dailySummary: data.dailySummary,
        });
      } else {
        onOpenChange(false);
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || t.common.somethingWentWrong);
    },
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t.meals.quickAdd.title}</SheetTitle>
          <SheetDescription>
            {t.meals.quickAdd.recentMeals}
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-2 px-4 pb-6">
          {!logResult && isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          )}

          {!logResult && !isLoading && (!items || items.length === 0) && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {t.meals.quickAdd.noHistory}
            </p>
          )}

          {logResult && (
            <div className="space-y-2">
              <PostLogFeedback
                calories={logResult.calories}
                protein={logResult.protein}
                dailyCalorieTarget={logResult.dailySummary.calorieTarget}
                dailyProteinTarget={logResult.dailySummary.proteinTarget}
                totalCaloriesToday={logResult.dailySummary.totalCalories}
                totalProteinToday={logResult.dailySummary.totalProtein}
                showSuggestion
                targets={{
                  calories: logResult.dailySummary.calorieTarget,
                  protein: logResult.dailySummary.proteinTarget,
                  carbs: logResult.dailySummary.carbsTarget,
                  fat: logResult.dailySummary.fatTarget,
                }}
                consumed={{
                  calories: logResult.dailySummary.totalCalories,
                  protein: logResult.dailySummary.totalProtein,
                  carbs: logResult.dailySummary.totalCarbs,
                  fat: logResult.dailySummary.totalFat,
                }}
              />
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setLogResult(null);
                  onOpenChange(false);
                }}
              >
                {t.common.done}
              </Button>
            </div>
          )}

          {!logResult && items?.map((item) => (
            <button
              key={`${item.name}-${item.mealType}`}
              type="button"
              className="flex w-full items-center justify-between rounded-lg border p-3 text-left transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:hover:bg-zinc-800/50"
              onClick={() => logMutation.mutate(item)}
              disabled={logMutation.isPending}
              data-testid="quick-add-item"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  {item.avgCalories} {t.common.kcal} &middot; P {item.avgProtein}{t.common.grams} &middot; C{" "}
                  {item.avgCarbs}{t.common.grams} &middot; F {item.avgFat}{t.common.grams}
                </p>
              </div>
              <div className="ml-3 flex shrink-0 items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {item.count}x
                </span>
                <Badge variant="secondary" className="text-[10px]">
                  {item.mealType}
                </Badge>
              </div>
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
