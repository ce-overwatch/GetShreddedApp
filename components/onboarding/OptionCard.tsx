"use client";

import { cn } from "@/lib/utils";
import { Info } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface OptionCardProps {
  label: string;
  description?: string;
  detailedDescription?: string;
  emoji?: string;
  selected: boolean;
  onClick: () => void;
}

export function OptionCard({
  label,
  description,
  detailedDescription,
  emoji,
  selected,
  onClick,
}: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex w-full flex-col items-start gap-1 rounded-lg border-2 p-4 text-left transition-all hover:border-zinc-400 dark:hover:border-zinc-500",
        selected
          ? "border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-900"
          : "border-zinc-200 dark:border-zinc-800"
      )}
      data-testid={`option-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <div className="flex w-full items-center gap-2">
        {emoji && <span className="text-xl">{emoji}</span>}
        <span className="font-medium">{label}</span>
        {detailedDescription && (
          <Popover>
            <PopoverTrigger asChild>
              <span
                role="button"
                tabIndex={0}
                className="ml-auto inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") e.stopPropagation();
                }}
                aria-label={`More info about ${label}`}
                data-testid={`info-${label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <Info className="h-4 w-4" />
              </span>
            </PopoverTrigger>
            <PopoverContent side="top" className="max-w-xs text-sm">
              <p>{detailedDescription}</p>
            </PopoverContent>
          </Popover>
        )}
      </div>
      {description && (
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {description}
        </span>
      )}
    </button>
  );
}
