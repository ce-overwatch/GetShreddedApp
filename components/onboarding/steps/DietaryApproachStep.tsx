"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { DIETARY_APPROACHES } from "@/lib/constants/onboarding";
import type { OnboardingData } from "@/lib/types/onboarding";

interface DietaryApproachStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function DietaryApproachStep({ data, onUpdate, onNext, onBack }: DietaryApproachStepProps) {
  const isValid = data.dietaryApproach !== null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Dietary Approach</h2>
        <p className="text-zinc-500">How would you like to manage your nutrition?</p>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">Choose your approach</Label>
        <OptionCardGrid
          options={DIETARY_APPROACHES}
          selected={data.dietaryApproach ? [data.dietaryApproach] : []}
          onToggle={(value) => onUpdate("dietaryApproach", value)}
          multiSelect={false}
          columns={1}
        />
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
