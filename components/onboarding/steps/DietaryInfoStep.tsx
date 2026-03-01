"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { COMMON_ALLERGIES, DIETARY_RESTRICTIONS } from "@/lib/constants/onboarding";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { translateSimpleOptions } from "@/lib/i18n/helpers";
import type { OnboardingData } from "@/lib/types/onboarding";

interface DietaryInfoStepProps {
  data: OnboardingData;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function DietaryInfoStep({ data, onToggle, onNext, onBack }: DietaryInfoStepProps) {
  const { t } = useTranslations();

  const translatedAllergies = translateSimpleOptions(COMMON_ALLERGIES, t.onboarding.constants.allergies);
  const translatedRestrictions = translateSimpleOptions(DIETARY_RESTRICTIONS, t.onboarding.constants.dietaryRestrictions);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t.onboarding.dietary.title}</h2>
        <p className="text-zinc-500">{t.onboarding.dietary.description}</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-base font-semibold">{t.onboarding.dietary.allergiesLabel}</Label>
          <OptionCardGrid
            options={translatedAllergies}
            selected={data.allergies}
            onToggle={(value) => onToggle("allergies", value)}
            multiSelect={true}
            allowCustom={true}
            customPlaceholder={t.onboarding.customAnswer.placeholder}
          />
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">{t.onboarding.dietary.restrictionsLabel}</Label>
          <OptionCardGrid
            options={translatedRestrictions}
            selected={data.dietaryRestrictions}
            onToggle={(value) => onToggle("dietaryRestrictions", value)}
            multiSelect={true}
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">
          {t.common.back}
        </Button>
        <Button onClick={onNext} className="flex-1" data-testid="onboarding-next">
          {t.common.next}
        </Button>
      </div>
    </div>
  );
}
