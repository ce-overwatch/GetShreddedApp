"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarOff } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { MonthCalendar } from "./MonthCalendar";
import { WeekCalendar } from "./WeekCalendar";
import { DayDetail } from "./DayDetail";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/useTranslations";

type CalendarView = "month" | "week";

type AdherenceColor = "green" | "amber" | "red" | "gray" | "rest";

interface CalendarData {
  month: number;
  year: number;
  programStartDate: string | null;
  programEndDate: string | null;
  trainingDays: string[];
  mealCountsByDate: Record<string, number>;
  workoutCountsByDate: Record<string, number>;
  adherenceByDate: Record<string, AdherenceColor>;
}

async function fetchCalendar(month: number, year: number): Promise<CalendarData> {
  const res = await fetch(`/api/calendar?month=${month}&year=${year}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

export function CalendarPage() {
  const { t } = useTranslations();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [view, setView] = useState<CalendarView>("month");

  // Initialize weekStart to Monday of current week
  const getMonday = (d: Date) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    date.setDate(date.getDate() + diff);
    return date;
  };
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));

  const { data, isLoading, error } = useQuery({
    queryKey: ["calendar", month, year],
    queryFn: () => fetchCalendar(month, year),
  });

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    setSheetOpen(true);
  };

  const handleMonthChange = (newMonth: number, newYear: number) => {
    setMonth(newMonth);
    setYear(newYear);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-8 w-32 rounded-lg" />
        </div>
        {/* Day labels */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </div>
        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 35 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          {error instanceof Error ? error.message : t.common.somethingWentWrong}
        </p>
      </div>
    );
  }

  if (data.programStartDate === null) {
    return (
      <div className="space-y-4" data-testid="calendar-page">
        <h1 className="text-2xl font-bold">{t.calendar.title}</h1>
        <div className="flex h-48 flex-col items-center justify-center gap-3 text-center">
          <CalendarOff className="h-10 w-10 text-muted-foreground/40" />
          <div>
            <p className="text-sm font-medium text-muted-foreground">{t.common.noData}</p>
            <p className="text-xs text-muted-foreground">
              {t.insights.weeklyReports.noReports}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="calendar-page">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t.calendar.title}</h1>
        <div className="flex gap-1 rounded-lg border p-0.5">
          <Button
            variant={view === "month" ? "default" : "ghost"}
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => setView("month")}
          >
            {t.calendar.views.month}
          </Button>
          <Button
            variant={view === "week" ? "default" : "ghost"}
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => setView("week")}
          >
            {t.calendar.views.week}
          </Button>
        </div>
      </div>

      {view === "month" ? (
        <MonthCalendar
          month={data.month}
          year={data.year}
          trainingDays={data.trainingDays}
          mealCountsByDate={data.mealCountsByDate}
          workoutCountsByDate={data.workoutCountsByDate}
          adherenceByDate={data.adherenceByDate}
          programStartDate={data.programStartDate}
          programEndDate={data.programEndDate}
          selectedDate={selectedDate}
          onSelectDate={handleSelectDate}
          onMonthChange={handleMonthChange}
        />
      ) : (
        <WeekCalendar
          weekStart={weekStart}
          trainingDays={data.trainingDays}
          mealCountsByDate={data.mealCountsByDate}
          workoutCountsByDate={data.workoutCountsByDate}
          adherenceByDate={data.adherenceByDate}
          programStartDate={data.programStartDate}
          programEndDate={data.programEndDate}
          selectedDate={selectedDate}
          onSelectDate={handleSelectDate}
          onWeekChange={setWeekStart}
        />
      )}

      <DayDetail
        date={selectedDate}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  );
}
