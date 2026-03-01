"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { COACHING_TONES } from "@/lib/constants/onboarding";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { translateOptions } from "@/lib/i18n/helpers";
import type { OnboardingData } from "@/lib/types/onboarding";

interface CoachingToneStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onGenerate: () => void;
  onBack: () => void;
  isGenerating: boolean;
}

export function CoachingToneStep({ data, onUpdate, onGenerate, onBack, isGenerating }: CoachingToneStepProps) {
  const { t } = useTranslations();
  const isValid = data.coachingTone !== null;

  const translatedTones = translateOptions(COACHING_TONES, t.onboarding.constants.coachingTones);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t.onboarding.coachingTone.title}</h2>
        <p className="text-zinc-500">{t.onboarding.coachingTone.description}</p>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">{t.onboarding.coachingTone.description}</Label>
        <OptionCardGrid
          options={translatedTones}
          selected={data.coachingTone ? [data.coachingTone] : []}
          onToggle={(value) => onUpdate("coachingTone", value)}
          multiSelect={false}
          columns={1}
        />
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1" disabled={isGenerating}>
          {t.common.back}
        </Button>
        <Button
          onClick={onGenerate}
          disabled={!isValid || isGenerating}
          className="flex-1"
          data-testid="onboarding-generate"
        >
          {isGenerating ? t.onboarding.programGenerating.title : t.onboarding.programReview.approve}
        </Button>
      </div>
    </div>
  );
}
