"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { COMMON_ALLERGIES, DIETARY_RESTRICTIONS } from "@/lib/constants/onboarding";
import type { OnboardingData } from "@/lib/types/onboarding";

interface DietaryInfoStepProps {
  data: OnboardingData;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function DietaryInfoStep({ data, onToggle, onNext, onBack }: DietaryInfoStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Dietary Info</h2>
        <p className="text-zinc-500">Let us know about any allergies or dietary restrictions. Skip if none apply.</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-base font-semibold">Food Allergies</Label>
          <OptionCardGrid
            options={COMMON_ALLERGIES}
            selected={data.allergies}
            onToggle={(value) => onToggle("allergies", value)}
            multiSelect={true}
            allowCustom={true}
            customPlaceholder="Add another allergy..."
          />
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">Dietary Restrictions</Label>
          <OptionCardGrid
            options={DIETARY_RESTRICTIONS}
            selected={data.dietaryRestrictions}
            onToggle={(value) => onToggle("dietaryRestrictions", value)}
            multiSelect={true}
          />
        </div>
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
