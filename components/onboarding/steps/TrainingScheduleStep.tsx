"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { DAYS_OF_WEEK } from "@/lib/constants/onboarding";
import type { OnboardingData } from "@/lib/types/onboarding";

interface TrainingScheduleStepProps {
  data: OnboardingData;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function TrainingScheduleStep({ data, onToggle, onNext, onBack }: TrainingScheduleStepProps) {
  const isValid = data.trainingDays.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Training Schedule</h2>
        <p className="text-zinc-500">Which days work best for your workouts?</p>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">Select your training days</Label>
        <OptionCardGrid
          options={DAYS_OF_WEEK}
          selected={data.trainingDays}
          onToggle={(value) => onToggle("trainingDays", value)}
          multiSelect={true}
          columns={2}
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
