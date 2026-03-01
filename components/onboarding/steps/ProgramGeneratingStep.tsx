"use client";

import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";

export function ProgramGeneratingStep() {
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

  const messages = [
    "Analyzing your profile...",
    "Calculating optimal macros...",
    "Designing your training program...",
    "Building your meal plan...",
    "Finalizing your program...",
  ];

  const messageIndex = Math.min(Math.floor(progress / 20), messages.length - 1);

  return (
    <div className="flex flex-col items-center justify-center space-y-8 py-12">
      <div className="space-y-2 text-center">
        <h2 className="text-2xl font-bold">Building Your Program</h2>
        <p className="text-zinc-500">{messages[messageIndex]}</p>
      </div>

      <div className="w-full max-w-md">
        <Progress value={progress} className="h-3" />
      </div>

      <p className="text-sm text-zinc-400">
        This usually takes 10-15 seconds
      </p>
    </div>
  );
}
