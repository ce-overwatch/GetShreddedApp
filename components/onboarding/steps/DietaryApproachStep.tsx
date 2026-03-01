"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { DIETARY_APPROACHES } from "@/lib/constants/onboarding";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { translateOptions } from "@/lib/i18n/helpers";
import type { OnboardingData } from "@/lib/types/onboarding";

interface DietaryApproachStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function DietaryApproachStep({ data, onUpdate, onNext, onBack }: DietaryApproachStepProps) {
  const { t } = useTranslations();
  const isValid = data.dietaryApproach !== null;

  const translatedApproaches = translateOptions(DIETARY_APPROACHES, t.onboarding.constants.dietaryApproaches);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t.onboarding.dietaryApproach.title}</h2>
        <p className="text-zinc-500">{t.onboarding.dietaryApproach.description}</p>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">{t.onboarding.dietaryApproach.description}</Label>
        <OptionCardGrid
          options={translatedApproaches}
          selected={data.dietaryApproach ? [data.dietaryApproach] : []}
          onToggle={(value) => onUpdate("dietaryApproach", value)}
          multiSelect={false}
          columns={1}
        />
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
