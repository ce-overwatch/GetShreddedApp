"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { WORKOUT_TYPES, EQUIPMENT_OPTIONS } from "@/lib/constants/onboarding";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { translateOptions } from "@/lib/i18n/helpers";
import type { OnboardingData } from "@/lib/types/onboarding";

interface WorkoutPreferencesStepProps {
  data: OnboardingData;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function WorkoutPreferencesStep({ data, onToggle, onNext, onBack }: WorkoutPreferencesStepProps) {
  const { t } = useTranslations();
  const isValid = data.preferredWorkoutTypes.length > 0 && data.availableEquipment.length > 0;

  const translatedWorkoutTypes = translateOptions(WORKOUT_TYPES, t.onboarding.constants.workoutTypes);
  const translatedEquipment = translateOptions(EQUIPMENT_OPTIONS, t.onboarding.constants.equipment);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t.onboarding.workoutPreferences.title}</h2>
        <p className="text-zinc-500">{t.onboarding.workoutPreferences.description}</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-base font-semibold">{t.onboarding.workoutPreferences.workoutTypeLabel}</Label>
          <OptionCardGrid
            options={translatedWorkoutTypes}
            selected={data.preferredWorkoutTypes}
            onToggle={(value) => onToggle("preferredWorkoutTypes", value)}
            multiSelect={true}
            columns={1}
          />
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">{t.onboarding.workoutPreferences.equipmentLabel}</Label>
          <OptionCardGrid
            options={translatedEquipment}
            selected={data.availableEquipment}
            onToggle={(value) => onToggle("availableEquipment", value)}
            multiSelect={true}
            columns={2}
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
