"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  ACTIVITY_LEVEL_OPTIONS,
  type CreateActivityLogInput,
} from "@/lib/types/activity";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface ActivityLogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentLevel?: string | null;
  currentSteps?: number | null;
}

export function ActivityLogSheet({
  open,
  onOpenChange,
  currentLevel,
  currentSteps,
}: ActivityLogSheetProps) {
  const { t } = useTranslations();
  const queryClient = useQueryClient();
  const [selectedLevel, setSelectedLevel] = useState<string | null>(
    currentLevel ?? null
  );
  const [steps, setSteps] = useState(currentSteps?.toString() ?? "");

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setSelectedLevel(currentLevel ?? null);
      setSteps(currentSteps?.toString() ?? "");
    }
    onOpenChange(nextOpen);
  }

  const mutation = useMutation({
    mutationFn: async (data: CreateActivityLogInput) => {
      const res = await fetch("/api/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity", "today"] });
      toast.success(t.common.success);
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : t.common.somethingWentWrong);
    },
  });

  function handleSubmit() {
    if (!selectedLevel) {
      toast.error(t.dashboard.activity.activityLevel);
      return;
    }
    const data: CreateActivityLogInput = {
      activityLevel: selectedLevel as CreateActivityLogInput["activityLevel"],
      steps: steps ? parseInt(steps, 10) : undefined,
    };
    mutation.mutate(data);
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t.dashboard.activity.logActivity}</SheetTitle>
          <SheetDescription>
            {t.dashboard.activity.title}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4 pb-6">
          {/* Activity level cards */}
          <div className="space-y-2">
            {ACTIVITY_LEVEL_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSelectedLevel(option.value)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                  selectedLevel === option.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/50"
                )}
                data-testid={`activity-level-${option.value}`}
              >
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    selectedLevel === option.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {ACTIVITY_LEVEL_OPTIONS.indexOf(option) + 1}
                </div>
                <div>
                  <p className="text-sm font-medium">{option.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {option.description}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Steps input */}
          <div className="space-y-2">
            <Label htmlFor="steps">{t.dashboard.activity.steps}</Label>
            <Input
              id="steps"
              type="number"
              inputMode="numeric"
              placeholder="e.g., 8000"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              data-testid="activity-steps-input"
            />
          </div>

          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={!selectedLevel || mutation.isPending}
            data-testid="activity-submit"
          >
            {mutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {`${t.common.save} ${t.dashboard.activity.title}`}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
