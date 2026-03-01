"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { createMealLogSchema, type CreateMealLogInput } from "@/lib/types/meal";
import { PostLogFeedback } from "./PostLogFeedback";
import { useTranslations } from "@/lib/i18n/useTranslations";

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

interface MealLogFormProps {
  onSuccess?: () => void;
}

export function MealLogForm({ onSuccess }: MealLogFormProps) {
  const { t } = useTranslations();
  const queryClient = useQueryClient();
  const [logResult, setLogResult] = useState<{ calories: number; protein: number; dailySummary: DailySummary } | null>(null);

  const form = useForm<CreateMealLogInput>({
    resolver: standardSchemaResolver(createMealLogSchema),
    defaultValues: {
      name: "",
      mealType: "LUNCH",
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      logMethod: "MANUAL",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: CreateMealLogInput) => {
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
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
        form.reset();
        onSuccess?.();
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : t.common.somethingWentWrong);
    },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
        className="space-y-4"
        data-testid="meal-log-form"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t.meals.logForm.itemName}</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Grilled chicken salad" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="mealType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t.meals.logForm.mealType}</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="BREAKFAST">{t.meals.logForm.breakfast}</SelectItem>
                  <SelectItem value="LUNCH">{t.meals.logForm.lunch}</SelectItem>
                  <SelectItem value="DINNER">{t.meals.logForm.dinner}</SelectItem>
                  <SelectItem value="SNACK">{t.meals.logForm.snack}</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="calories"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t.meals.logForm.calories}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    inputMode="numeric"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="protein"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t.meals.logForm.protein}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    inputMode="decimal"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="carbs"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t.meals.logForm.carbs}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    inputMode="decimal"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="fat"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t.meals.logForm.fat}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    inputMode="decimal"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
            <Button
              type="button"
              variant="outline"
              className="mt-2 w-full"
              onClick={() => {
                setLogResult(null);
                form.reset();
                onSuccess?.();
              }}
            >
              {t.common.done}
            </Button>
          </>
        ) : (
          <Button
            type="submit"
            className="w-full"
            disabled={mutation.isPending}
            data-testid="submit-meal"
          >
            {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t.meals.logForm.submit}
          </Button>
        )}
      </form>
    </Form>
  );
}
