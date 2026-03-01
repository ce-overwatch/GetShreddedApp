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

interface MacroAdherenceChartProps {
  data: MacroAdherenceWeek[];
}

export function MacroAdherenceChart({ data }: MacroAdherenceChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Weekly Calories: Target vs Actual</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="py-8 text-center text-sm text-muted-foreground">
            Log meals throughout the week to see your calorie adherence.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Weekly Calories: Target vs Actual</CardTitle>
      </CardHeader>
      <CardContent>
        <div aria-label="Weekly calories target versus actual bar chart">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="targetCalories"
              name="Target"
              fill="hsl(var(--muted-foreground))"
              radius={[2, 2, 0, 0]}
            />
            <Bar
              dataKey="actualCalories"
              name="Actual"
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
