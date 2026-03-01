"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { OptionCardGrid } from "@/components/onboarding/OptionCardGrid";
import { COACHING_TONES } from "@/lib/constants/onboarding";
import type { OnboardingData } from "@/lib/types/onboarding";

interface CoachingToneStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onGenerate: () => void;
  onBack: () => void;
  isGenerating: boolean;
}

export function CoachingToneStep({ data, onUpdate, onGenerate, onBack, isGenerating }: CoachingToneStepProps) {
  const isValid = data.coachingTone !== null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Choose Your Coach</h2>
        <p className="text-zinc-500">Select the coaching style that motivates you most.</p>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">Coaching Personality</Label>
        <OptionCardGrid
          options={COACHING_TONES}
          selected={data.coachingTone ? [data.coachingTone] : []}
          onToggle={(value) => onUpdate("coachingTone", value)}
          multiSelect={false}
          columns={1}
        />
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1" disabled={isGenerating}>
          Back
        </Button>
        <Button
          onClick={onGenerate}
          disabled={!isValid || isGenerating}
          className="flex-1"
          data-testid="onboarding-generate"
        >
          {isGenerating ? "Generating your program..." : "Generate My Program"}
        </Button>
      </div>
    </div>
  );
}
