"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Beef,
  Dumbbell,
  Droplets,
  Flame,
  Footprints,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { DailyBadgesData } from "@/lib/types/badges";
import { useTranslations } from "@/lib/i18n/useTranslations";

const ICON_MAP: Record<string, React.ElementType> = {
  utensils: UtensilsCrossed,
  beef: Beef,
  dumbbell: Dumbbell,
  droplets: Droplets,
  footprints: Footprints,
};

export function DailyBadges() {
  const { t } = useTranslations();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<DailyBadgesData>({
    queryKey: ["badges", "today"],
    queryFn: async () => {
      const res = await fetch("/api/badges/today");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
  });

  const noteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/badges/today?note=true");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data as DailyBadgesData;
    },
    onSuccess: (noteData) => {
      queryClient.setQueryData<DailyBadgesData>(["badges", "today"], (old) =>
        old ? { ...old, coachingNote: noteData.coachingNote } : noteData
      );
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="space-y-3 p-3">
          <Skeleton className="h-4 w-28" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-7 w-24 rounded-full" />
            ))}
          </div>
          <Skeleton className="h-3 w-32" />
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-4">
          <p className="text-sm text-muted-foreground">{t.common.somethingWentWrong}</p>
        </CardContent>
      </Card>
    );
  }

  const { badges, streak, coachingNote } = data;
  const earnedCount = badges.filter((b) => b.earned).length;

  return (
    <Card data-testid="daily-badges">
      <CardContent className="space-y-3 p-3">
        {/* Header with streak */}
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">{t.dashboard.badges.title}</p>
          {streak > 0 && (
            <div className="flex items-center gap-1 text-sm font-medium text-orange-500">
              <Flame className="h-4 w-4" />
              <span className="tabular-nums">{streak} {t.common.day.toLowerCase()}{streak !== 1 ? "s" : ""}</span>
            </div>
          )}
        </div>

        {/* Badge pills */}
        <ul className="flex flex-wrap gap-2" aria-label="Daily achievement badges">
          {badges.map((badge) => {
            const Icon = ICON_MAP[badge.icon] || Sparkles;
            return (
              <li
                key={badge.id}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                  badge.earned
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
                title={badge.description}
                aria-label={`${badge.label}: ${badge.earned ? "earned" : "not earned"}`}
              >
                <Icon className="h-3 w-3" aria-hidden="true" />
                {badge.label}
              </li>
            );
          })}
        </ul>

        {/* Progress summary */}
        <p className="text-xs text-muted-foreground">
          {earnedCount} {t.common.of} {badges.length} {t.common.today.toLowerCase()}
        </p>

        {/* Energy Balance */}
        {data.energyBalance && (
          <div className="flex items-center justify-between rounded-md bg-muted/50 px-2.5 py-1.5">
            <div>
              <p
                className={`text-sm font-semibold ${
                  data.energyBalance.isDeficit
                    ? "text-green-600 dark:text-green-400"
                    : "text-amber-600 dark:text-amber-400"
                }`}
              >
                {t.dashboard.recap.estimatedBalance}: {data.energyBalance.balance > 0 ? "+" : ""}
                {data.energyBalance.balance} {t.common.kcal}
                {data.energyBalance.isDeficit ? " (deficit)" : " (surplus)"}
              </p>
            </div>
            <p className="text-[10px] text-muted-foreground">
              TDEE ~{data.energyBalance.tdee.toLocaleString()} {t.common.kcal}
            </p>
          </div>
        )}

        {/* AI Coaching Note */}
        {coachingNote ? (
          <div className="rounded-md bg-muted/50 p-2.5">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed">{coachingNote}</p>
            </div>
          </div>
        ) : (
          !noteMutation.isSuccess && earnedCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-full text-xs"
              onClick={() => noteMutation.mutate()}
              disabled={noteMutation.isPending}
            >
              <Sparkles className="mr-1 h-3 w-3" />
              {t.dashboard.recap.coachNote}
            </Button>
          )
        )}
      </CardContent>
    </Card>
  );
}
