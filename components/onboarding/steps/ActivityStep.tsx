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
import { useTranslations } from "@/lib/i18n/useTranslations";
import { translateOptions } from "@/lib/i18n/helpers";
import type { OnboardingData } from "@/lib/types/onboarding";

interface ActivityStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function ActivityStep({ data, onUpdate, onToggle, onNext, onBack }: ActivityStepProps) {
  const { t } = useTranslations();
  const isValid =
    data.activityLevel &&
    data.experienceLevel &&
    data.exerciseFrequency !== null &&
    data.exerciseTypes.length > 0;

  const translatedActivityLevels = translateOptions(ACTIVITY_LEVELS, t.onboarding.constants.activityLevels);
  const translatedExperienceLevels = translateOptions(EXPERIENCE_LEVELS, t.onboarding.constants.experienceLevels);
  const translatedExerciseTypes = translateOptions(EXERCISE_TYPES, t.onboarding.constants.exerciseTypes);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t.onboarding.activity.title}</h2>
        <p className="text-zinc-500">{t.onboarding.activity.exerciseTypesDescription}</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-base font-semibold">{t.onboarding.activity.activityLevelLabel}</Label>
          <OptionCardGrid
            options={translatedActivityLevels}
            selected={data.activityLevel ? [data.activityLevel] : []}
            onToggle={(value) => onUpdate("activityLevel", value)}
            multiSelect={false}
            columns={1}
          />
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">{t.onboarding.activity.experienceLevelLabel}</Label>
          <OptionCardGrid
            options={translatedExperienceLevels}
            selected={data.experienceLevel ? [data.experienceLevel] : []}
            onToggle={(value) => onUpdate("experienceLevel", value)}
            multiSelect={false}
            columns={1}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="exerciseFrequency">{t.onboarding.activity.exerciseTypesLabel}</Label>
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
          <Label className="text-base font-semibold">{t.onboarding.activity.exerciseTypesLabel}</Label>
          <OptionCardGrid
            options={translatedExerciseTypes}
            selected={data.exerciseTypes}
            onToggle={(value) => onToggle("exerciseTypes", value)}
            multiSelect={true}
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
