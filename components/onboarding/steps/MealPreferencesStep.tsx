"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { MEAL_TIMING_OPTIONS } from "@/lib/constants/onboarding";
import type { OnboardingData } from "@/lib/types/onboarding";

interface MealPreferencesStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function MealPreferencesStep({ data, onUpdate, onToggle, onNext, onBack }: MealPreferencesStepProps) {
  const isValid = data.preferredMealCount && data.mealTiming.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Meal Preferences</h2>
        <p className="text-zinc-500">How do you like to structure your eating?</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-base font-semibold">How many meals per day?</Label>
          <div className="flex gap-2">
            {[2, 3, 4, 5, 6].map((count) => (
              <Button
                key={count}
                type="button"
                variant={data.preferredMealCount === count ? "default" : "outline"}
                className="flex-1"
                onClick={() => onUpdate("preferredMealCount", count)}
              >
                {count}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">When do you prefer to eat?</Label>
          <OptionCardGrid
            options={MEAL_TIMING_OPTIONS}
            selected={data.mealTiming}
            onToggle={(value) => onToggle("mealTiming", value)}
            multiSelect={true}
            columns={2}
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button onClick={onNext} disabled={!isValid} className="flex-1" data-testid="onboarding-next">
          Continue
        </Button>
      </div>
    </div>
  );
}
