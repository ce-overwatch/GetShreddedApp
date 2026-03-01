"use client";

import { Progress } from "@/components/ui/progress";
import { TOTAL_STEPS } from "@/lib/types/onboarding";

interface ProgressBarProps {
  currentStep: number;
}

export function ProgressBar({ currentStep }: ProgressBarProps) {
  const progress = Math.round((currentStep / TOTAL_STEPS) * 100);

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-zinc-500">
        <span>Step {currentStep} of {TOTAL_STEPS}</span>
        <span>{progress}%</span>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  );
}
