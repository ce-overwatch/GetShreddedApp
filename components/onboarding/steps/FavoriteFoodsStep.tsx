"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { FAVORITE_FOODS } from "@/lib/constants/onboarding";
import type { OnboardingData } from "@/lib/types/onboarding";

interface FavoriteFoodsStepProps {
  data: OnboardingData;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function FavoriteFoodsStep({ data, onToggle, onNext, onBack }: FavoriteFoodsStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Favorite Foods</h2>
        <p className="text-zinc-500">Select foods you enjoy. We&apos;ll build your nutrition plan around these.</p>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">Pick as many as you like</Label>
        <OptionCardGrid
          options={FAVORITE_FOODS}
          selected={data.favoriteFoods}
          onToggle={(value) => onToggle("favoriteFoods", value)}
          multiSelect={true}
          allowCustom={true}
          customPlaceholder="Add a food you love..."
          columns={3}
        />
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button onClick={onNext} className="flex-1" data-testid="onboarding-next">
          Continue
        </Button>
      </div>
    </div>
  );
}
