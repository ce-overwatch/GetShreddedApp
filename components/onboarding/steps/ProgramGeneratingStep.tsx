"use client";

import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";
import { useTranslations } from "@/lib/i18n/useTranslations";

export function ProgramGeneratingStep() {
  const { t } = useTranslations();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 15;
      });
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const messages = t.onboarding.programGenerating.messages;

  const messageIndex = Math.min(Math.floor(progress / 20), messages.length - 1);

  return (
    <div className="flex flex-col items-center justify-center space-y-8 py-12">
      <div className="space-y-2 text-center">
        <h2 className="text-2xl font-bold">{t.onboarding.programGenerating.title}</h2>
        <p className="text-zinc-500">{messages[messageIndex]}</p>
      </div>

      <div className="w-full max-w-md">
        <Progress value={progress} className="h-3" />
      </div>

      <p className="text-sm text-zinc-400">
        {t.common.loading}
      </p>
    </div>
  );
}
