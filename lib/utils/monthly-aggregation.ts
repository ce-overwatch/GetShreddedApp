interface WeeklyDataPoint {
  week: number;
  weekLabel?: string;
  label?: string;
  [key: string]: unknown;
}

interface MonthlyBucket {
  monthLabel: string;
  monthIndex: number;
  items: WeeklyDataPoint[];
}

/**
 * Groups weekly data points into monthly buckets.
 * Assumes weeks are 1-indexed and sequential from program start.
 * Each month is roughly 4 weeks.
 */
function groupByMonth<T extends WeeklyDataPoint>(weeks: T[]): MonthlyBucket[] {
  const buckets = new Map<number, MonthlyBucket>();

  for (const week of weeks) {
    const monthIndex = Math.floor((week.week - 1) / 4);
    if (!buckets.has(monthIndex)) {
      buckets.set(monthIndex, {
        monthLabel: `Month ${monthIndex + 1}`,
        monthIndex,
        items: [],
      });
    }
    buckets.get(monthIndex)!.items.push(week);
  }

  return Array.from(buckets.values()).sort((a, b) => a.monthIndex - b.monthIndex);
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((s, v) => s + v, 0) / values.length);
}

function sum(values: number[]): number {
  return values.reduce((s, v) => s + v, 0);
}

export function aggregateWeightTrend(
  weeks: { week: number; label: string; weight: number | null; bodyFat: number | null }[]
) {
  const months = groupByMonth(weeks);
  return months.map((m) => {
    const weights = m.items
      .map((i) => i.weight as number | null)
      .filter((w): w is number => w != null);
    const bodyFats = m.items
      .map((i) => i.bodyFat as number | null)
      .filter((bf): bf is number => bf != null);
    return {
      week: m.monthIndex + 1,
      label: m.monthLabel,
      weight: weights.length > 0 ? Math.round(average(weights) * 10) / 10 : null,
      bodyFat: bodyFats.length > 0 ? Math.round(average(bodyFats) * 10) / 10 : null,
    };
  });
}

export function aggregateMacroAdherence(
  weeks: { week: number; label: string; targetCalories: number; actualCalories: number; daysLogged: number }[]
) {
  const months = groupByMonth(weeks);
  return months.map((m) => ({
    week: m.monthIndex + 1,
    label: m.monthLabel,
    targetCalories: sum(m.items.map((i) => i.targetCalories as number)),
    actualCalories: sum(m.items.map((i) => i.actualCalories as number)),
    daysLogged: sum(m.items.map((i) => i.daysLogged as number)),
  }));
}

export function aggregateTrainingCompletion(
  weeks: { week: number; label: string; planned: number; completed: number }[]
) {
  const months = groupByMonth(weeks);
  return months.map((m) => ({
    week: m.monthIndex + 1,
    label: m.monthLabel,
    planned: sum(m.items.map((i) => i.planned as number)),
    completed: sum(m.items.map((i) => i.completed as number)),
  }));
}

export function aggregateTrainingVolume(
  weeks: { week: number; weekLabel: string; totalVolume: number; totalSets: number }[]
) {
  const months = groupByMonth(weeks);
  return months.map((m) => ({
    week: m.monthIndex + 1,
    weekLabel: m.monthLabel,
    totalVolume: sum(m.items.map((i) => i.totalVolume as number)),
    totalSets: sum(m.items.map((i) => i.totalSets as number)),
  }));
}
