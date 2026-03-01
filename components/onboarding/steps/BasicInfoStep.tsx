"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { OnboardingData } from "@/lib/types/onboarding";

interface BasicInfoStepProps {
  data: OnboardingData;
  onUpdate: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  onNext: () => void;
}

export function BasicInfoStep({ data, onUpdate, onNext }: BasicInfoStepProps) {
  const isValid = data.age && data.sex && data.weight && data.height;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Let&apos;s start with the basics</h2>
        <p className="text-zinc-500">We need this to calculate your targets accurately.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="age">Age</Label>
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
          <Label>Biological Sex</Label>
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
                {sex === "MALE" ? "Male" : "Female"}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="weight">Weight (kg)</Label>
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
          <Label htmlFor="height">Height (cm)</Label>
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
          <Label htmlFor="bodyFat">Body Fat % (optional)</Label>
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
            If you don&apos;t know, leave blank and we&apos;ll estimate based on your other data.
          </p>
        </div>
      </div>

      <Button onClick={onNext} disabled={!isValid} className="w-full" data-testid="onboarding-next">
        Continue
      </Button>
    </div>
  );
}
