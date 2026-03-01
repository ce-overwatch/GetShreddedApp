"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { FAVORITE_FOODS } from "@/lib/constants/onboarding";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { translateSimpleOptions } from "@/lib/i18n/helpers";
import type { OnboardingData } from "@/lib/types/onboarding";

interface FavoriteFoodsStepProps {
  data: OnboardingData;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function FavoriteFoodsStep({ data, onToggle, onNext, onBack }: FavoriteFoodsStepProps) {
  const { t } = useTranslations();

  const translatedFoods = translateSimpleOptions(FAVORITE_FOODS, t.onboarding.constants.favoriteFoods);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t.onboarding.favoriteFoods.title}</h2>
        <p className="text-zinc-500">{t.onboarding.favoriteFoods.description}</p>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">{t.onboarding.favoriteFoods.description}</Label>
        <OptionCardGrid
          options={translatedFoods}
          selected={data.favoriteFoods}
          onToggle={(value) => onToggle("favoriteFoods", value)}
          multiSelect={true}
          allowCustom={true}
          customPlaceholder={t.onboarding.favoriteFoods.addCustom}
          columns={3}
        />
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
