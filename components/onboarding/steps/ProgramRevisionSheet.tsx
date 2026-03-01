"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { GeneratedProgram } from "./ProgramReviewStep";

const REVISION_CHIPS = [
  { label: "Calories / Macros", prompt: "I'd like to adjust the calorie and macro targets. " },
  { label: "Meal Plan", prompt: "I'd like to change the meal plan. " },
  { label: "Training Schedule", prompt: "I'd like to modify the training schedule. " },
  { label: "Exercises", prompt: "I'd like to change some exercises. " },
  { label: "Duration", prompt: "I'd like to adjust the program duration. " },
] as const;

interface ProgramRevisionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  programId: string;
  onRevised: (program: GeneratedProgram) => void;
}

export function ProgramRevisionSheet({
  open,
  onOpenChange,
  programId,
  onRevised,
}: ProgramRevisionSheetProps) {
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChipClick = (prompt: string) => {
    setText((prev) => (prev ? prev : prompt));
  };

  const handleSubmit = async () => {
    if (!text.trim()) return;

    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/ai/revise-program", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programId,
          revisionRequest: text.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to revise program");
      }

      onRevised(data.data);
      setText("");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Request Changes</SheetTitle>
          <SheetDescription>
            Tell the AI what you&apos;d like to change about your program.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-6">
          <div className="flex flex-wrap gap-2">
            {REVISION_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                onClick={() => handleChipClick(chip.prompt)}
                disabled={isSubmitting}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <Textarea
            placeholder="Describe what you'd like to change..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            maxLength={1000}
            disabled={isSubmitting}
            data-testid="revision-textarea"
          />

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {text.length}/1000
            </span>
          </div>

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <Button
            onClick={handleSubmit}
            disabled={!text.trim() || isSubmitting}
            className="w-full"
            data-testid="revision-submit"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Revising Program...
              </>
            ) : (
              "Submit Changes"
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
