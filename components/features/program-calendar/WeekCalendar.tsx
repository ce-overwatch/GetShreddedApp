"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { DayOfWeek } from "@/lib/utils/date-helpers";
import { useTranslations } from "@/lib/i18n/useTranslations";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_MAP: DayOfWeek[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

type AdherenceColor = "green" | "amber" | "red" | "gray" | "rest";

const ADHERENCE_RING_CLASSES: Record<AdherenceColor, string> = {
  green: "ring-2 ring-green-500/50",
  amber: "ring-2 ring-amber-500/50",
  red: "ring-2 ring-red-500/50",
  gray: "ring-2 ring-zinc-300/50 dark:ring-zinc-600/50",
  rest: "",
};

interface WeekCalendarProps {
  weekStart: Date;
  trainingDays: string[];
  mealCountsByDate: Record<string, number>;
  workoutCountsByDate: Record<string, number>;
  adherenceByDate: Record<string, AdherenceColor>;
  programStartDate: string | null;
  programEndDate: string | null;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onWeekChange: (newWeekStart: Date) => void;
}

function getWeekDates(weekStart: Date): Date[] {
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function formatDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function WeekCalendar({
  weekStart,
  trainingDays,
  mealCountsByDate,
  workoutCountsByDate,
  adherenceByDate,
  programStartDate,
  programEndDate,
  selectedDate,
  onSelectDate,
  onWeekChange,
}: WeekCalendarProps) {
  const { t } = useTranslations();
  const dates = getWeekDates(weekStart);
  const today = formatDateStr(new Date());

  const weekEnd = dates[dates.length - 1];
  const weekLabel = `${dates[0].toLocaleDateString("default", { month: "short", day: "numeric" })} – ${weekEnd.toLocaleDateString("default", { month: "short", day: "numeric", year: "numeric" })}`;

  const handlePrev = () => {
    const prev = new Date(weekStart);
    prev.setDate(prev.getDate() - 7);
    onWeekChange(prev);
  };

  const handleNext = () => {
    const next = new Date(weekStart);
    next.setDate(next.getDate() + 7);
    onWeekChange(next);
  };

  return (
    <div data-testid="week-calendar">
      {/* Week nav */}
      <div className="mb-4 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={handlePrev}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-base font-semibold">{weekLabel}</h2>
        <Button variant="ghost" size="icon" onClick={handleNext}>
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* 7-day strip */}
      <div className="grid grid-cols-7 gap-1" role="grid" aria-label="Program calendar">
        {dates.map((date) => {
          const dateStr = formatDateStr(date);
          const dayOfWeek = DAY_MAP[date.getDay()];
          const isTraining = trainingDays
            .map((d) => d.toLowerCase())
            .includes(dayOfWeek);
          const hasMeals = (mealCountsByDate[dateStr] ?? 0) > 0;
          const hasWorkout = (workoutCountsByDate[dateStr] ?? 0) > 0;
          const adherence = adherenceByDate[dateStr] as AdherenceColor | undefined;
          const isToday = dateStr === today;
          const isSelected = dateStr === selectedDate;
          const inProgram =
            programStartDate &&
            programEndDate &&
            dateStr >= programStartDate.split("T")[0] &&
            dateStr <= programEndDate.split("T")[0];

          const fullDate = date.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          });

          return (
            <button
              key={dateStr}
              role="gridcell"
              onClick={() => onSelectDate(dateStr)}
              aria-selected={isSelected}
              aria-label={`${fullDate}${isTraining ? ", training day" : ""}${hasMeals ? ", meals logged" : ""}${hasWorkout ? ", workout logged" : ""}${adherence ? `, adherence: ${adherence}` : ""}`}
              className={cn(
                "flex flex-col items-center gap-1 rounded-lg py-2 transition-colors",
                isSelected && "bg-primary text-primary-foreground",
                !isSelected && isToday && "bg-accent",
                !isSelected && !isToday && "hover:bg-muted",
                !inProgram && "opacity-40",
                !isSelected && adherence && ADHERENCE_RING_CLASSES[adherence]
              )}
            >
              <span className="text-[10px] font-medium uppercase text-muted-foreground">
                {DAY_LABELS[date.getDay()]}
              </span>
              <span
                className={cn(
                  "text-lg font-semibold tabular-nums",
                  isTraining && !isSelected && "text-primary",
                  isSelected && "text-primary-foreground"
                )}
              >
                {date.getDate()}
              </span>
              <div className="flex gap-0.5">
                {hasMeals && (
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      isSelected ? "bg-primary-foreground" : "bg-green-500"
                    )}
                  />
                )}
                {hasWorkout && (
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      isSelected ? "bg-primary-foreground" : "bg-blue-500"
                    )}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> {t.calendar.dayDetail.mealsLogged}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" /> {t.calendar.dayDetail.workoutStatus}
        </span>
        <span className="flex items-center gap-1">
          <span className="font-medium text-primary">14</span> {t.calendar.dayDetail.training}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm ring-2 ring-green-500/50" /> {t.calendar.legend.good}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm ring-2 ring-amber-500/50" /> {t.calendar.legend.partial}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm ring-2 ring-red-500/50" /> {t.calendar.legend.missed}
        </span>
      </div>
    </div>
  );
}
