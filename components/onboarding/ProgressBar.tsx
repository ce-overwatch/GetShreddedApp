"use client";

import { Progress } from "@/components/ui/progress";
import { TOTAL_STEPS } from "@/lib/types/onboarding";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface ProgressBarProps {
  currentStep: number;
}

export function ProgressBar({ currentStep }: ProgressBarProps) {
  const { t } = useTranslations();
  const progress = Math.round((currentStep / TOTAL_STEPS) * 100);

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-zinc-500">
        <span>{t.onboarding.progressBar.step} {currentStep} {t.onboarding.progressBar.of} {TOTAL_STEPS}</span>
        <span>{progress}%</span>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  );
}
