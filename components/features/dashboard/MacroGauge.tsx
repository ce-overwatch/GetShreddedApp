"use client";

import { cn } from "@/lib/utils";
import { macroPercentage } from "@/lib/utils/macro-calculations";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface MacroGaugeProps {
  label: string;
  consumed: number;
  target: number;
  unit?: string;
  color: string;
  size?: "sm" | "lg";
}

export function MacroGauge({
  label,
  consumed,
  target,
  unit = "g",
  color,
  size = "sm",
}: MacroGaugeProps) {
  const { t } = useTranslations();
  const pct = macroPercentage(consumed, target);
  const remaining = Math.max(0, target - consumed);
  const isOver = consumed > target;

  const radius = size === "lg" ? 54 : 36;
  const stroke = size === "lg" ? 8 : 6;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(pct, 100) / 100) * circumference;
  const svgSize = (radius + stroke) * 2;

  return (
    <div className="flex flex-col items-center gap-1" data-testid={`macro-gauge-${label.toLowerCase()}`}>
      <div
        className="relative"
        style={{ width: svgSize, height: svgSize }}
        role="img"
        aria-label={`${label}: ${Math.round(consumed)} of ${target} ${unit}`}
      >
        <svg width={svgSize} height={svgSize} className="-rotate-90" aria-hidden="true">
          <circle
            cx={radius + stroke}
            cy={radius + stroke}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-muted/30"
          />
          <circle
            cx={radius + stroke}
            cy={radius + stroke}
            r={radius}
            fill="none"
            stroke={isOver ? "hsl(var(--destructive))" : color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={cn(
              "font-bold tabular-nums",
              size === "lg" ? "text-2xl" : "text-sm"
            )}
          >
            {Math.round(consumed)}
          </span>
          {size === "lg" && (
            <span className="text-xs text-muted-foreground">
              / {target} {unit}
            </span>
          )}
        </div>
      </div>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {size === "sm" && (
        <span className="text-[10px] tabular-nums text-muted-foreground">
          {remaining}{unit} {t.common.remaining.toLowerCase()}
        </span>
      )}
    </div>
  );
}
