const DAYS_OF_WEEK = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export function getTodayDateString(): string {
  return new Date().toISOString().split("T")[0];
}

export function getDayOfWeek(date?: Date): DayOfWeek {
  const d = date ?? new Date();
  return DAYS_OF_WEEK[d.getDay()];
}

export function isTrainingDay(
  trainingDays: string[],
  date?: Date
): boolean {
  const day = getDayOfWeek(date);
  return trainingDays.map((d) => d.toLowerCase()).includes(day);
}

export function getProgramDayNumber(startDate: Date, date?: Date): number {
  const d = date ?? new Date();
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const current = new Date(d);
  current.setHours(0, 0, 0, 0);
  const diffMs = current.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatDateForQuery(date: Date): { start: Date; end: Date } {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}
