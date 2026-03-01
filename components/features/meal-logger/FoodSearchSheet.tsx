"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Loader2, Minus, Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FoodSearchResult } from "@/lib/types/meal";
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

interface FoodSearchSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

export function FoodSearchSheet({ open, onOpenChange }: FoodSearchSheetProps) {
  const { t } = useTranslations();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<FoodSearchResult | null>(
    null
  );
  const [mealType, setMealType] = useState<MealType>("LUNCH");
  const [servings, setServings] = useState(1);
  const [logResult, setLogResult] = useState<{ calories: number; protein: number; dailySummary: DailySummary } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Auto-focus input when sheet opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const { data: results, isLoading } = useQuery<FoodSearchResult[]>({
    queryKey: ["food-search", debouncedQuery],
    queryFn: async () => {
      const res = await fetch(
        `/api/meals/search?q=${encodeURIComponent(debouncedQuery)}`
      );
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    enabled: debouncedQuery.length >= 2,
  });

  const logMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFood) throw new Error("No food selected");

      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: selectedFood.brand
            ? `${selectedFood.name} (${selectedFood.brand})`
            : selectedFood.name,
          mealType,
          calories: Math.round(selectedFood.calories * servings),
          protein: Math.round(selectedFood.protein * servings),
          carbs: Math.round(selectedFood.carbs * servings),
          fat: Math.round(selectedFood.fat * servings),
          fiber: selectedFood.fiber
            ? Math.round(selectedFood.fiber * servings)
            : undefined,
          logMethod: "DATABASE_SEARCH",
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
        handleClose();
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || t.common.somethingWentWrong);
    },
  });

  const handleClose = () => {
    setQuery("");
    setDebouncedQuery("");
    setSelectedFood(null);
    setServings(1);
    setLogResult(null);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t.meals.foodSearch.title}</SheetTitle>
          <SheetDescription>
            {t.meals.foodSearch.placeholder}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-3 px-4 pb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={inputRef}
              placeholder={t.meals.foodSearch.placeholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedFood(null);
              }}
              className="pl-10"
              aria-label={t.meals.foodSearch.title}
              data-testid="food-search-input"
            />
          </div>

          {/* Selected food detail */}
          {selectedFood && (
            <div className="space-y-3 rounded-lg border-2 border-primary/20 p-4">
              <div>
                <p className="font-medium">{selectedFood.name}</p>
                {selectedFood.brand && (
                  <p className="text-sm text-muted-foreground">
                    {selectedFood.brand}
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {t.meals.foodSearch.perServing} ({selectedFood.servingSize})
                </p>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-lg bg-zinc-100 p-2 dark:bg-zinc-800">
                  <p className="text-lg font-bold tabular-nums">
                    {Math.round(selectedFood.calories * servings)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{t.common.kcal}</p>
                </div>
                <div className="rounded-lg bg-blue-50 p-2 dark:bg-blue-900/20">
                  <p className="text-lg font-bold tabular-nums">
                    {Math.round(selectedFood.protein * servings)}{t.common.grams}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{t.common.protein}</p>
                </div>
                <div className="rounded-lg bg-amber-50 p-2 dark:bg-amber-900/20">
                  <p className="text-lg font-bold tabular-nums">
                    {Math.round(selectedFood.carbs * servings)}{t.common.grams}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{t.common.carbs}</p>
                </div>
                <div className="rounded-lg bg-red-50 p-2 dark:bg-red-900/20">
                  <p className="text-lg font-bold tabular-nums">
                    {Math.round(selectedFood.fat * servings)}{t.common.grams}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{t.common.fat}</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm font-medium">{t.meals.foodSearch.perServing}</span>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setServings(Math.max(0.5, servings - 0.5))}
                    disabled={servings <= 0.5}
                    aria-label="Decrease servings"
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center text-sm font-medium tabular-nums">
                    {servings}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setServings(servings + 0.5)}
                    aria-label="Increase servings"
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="search-meal-type"
                  className="mb-1.5 block text-sm font-medium"
                >
                  {t.meals.logForm.mealType}
                </label>
                <Select
                  value={mealType}
                  onValueChange={(v) => setMealType(v as MealType)}
                >
                  <SelectTrigger id="search-meal-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BREAKFAST">{t.meals.logForm.breakfast}</SelectItem>
                    <SelectItem value="LUNCH">{t.meals.logForm.lunch}</SelectItem>
                    <SelectItem value="DINNER">{t.meals.logForm.dinner}</SelectItem>
                    <SelectItem value="SNACK">{t.meals.logForm.snack}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {logResult ? (
                <>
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
                  <Button variant="outline" className="w-full" onClick={handleClose}>
                    {t.common.done}
                  </Button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setSelectedFood(null);
                      setServings(1);
                    }}
                  >
                    {t.common.back}
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => logMutation.mutate()}
                    disabled={logMutation.isPending}
                    data-testid="food-search-log-button"
                  >
                    {logMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {t.meals.logForm.submit}
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Search results list */}
          {!selectedFood && (
            <>
              {isLoading && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              )}

              {!isLoading &&
                debouncedQuery.length >= 2 &&
                (!results || results.length === 0) && (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    {t.meals.foodSearch.noResults}
                  </p>
                )}

              {!isLoading && debouncedQuery.length < 2 && query.length > 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  {t.meals.foodSearch.placeholder}
                </p>
              )}

              {results?.map((food) => (
                <button
                  key={food.fdcId}
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border p-3 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  onClick={() => {
                    setSelectedFood(food);
                    setServings(1);
                  }}
                  data-testid="food-search-result"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{food.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {food.calories} {t.common.kcal} &middot; P {food.protein}{t.common.grams} &middot; C{" "}
                      {food.carbs}{t.common.grams} &middot; F {food.fat}{t.common.grams}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {t.meals.foodSearch.perServing} ({food.servingSize})
                    </p>
                  </div>
                  {food.brand && (
                    <Badge
                      variant="secondary"
                      className="ml-2 shrink-0 text-[10px]"
                    >
                      {food.brand}
                    </Badge>
                  )}
                </button>
              ))}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
