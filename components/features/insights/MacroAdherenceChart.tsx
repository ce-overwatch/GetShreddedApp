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
import type { MacroAdherenceWeek } from "@/lib/types/insights";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface MacroAdherenceChartProps {
  data: MacroAdherenceWeek[];
}

export function MacroAdherenceChart({ data }: MacroAdherenceChartProps) {
  const { t } = useTranslations();
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">{t.insights.macros.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="py-8 text-center text-sm text-muted-foreground">
            {t.common.noData}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{t.insights.macros.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div aria-label={t.insights.macros.title}>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="targetCalories"
              name={t.common.target}
              fill="hsl(var(--muted-foreground))"
              radius={[2, 2, 0, 0]}
            />
            <Bar
              dataKey="actualCalories"
              name={t.common.actual}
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
