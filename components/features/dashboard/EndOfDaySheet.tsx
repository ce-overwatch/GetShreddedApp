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

interface EndOfDaySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type DeviationType = "more" | "less" | "different";

export function EndOfDaySheet({ open, onOpenChange }: EndOfDaySheetProps) {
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
      toast.error(err instanceof Error ? err.message : "Failed to save check-in");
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
    if (deviationType) parts.push(`Ate ${deviationType} than planned`);
    if (completedWorkout !== null)
      parts.push(completedWorkout ? "Completed workout" : "Skipped workout");
    if (notes.trim()) parts.push(notes.trim());

    mutation.mutate({
      followedPlan: false,
      deviationNotes: parts.join(". ") || "Did not follow plan",
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" data-testid="end-of-day-sheet">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Moon className="h-5 w-5" />
            End of Day Check
          </SheetTitle>
          <SheetDescription>
            {step === "ask"
              ? "We noticed you haven't logged much today. Quick check-in:"
              : "Help us keep your program on track."}
          </SheetDescription>
        </SheetHeader>

        {step === "ask" ? (
          <div className="space-y-3 px-4 pb-6">
            <p className="text-sm font-medium">
              Did you follow today&apos;s plan?
            </p>
            <div className="flex gap-3">
              <Button
                className="flex-1"
                onClick={handleYes}
                disabled={mutation.isPending}
                data-testid="eod-yes"
                aria-label="Yes, I followed today's plan"
              >
                Yes
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleNo}
                disabled={mutation.isPending}
                data-testid="eod-no"
                aria-label="No, I did not follow today's plan"
              >
                No
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 px-4 pb-6">
            <div className="space-y-2">
              <p className="text-sm font-medium">
                Did you eat more, less, or differently?
              </p>
              <div className="flex gap-2">
                {(["more", "less", "different"] as const).map((opt) => (
                  <Button
                    key={opt}
                    variant={deviationType === opt ? "default" : "outline"}
                    size="sm"
                    className="flex-1 capitalize"
                    onClick={() => setDeviationType(opt)}
                  >
                    {opt}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">
                Did you complete your workout?
              </p>
              <div className="flex gap-2">
                <Button
                  variant={completedWorkout === true ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setCompletedWorkout(true)}
                >
                  Yes
                </Button>
                <Button
                  variant={completedWorkout === false ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setCompletedWorkout(false)}
                >
                  No
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">
                Anything else to note? <span className="text-muted-foreground">(optional)</span>
              </p>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., had a social dinner, felt unwell..."
                rows={2}
                data-testid="eod-notes"
              />
            </div>

            <Button
              className="w-full"
              onClick={handleSubmitDeviation}
              disabled={mutation.isPending}
              data-testid="eod-submit"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Submit"
              )}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
