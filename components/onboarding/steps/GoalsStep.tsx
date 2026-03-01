"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/useTranslations";
import type { OnboardingData } from "@/lib/types/onboarding";

interface GoalsStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function GoalsStep({ data, onUpdate, onNext, onBack }: GoalsStepProps) {
  const { t } = useTranslations();
  const isValid = data.targetBodyFat || data.targetWeight;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t.onboarding.goals.title}</h2>
        <p className="text-zinc-500">{t.onboarding.goals.description}</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="targetBodyFat">{t.onboarding.goals.targetBfLabel}</Label>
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
          <Label htmlFor="targetWeight">{t.onboarding.goals.targetWeightLabel}</Label>
          <Input
            id="targetWeight"
            type="number"
            step="0.1"
            placeholder="70"
            value={data.targetWeight ?? ""}
            onChange={(e) => onUpdate("targetWeight", e.target.value ? Number(e.target.value) : null)}
            data-testid="onboarding-target-weight"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">
          {t.common.back}
        </Button>
        <Button onClick={onNext} disabled={!isValid} className="flex-1" data-testid="onboarding-next">
          {t.common.next}
        </Button>
      </div>
    </div>
  );
}
