"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import {
  ACTIVITY_LEVELS,
  EXPERIENCE_LEVELS,
  EXERCISE_TYPES,
} from "@/lib/constants/onboarding";
import type { OnboardingData } from "@/lib/types/onboarding";

interface ActivityStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function ActivityStep({ data, onUpdate, onToggle, onNext, onBack }: ActivityStepProps) {
  const isValid =
    data.activityLevel &&
    data.experienceLevel &&
    data.exerciseFrequency !== null &&
    data.exerciseTypes.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Activity & Exercise</h2>
        <p className="text-zinc-500">Tell us about your current activity level and exercise habits.</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-base font-semibold">Daily Activity Level</Label>
          <OptionCardGrid
            options={ACTIVITY_LEVELS}
            selected={data.activityLevel ? [data.activityLevel] : []}
            onToggle={(value) => onUpdate("activityLevel", value)}
            multiSelect={false}
            columns={1}
          />
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">Training Experience</Label>
          <OptionCardGrid
            options={EXPERIENCE_LEVELS}
            selected={data.experienceLevel ? [data.experienceLevel] : []}
            onToggle={(value) => onUpdate("experienceLevel", value)}
            multiSelect={false}
            columns={1}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="exerciseFrequency">How many days per week do you exercise?</Label>
          <Input
            id="exerciseFrequency"
            type="number"
            min="0"
            max="7"
            placeholder="4"
            value={data.exerciseFrequency ?? ""}
            onChange={(e) => onUpdate("exerciseFrequency", e.target.value ? Number(e.target.value) : null)}
            data-testid="onboarding-exercise-frequency"
          />
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">What types of exercise do you do?</Label>
          <OptionCardGrid
            options={EXERCISE_TYPES}
            selected={data.exerciseTypes}
            onToggle={(value) => onToggle("exerciseTypes", value)}
            multiSelect={true}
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
