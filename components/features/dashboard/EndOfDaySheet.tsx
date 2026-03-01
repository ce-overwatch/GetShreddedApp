"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Moon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface EndOfDaySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type DeviationType = "more" | "less" | "different";

export function EndOfDaySheet({ open, onOpenChange }: EndOfDaySheetProps) {
  const { t } = useTranslations();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<"ask" | "followup">("ask");
  const [deviationType, setDeviationType] = useState<DeviationType | null>(null);
  const [completedWorkout, setCompletedWorkout] = useState<boolean | null>(null);
  const [notes, setNotes] = useState("");

  const mutation = useMutation({
    mutationFn: async (data: {
      followedPlan: boolean;
      deviationNotes?: string;
    }) => {
      const res = await fetch("/api/activity", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity", "today"] });
      resetAndClose();
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : t.common.somethingWentWrong);
    },
  });

  function resetAndClose() {
    setStep("ask");
    setDeviationType(null);
    setCompletedWorkout(null);
    setNotes("");
    onOpenChange(false);
  }

  function handleYes() {
    mutation.mutate({ followedPlan: true });
  }

  function handleNo() {
    setStep("followup");
  }

  function handleSubmitDeviation() {
    const parts: string[] = [];
    if (deviationType === "more") parts.push(t.dashboard.endOfDay.ateMore);
    if (deviationType === "less") parts.push(t.dashboard.endOfDay.ateLess);
    if (deviationType === "different") parts.push(t.dashboard.endOfDay.ateDifferent);
    if (completedWorkout !== null)
      parts.push(completedWorkout ? t.dashboard.workout.completed : t.dashboard.endOfDay.missedWorkout);
    if (notes.trim()) parts.push(notes.trim());

    mutation.mutate({
      followedPlan: false,
      deviationNotes: parts.join(". ") || t.dashboard.endOfDay.noDeviated,
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" data-testid="end-of-day-sheet">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Moon className="h-5 w-5" />
            {t.dashboard.endOfDay.title}
          </SheetTitle>
          <SheetDescription>
            {step === "ask"
              ? t.dashboard.endOfDay.question
              : t.dashboard.endOfDay.deviationQuestion}
          </SheetDescription>
        </SheetHeader>

        {step === "ask" ? (
          <div className="space-y-3 px-4 pb-6">
            <p className="text-sm font-medium">
              {t.dashboard.endOfDay.question}
            </p>
            <div className="flex gap-3">
              <Button
                className="flex-1"
                onClick={handleYes}
                disabled={mutation.isPending}
                data-testid="eod-yes"
                aria-label={t.dashboard.endOfDay.yesFollowed}
              >
                {t.dashboard.endOfDay.yesFollowed}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleNo}
                disabled={mutation.isPending}
                data-testid="eod-no"
                aria-label={t.dashboard.endOfDay.noDeviated}
              >
                {t.dashboard.endOfDay.noDeviated}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 px-4 pb-6">
            <div className="space-y-2">
              <p className="text-sm font-medium">
                {t.dashboard.endOfDay.deviationQuestion}
              </p>
              <div className="flex gap-2">
                {([
                  { key: "more" as const, label: t.dashboard.endOfDay.ateMore },
                  { key: "less" as const, label: t.dashboard.endOfDay.ateLess },
                  { key: "different" as const, label: t.dashboard.endOfDay.ateDifferent },
                ]).map((opt) => (
                  <Button
                    key={opt.key}
                    variant={deviationType === opt.key ? "default" : "outline"}
                    size="sm"
                    className="flex-1"
                    onClick={() => setDeviationType(opt.key)}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">
                {t.dashboard.endOfDay.missedWorkout}
              </p>
              <div className="flex gap-2">
                <Button
                  variant={completedWorkout === true ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setCompletedWorkout(true)}
                >
                  {t.common.yes}
                </Button>
                <Button
                  variant={completedWorkout === false ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setCompletedWorkout(false)}
                >
                  {t.common.no}
                </Button>
              </div>
            </div>

            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder=""
              rows={2}
              data-testid="eod-notes"
            />

            <Button
              className="w-full"
              onClick={handleSubmitDeviation}
              disabled={mutation.isPending}
              data-testid="eod-submit"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t.common.loading}
                </>
              ) : (
                t.dashboard.endOfDay.submit
              )}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
