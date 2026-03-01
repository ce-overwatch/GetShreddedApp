"use client";

import { useQuery } from "@tanstack/react-query";
import { Footprints } from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ActivityLogSheet } from "./ActivityLogSheet";
import type { DailyActivityData } from "@/lib/types/activity";
import { ACTIVITY_LEVEL_OPTIONS } from "@/lib/types/activity";
import { useTranslations } from "@/lib/i18n/useTranslations";

export function ActivityLogCard() {
  const { t } = useTranslations();
  const [sheetOpen, setSheetOpen] = useState(false);

  const { data } = useQuery<DailyActivityData | null>({
    queryKey: ["activity", "today"],
    queryFn: async () => {
      const res = await fetch("/api/activity");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
  });

  const levelLabel = data?.activityLevel
    ? ACTIVITY_LEVEL_OPTIONS.find((o) => o.value === data.activityLevel)?.label
    : null;

  return (
    <>
      <Card
        className="cursor-pointer transition-colors hover:bg-muted/50"
        onClick={() => setSheetOpen(true)}
        data-testid="activity-log-card"
      >
        <CardContent className="flex items-center gap-3 p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/10">
            <Footprints className="h-5 w-5 text-emerald-500" />
          </div>
          <div className="flex-1">
            {levelLabel ? (
              <>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{t.dashboard.activity.title}</p>
                  <Badge variant="secondary" className="text-xs">
                    {levelLabel}
                  </Badge>
                </div>
                {data?.steps != null && (
                  <p className="text-xs text-muted-foreground">
                    {data.steps.toLocaleString()} {t.dashboard.activity.steps.toLowerCase()}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="text-sm font-medium">{t.dashboard.activity.logActivity}</p>
                <p className="text-xs text-muted-foreground">
                  {t.dashboard.activity.activityLevel}
                </p>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <ActivityLogSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        currentLevel={data?.activityLevel}
        currentSteps={data?.steps}
      />
    </>
  );
}
