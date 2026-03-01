"use client";

import { OptionCard } from "@/components/onboarding/OptionCard";
import { CustomAnswerInput } from "@/components/onboarding/CustomAnswerInput";

interface Option {
  value: string;
  label: string;
  description?: string;
  detailedDescription?: string;
  emoji?: string;
}

interface OptionCardGridProps {
  options: Option[];
  selected: string[];
  onToggle: (value: string) => void;
  multiSelect?: boolean;
  allowCustom?: boolean;
  customPlaceholder?: string;
  columns?: 1 | 2 | 3;
}

export function OptionCardGrid({
  options,
  selected,
  onToggle,
  multiSelect = true,
  allowCustom = false,
  customPlaceholder = "Add your own...",
  columns = 2,
}: OptionCardGridProps) {
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  };

  function handleSelect(value: string) {
    if (!multiSelect) {
      // Single select: clear previous selection
      onToggle(value);
    } else {
      onToggle(value);
    }
  }

  return (
    <div className="space-y-4">
      <div className={`grid gap-3 ${gridCols[columns]}`}>
        {options.map((option) => (
          <OptionCard
            key={option.value}
            label={option.label}
            description={option.description}
            detailedDescription={option.detailedDescription}
            emoji={option.emoji}
            selected={selected.includes(option.value)}
            onClick={() => handleSelect(option.value)}
          />
        ))}
      </div>
      {allowCustom && (
        <CustomAnswerInput
          placeholder={customPlaceholder}
          onAdd={(value) => onToggle(value)}
        />
      )}
    </div>
  );
}
