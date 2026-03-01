"use client";

import { useState, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { EATING_DIARY_DAYS, MEAL_SLOTS } from "@/lib/constants/onboarding";
import type { OnboardingData, EatingDiary, DayMeals } from "@/lib/types/onboarding";

interface EatingDiaryStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onNext: () => void;
  onBack: () => void;
}

const emptyDay: DayMeals = { breakfast: "", lunch: "", dinner: "", snacks: "" };

function hasDayContent(day: DayMeals | undefined): boolean {
  if (!day) return false;
  return Object.values(day).some((v) => v.trim() !== "");
}

export function EatingDiaryStep({ data, onUpdate, onNext, onBack }: EatingDiaryStepProps) {
  const [activeTab, setActiveTab] = useState(EATING_DIARY_DAYS[0].value);

  const diary: EatingDiary = useMemo(() => data.eatingDiary ?? {}, [data.eatingDiary]);

  const updateMeal = useCallback(
    (day: string, meal: keyof DayMeals, value: string) => {
      const current = diary[day] ?? { ...emptyDay };
      const updated: EatingDiary = {
        ...diary,
        [day]: { ...current, [meal]: value },
      };
      onUpdate("eatingDiary", updated);
    },
    [diary, onUpdate]
  );

  const filledCount = EATING_DIARY_DAYS.filter((d) => hasDayContent(diary[d.value])).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Eating Diary</h2>
        <p className="text-zinc-500">
          Describe what you typically eat each day. This helps the AI estimate your current intake
          and design a more gradual transition to your new program.
        </p>
        <p className="mt-1 text-sm text-zinc-400">
          This step is optional — skip it if you prefer.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full">
          {EATING_DIARY_DAYS.map((day) => (
            <TabsTrigger
              key={day.value}
              value={day.value}
              className="relative"
              data-testid={`diary-tab-${day.value}`}
            >
              {day.short}
              {hasDayContent(diary[day.value]) && (
                <span className="bg-emerald-500 absolute -top-0.5 -right-0.5 size-2 rounded-full" />
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {EATING_DIARY_DAYS.map((day) => (
          <TabsContent key={day.value} value={day.value} className="space-y-4 pt-2">
            <p className="text-sm font-medium text-zinc-400">{day.label}</p>
            {MEAL_SLOTS.map((meal) => (
              <div key={meal.value} className="space-y-1.5">
                <Label htmlFor={`${day.value}-${meal.value}`} className="text-sm font-medium">
                  {meal.label}
                </Label>
                <Textarea
                  id={`${day.value}-${meal.value}`}
                  rows={2}
                  placeholder={meal.placeholder}
                  value={diary[day.value]?.[meal.value as keyof DayMeals] ?? ""}
                  onChange={(e) => updateMeal(day.value, meal.value as keyof DayMeals, e.target.value)}
                  data-testid={`diary-${day.value}-${meal.value}`}
                />
              </div>
            ))}
          </TabsContent>
        ))}
      </Tabs>

      {filledCount > 0 && (
        <p className="text-sm text-zinc-400">
          {filledCount} of 7 days filled
        </p>
      )}

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button variant="ghost" onClick={onNext} className="flex-1" data-testid="onboarding-skip">
          Skip
        </Button>
        <Button onClick={onNext} className="flex-1" data-testid="onboarding-next">
          Continue
        </Button>
      </div>
    </div>
  );
}
