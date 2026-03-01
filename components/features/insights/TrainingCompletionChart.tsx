"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TrainingCompletionWeek } from "@/lib/types/insights";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface TrainingCompletionChartProps {
  data: TrainingCompletionWeek[];
}

export function TrainingCompletionChart({ data }: TrainingCompletionChartProps) {
  const { t } = useTranslations();
  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{t.insights.training.completionTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <div aria-label={t.insights.training.completionTitle}>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="planned"
              name={t.common.planned}
              fill="hsl(var(--muted-foreground))"
              radius={[2, 2, 0, 0]}
            />
            <Bar
              dataKey="completed"
              name={t.common.completed}
              fill="hsl(var(--primary))"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
