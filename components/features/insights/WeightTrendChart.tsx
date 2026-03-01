"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WeightTrendPoint } from "@/lib/types/insights";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface WeightTrendChartProps {
  data: WeightTrendPoint[];
}

export function WeightTrendChart({ data }: WeightTrendChartProps) {
  const { t } = useTranslations();
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">{t.insights.weight.title}</CardTitle>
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
        <CardTitle className="text-sm font-medium">{t.insights.weight.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div aria-label={t.insights.weight.title}>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis
              yAxisId="weight"
              tick={{ fontSize: 12 }}
              domain={["dataMin - 2", "dataMax + 2"]}
            />
            <YAxis
              yAxisId="bf"
              orientation="right"
              tick={{ fontSize: 12 }}
              domain={["dataMin - 2", "dataMax + 2"]}
            />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="weight"
              type="monotone"
              dataKey="weight"
              name={`${t.profile.fields.weight} (${t.common.kg})`}
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={{ r: 4 }}
              connectNulls
            />
            <Line
              yAxisId="bf"
              type="monotone"
              dataKey="bodyFat"
              name={`${t.profile.fields.bodyFat}`}
              stroke="hsl(var(--destructive))"
              strokeWidth={2}
              dot={{ r: 4 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
