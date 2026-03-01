"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TrainingVolumeWeek } from "@/lib/types/insights";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface TrainingVolumeChartProps {
  data: TrainingVolumeWeek[];
}

export function TrainingVolumeChart({ data }: TrainingVolumeChartProps) {
  const { t } = useTranslations();
  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{t.insights.training.volumeTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <div aria-label={t.insights.training.volumeTitle}>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
              <defs>
                <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="weekLabel" tick={{ fontSize: 12 }} />
              <YAxis
                tick={{ fontSize: 12 }}
                tickFormatter={(v: number) =>
                  v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
                }
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0]?.payload as TrainingVolumeWeek | undefined;
                  return (
                    <div className="rounded-md border bg-background p-2 text-xs shadow-sm">
                      <p className="font-medium">{String(label)}</p>
                      <p>{t.insights.training.totalVolume}: {item?.totalVolume.toLocaleString()} {t.common.kg}</p>
                      <p>{t.common.sets}: {item?.totalSets}</p>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="totalVolume"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#volumeGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
