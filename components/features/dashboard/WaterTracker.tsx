"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { DailyActivityData } from "@/lib/types/activity";
import { useTranslations } from "@/lib/i18n/useTranslations";

const GLASS_ML = 250;
const TARGET_GLASSES = 8;
const TARGET_ML = TARGET_GLASSES * GLASS_ML;

export function WaterTracker() {
  const { t } = useTranslations();
  const queryClient = useQueryClient();

  const { data } = useQuery<DailyActivityData | null>({
    queryKey: ["activity", "today"],
    queryFn: async () => {
      const res = await fetch("/api/activity");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
  });

  const waterMl = data?.waterMl ?? 0;
  const glasses = Math.floor(waterMl / GLASS_ML);
  const pct = Math.min((waterMl / TARGET_ML) * 100, 100);

  const mutation = useMutation({
    mutationFn: async (newWaterMl: number) => {
      const res = await fetch("/api/activity", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ waterMl: newWaterMl }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    onMutate: async (newWaterMl) => {
      await queryClient.cancelQueries({ queryKey: ["activity", "today"] });
      const prev = queryClient.getQueryData<DailyActivityData | null>([
        "activity",
        "today",
      ]);
      queryClient.setQueryData<DailyActivityData | null>(
        ["activity", "today"],
        (old) =>
          old
            ? { ...old, waterMl: newWaterMl }
            : { id: "", date: "", activityLevel: null, steps: null, waterMl: newWaterMl, followedPlan: null, deviationNotes: null },
      );
      return { prev };
    },
    onError: (_err, _newWaterMl, context) => {
      if (context?.prev !== undefined) {
        queryClient.setQueryData(["activity", "today"], context.prev);
      }
      toast.error(t.common.somethingWentWrong);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["activity", "today"] });
    },
  });

  function addGlass() {
    mutation.mutate(waterMl + GLASS_ML);
  }

  function removeGlass() {
    if (waterMl >= GLASS_ML) {
      mutation.mutate(waterMl - GLASS_ML);
    }
  }

  // SVG gauge
  const radius = 36;
  const stroke = 6;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const svgSize = (radius + stroke) * 2;

  return (
    <Card data-testid="water-tracker">
      <CardContent className="flex items-center gap-4 p-3">
        {/* Circular gauge */}
        <div className="relative shrink-0" style={{ width: svgSize, height: svgSize }}>
          <svg width={svgSize} height={svgSize} className="-rotate-90">
            <circle
              cx={radius + stroke}
              cy={radius + stroke}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={stroke}
              className="text-muted/30"
            />
            <circle
              cx={radius + stroke}
              cy={radius + stroke}
              r={radius}
              fill="none"
              stroke="hsl(187, 85%, 53%)"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-300 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-sm font-bold tabular-nums">{glasses}</span>
            <span className="text-[10px] text-muted-foreground">
              / {TARGET_GLASSES}
            </span>
          </div>
        </div>

        {/* Label + buttons */}
        <div className="flex flex-1 items-center justify-between">
          <div>
            <p className="text-sm font-medium">{t.dashboard.water.title}</p>
            <p className="text-xs text-muted-foreground">
              {waterMl}{t.common.ml} / {TARGET_ML}{t.common.ml}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={removeGlass}
              disabled={waterMl < GLASS_ML}
              data-testid="water-minus"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={addGlass}
              data-testid="water-plus"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
