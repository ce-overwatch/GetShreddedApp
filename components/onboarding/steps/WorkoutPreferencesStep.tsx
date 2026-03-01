"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { WORKOUT_TYPES, EQUIPMENT_OPTIONS } from "@/lib/constants/onboarding";
import type { OnboardingData } from "@/lib/types/onboarding";

interface WorkoutPreferencesStepProps {
  data: OnboardingData;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function WorkoutPreferencesStep({ data, onToggle, onNext, onBack }: WorkoutPreferencesStepProps) {
  const isValid = data.preferredWorkoutTypes.length > 0 && data.availableEquipment.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Workout Preferences</h2>
        <p className="text-zinc-500">Tell us what kind of training you enjoy and what equipment you have access to.</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-base font-semibold">Preferred Workout Types</Label>
          <OptionCardGrid
            options={WORKOUT_TYPES}
            selected={data.preferredWorkoutTypes}
            onToggle={(value) => onToggle("preferredWorkoutTypes", value)}
            multiSelect={true}
            columns={1}
          />
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">Available Equipment</Label>
          <OptionCardGrid
            options={EQUIPMENT_OPTIONS}
            selected={data.availableEquipment}
            onToggle={(value) => onToggle("availableEquipment", value)}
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
