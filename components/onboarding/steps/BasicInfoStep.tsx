"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/useTranslations";
import type { OnboardingData } from "@/lib/types/onboarding";

interface BasicInfoStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onNext: () => void;
}

export function BasicInfoStep({ data, onUpdate, onNext }: BasicInfoStepProps) {
  const { t } = useTranslations();
  const isValid = data.age && data.sex && data.weight && data.height;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t.onboarding.basicInfo.title}</h2>
        <p className="text-zinc-500">{t.onboarding.basicInfo.description}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="age">{t.onboarding.basicInfo.ageLabel}</Label>
          <Input
            id="age"
            type="number"
            placeholder="25"
            value={data.age ?? ""}
            onChange={(e) => onUpdate("age", e.target.value ? Number(e.target.value) : null)}
            data-testid="onboarding-age"
          />
        </div>

        <div className="space-y-2">
          <Label>{t.onboarding.basicInfo.sexLabel}</Label>
          <div className="flex gap-2">
            {(["MALE", "FEMALE"] as const).map((sex) => (
              <Button
                key={sex}
                type="button"
                variant={data.sex === sex ? "default" : "outline"}
                className="flex-1"
                onClick={() => onUpdate("sex", sex)}
                data-testid={`onboarding-sex-${sex.toLowerCase()}`}
              >
                {sex === "MALE" ? t.onboarding.basicInfo.sexMale : t.onboarding.basicInfo.sexFemale}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="weight">{t.onboarding.basicInfo.weightLabel} ({t.onboarding.basicInfo.unitKg})</Label>
          <Input
            id="weight"
            type="number"
            step="0.1"
            placeholder="75"
            value={data.weight ?? ""}
            onChange={(e) => onUpdate("weight", e.target.value ? Number(e.target.value) : null)}
            data-testid="onboarding-weight"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="height">{t.onboarding.basicInfo.heightLabel} ({t.onboarding.basicInfo.unitCm})</Label>
          <Input
            id="height"
            type="number"
            placeholder="175"
            value={data.height ?? ""}
            onChange={(e) => onUpdate("height", e.target.value ? Number(e.target.value) : null)}
            data-testid="onboarding-height"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="bodyFat">{t.onboarding.basicInfo.bodyFatLabel}</Label>
          <Input
            id="bodyFat"
            type="number"
            step="0.1"
            placeholder="20"
            value={data.bodyFat ?? ""}
            onChange={(e) => onUpdate("bodyFat", e.target.value ? Number(e.target.value) : null)}
            data-testid="onboarding-bodyfat"
          />
          <p className="text-xs text-zinc-400">
            {t.onboarding.basicInfo.bodyFatHelp}
          </p>
        </div>
      </div>

      <Button onClick={onNext} disabled={!isValid} className="w-full" data-testid="onboarding-next">
        {t.common.next}
      </Button>
    </div>
  );
}
