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

interface MonthCalendarProps {
  month: number;
  year: number;
  trainingDays: string[];
  mealCountsByDate: Record<string, number>;
  workoutCountsByDate: Record<string, number>;
  adherenceByDate: Record<string, AdherenceColor>;
  programStartDate: string | null;
  programEndDate: string | null;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onMonthChange: (month: number, year: number) => void;
}

export function MonthCalendar({
  month,
  year,
  trainingDays,
  mealCountsByDate,
  workoutCountsByDate,
  adherenceByDate,
  programStartDate,
  programEndDate,
  selectedDate,
  onSelectDate,
  onMonthChange,
}: MonthCalendarProps) {
  const { t } = useTranslations();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().split("T")[0];

  const monthName = new Date(year, month).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const handlePrev = () => {
    if (month === 0) onMonthChange(11, year - 1);
    else onMonthChange(month - 1, year);
  };

  const handleNext = () => {
    if (month === 11) onMonthChange(0, year + 1);
    else onMonthChange(month + 1, year);
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div data-testid="month-calendar">
      {/* Month nav */}
      <div className="mb-4 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={handlePrev}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-base font-semibold">{monthName}</h2>
        <Button variant="ghost" size="icon" onClick={handleNext}>
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 text-center text-xs font-medium text-muted-foreground" role="row">
        {DAY_LABELS.map((d) => (
          <span key={d} className="py-1" role="columnheader">
            {d}
          </span>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7 gap-px" role="grid" aria-label="Program calendar">
        {cells.map((day, i) => {
          if (day === null) {
            return <div key={`empty-${i}`} className="aspect-square" />;
          }

          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const dayOfWeek = DAY_MAP[new Date(year, month, day).getDay()];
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

          const fullDate = new Date(year, month, day).toLocaleDateString("en-US", {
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
                "relative flex aspect-square flex-col items-center justify-center rounded-md text-sm transition-colors",
                isToday && "font-bold",
                isSelected && "bg-primary text-primary-foreground",
                !isSelected && isToday && "bg-accent",
                !isSelected && !isToday && "hover:bg-muted",
                !inProgram && "opacity-40",
                !isSelected && adherence && ADHERENCE_RING_CLASSES[adherence]
              )}
            >
              <span className={cn(isTraining && !isSelected && "text-primary font-medium")}>
                {day}
              </span>
              {/* Dots */}
              <div className="flex gap-0.5">
                {hasMeals && (
                  <span
                    className={cn(
                      "h-1 w-1 rounded-full",
                      isSelected ? "bg-primary-foreground" : "bg-green-500"
                    )}
                  />
                )}
                {hasWorkout && (
                  <span
                    className={cn(
                      "h-1 w-1 rounded-full",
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
