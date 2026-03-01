"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { OnboardingData } from "@/lib/types/onboarding";

interface GoalsStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function GoalsStep({ data, onUpdate, onNext, onBack }: GoalsStepProps) {
  const isValid = data.targetBodyFat || data.targetWeight;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">What are your goals?</h2>
        <p className="text-zinc-500">Set at least one target. We&apos;ll build your program around these.</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="targetBodyFat">Target Body Fat %</Label>
          <Input
            id="targetBodyFat"
            type="number"
            step="0.1"
            placeholder="12"
            value={data.targetBodyFat ?? ""}
            onChange={(e) => onUpdate("targetBodyFat", e.target.value ? Number(e.target.value) : null)}
            data-testid="onboarding-target-bodyfat"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="targetWeight">Target Weight (kg)</Label>
          <Input
            id="targetWeight"
            type="number"
            step="0.1"
            placeholder="70"
            value={data.targetWeight ?? ""}
            onChange={(e) => onUpdate("targetWeight", e.target.value ? Number(e.target.value) : null)}
            data-testid="onboarding-target-weight"
          />
          <p className="text-xs text-zinc-400">
            Optional — body fat % is a better goal for body recomposition.
          </p>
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
