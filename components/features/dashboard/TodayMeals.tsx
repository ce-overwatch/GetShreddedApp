"use client";

import { useState } from "react";
import { Plus, MessageCircle, History, ScanBarcode, Search, UtensilsCrossed, Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { MealLogSheet } from "@/components/features/meal-logger/MealLogSheet";
import { ConsultationSheet } from "@/components/features/consultation/ConsultationSheet";
import { QuickAddSheet } from "@/components/features/meal-logger/QuickAddSheet";
import { BarcodeSheet } from "@/components/features/meal-logger/BarcodeSheet";
import { FoodSearchSheet } from "@/components/features/meal-logger/FoodSearchSheet";
import type { PlannedMeal, LoggedMeal } from "@/lib/types/program";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface TodayMealsProps {
  plannedMeals: PlannedMeal[];
  loggedMeals: LoggedMeal[];
}

export function TodayMeals({ plannedMeals, loggedMeals }: TodayMealsProps) {
  const { t } = useTranslations();
  const queryClient = useQueryClient();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [foodSearchOpen, setFoodSearchOpen] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: async (mealId: string) => {
      const res = await fetch("/api/meals", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: mealId }),
      });
      if (!res.ok) throw new Error("Failed to delete meal");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "today"] });
    },
  });

  return (
    <>
      <Card data-testid="today-meals">
        <CardHeader className="space-y-2 pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{t.dashboard.meals.title}</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSheetOpen(true)}
              data-testid="log-meal-button"
            >
              <Plus className="mr-1 h-4 w-4" />
              {t.dashboard.logMeal}
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setBarcodeOpen(true)}
              data-testid="scan-barcode-button"
              aria-label="Scan barcode"
            >
              <ScanBarcode className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setFoodSearchOpen(true)}
              data-testid="food-search-button"
              aria-label="Search foods"
            >
              <Search className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConsultOpen(true)}
              data-testid="meal-ask-ai-button"
            >
              <MessageCircle className="mr-1 h-4 w-4" />
              {t.consultation.title}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setQuickAddOpen(true)}
              data-testid="quick-add-button"
            >
              <History className="mr-1 h-4 w-4" />
              {t.meals.quickAdd.title}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {loggedMeals.length === 0 && plannedMeals.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <UtensilsCrossed className="h-10 w-10 text-muted-foreground/40" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t.dashboard.meals.noMeals}</p>
                <p className="text-xs text-muted-foreground">{t.dashboard.meals.addMeal}</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSheetOpen(true)}
              >
                <Plus className="mr-1.5 h-4 w-4" />
                {t.dashboard.logMeal}
              </Button>
            </div>
          )}

          {loggedMeals.map((meal) => (
            <div
              key={meal.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{meal.name}</p>
                <p className="text-xs text-muted-foreground">
                  {meal.calories} {t.common.kcal} &middot; P {Math.round(meal.protein)}{t.common.grams} &middot; C{" "}
                  {Math.round(meal.carbs)}{t.common.grams} &middot; F {Math.round(meal.fat)}{t.common.grams}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge variant="secondary" className="text-[10px]">
                  {meal.mealType}
                </Badge>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      data-testid={`delete-meal-${meal.id}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t.dashboard.meals.deleteTitle}</AlertDialogTitle>
                      <AlertDialogDescription>
                        {t.dashboard.meals.deleteDescription.replace("{name}", meal.name)}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => deleteMutation.mutate(meal.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {t.common.delete}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}

          {plannedMeals.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase">
                {loggedMeals.length > 0 ? "Still Planned" : "Planned"}
              </p>
              {plannedMeals.map((meal, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg border border-dashed p-3 opacity-60"
                >
                  <div>
                    <p className="text-sm">{meal.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {meal.calories} {t.common.kcal} &middot; P {meal.protein}{t.common.grams}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {meal.mealType}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <MealLogSheet open={sheetOpen} onOpenChange={setSheetOpen} />
      <ConsultationSheet
        open={consultOpen}
        onOpenChange={setConsultOpen}
        type="meal"
      />
      <QuickAddSheet open={quickAddOpen} onOpenChange={setQuickAddOpen} />
      <BarcodeSheet open={barcodeOpen} onOpenChange={setBarcodeOpen} />
      <FoodSearchSheet open={foodSearchOpen} onOpenChange={setFoodSearchOpen} />
    </>
  );
}
