"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { DAYS_OF_WEEK } from "@/lib/constants/onboarding";
import { useTranslations } from "@/lib/i18n/useTranslations";
import type { OnboardingData } from "@/lib/types/onboarding";

interface TrainingScheduleStepProps {
  data: OnboardingData;
  onToggle: (field: keyof OnboardingData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function TrainingScheduleStep({ data, onToggle, onNext, onBack }: TrainingScheduleStepProps) {
  const { t } = useTranslations();
  const isValid = data.trainingDays.length > 0;

  const translatedDays = DAYS_OF_WEEK.map((d) => ({
    ...d,
    label: t.onboarding.constants.days[d.value as keyof typeof t.onboarding.constants.days]?.full ?? d.label,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t.onboarding.trainingSchedule.title}</h2>
        <p className="text-zinc-500">{t.onboarding.trainingSchedule.description}</p>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">{t.onboarding.trainingSchedule.selectDays}</Label>
        <OptionCardGrid
          options={translatedDays}
          selected={data.trainingDays}
          onToggle={(value) => onToggle("trainingDays", value)}
          multiSelect={true}
          columns={2}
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
