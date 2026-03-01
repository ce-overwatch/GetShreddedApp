"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { CheckInForm } from "./CheckInForm";
import { CheckInSummary } from "./CheckInSummary";
import type { CheckInAISummary } from "@/lib/types/check-in";

interface CheckInSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentWeek: number;
}

interface CheckInRecord {
  id: string;
  weekNumber: number;
  weight: number | null;
  bodyFat: number | null;
  nutritionAdherence: number | null;
  trainingAdherence: number | null;
  aiSummary: unknown;
}

export function CheckInSheet({ open, onOpenChange, currentWeek }: CheckInSheetProps) {
  const { t } = useTranslations();
  const [justSubmitted, setJustSubmitted] = useState<{
    aiSummary: CheckInAISummary;
    nutritionAdherence: number;
    trainingAdherence: number;
    currentWeight?: number;
    currentBodyFat?: number;
    previousWeek?: { weight: number | null; bodyFat: number | null; nutritionAdherence: number | null; trainingAdherence: number | null } | null;
  } | null>(null);

  const { data: checkIns, isLoading } = useQuery({
    queryKey: ["check-in"],
    queryFn: async () => {
      const res = await fetch("/api/check-in");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data as CheckInRecord[];
    },
    enabled: open,
  });

  const currentWeekCheckIn = checkIns?.find((c) => c.weekNumber === currentWeek);

  const handleSuccess = (data: unknown) => {
    const d = data as {
      checkIn: { weight: number | null; bodyFat: number | null };
      aiSummary: CheckInAISummary;
      nutritionAdherence: number;
      trainingAdherence: number;
      previousWeek?: { weight: number | null; bodyFat: number | null; nutritionAdherence: number | null; trainingAdherence: number | null } | null;
    };
    setJustSubmitted({
      aiSummary: d.aiSummary,
      nutritionAdherence: d.nutritionAdherence,
      trainingAdherence: d.trainingAdherence,
      currentWeight: d.checkIn.weight ?? undefined,
      currentBodyFat: d.checkIn.bodyFat ?? undefined,
      previousWeek: d.previousWeek,
    });
  };

  return (
    <Sheet open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setJustSubmitted(null); }}>
      <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t.checkin.sheet.title} — {t.common.week} {currentWeek}</SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-6">
          {isLoading ? (
            <div className="flex h-32 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : justSubmitted ? (
            <CheckInSummary
              summary={justSubmitted.aiSummary}
              nutritionAdherence={justSubmitted.nutritionAdherence}
              trainingAdherence={justSubmitted.trainingAdherence}
              currentWeight={justSubmitted.currentWeight}
              currentBodyFat={justSubmitted.currentBodyFat}
              previousWeek={justSubmitted.previousWeek}
            />
          ) : currentWeekCheckIn ? (
            <CheckInSummary
              summary={currentWeekCheckIn.aiSummary as unknown as CheckInAISummary}
              nutritionAdherence={currentWeekCheckIn.nutritionAdherence ?? 0}
              trainingAdherence={currentWeekCheckIn.trainingAdherence ?? 0}
              currentWeight={currentWeekCheckIn.weight ?? undefined}
              currentBodyFat={currentWeekCheckIn.bodyFat ?? undefined}
            />
          ) : (
            <CheckInForm onSuccess={handleSuccess} />
          )}

          {/* Past check-ins timeline */}
          {checkIns && checkIns.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="mb-3 text-sm font-medium">{t.checkin.sheet.title}</h3>
                <div className="space-y-3">
                  {checkIns
                    .filter((c) => c.weekNumber !== currentWeek || currentWeekCheckIn)
                    .sort((a, b) => b.weekNumber - a.weekNumber)
                    .map((c) => (
                      <div
                        key={c.id}
                        className="rounded-md border p-3 text-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{t.common.week} {c.weekNumber}</span>
                          <span className="text-muted-foreground">
                            {c.weight ? `${c.weight} ${t.common.kg}` : ""}{" "}
                            {c.bodyFat ? `· ${c.bodyFat}%` : ""}
                          </span>
                        </div>
                        {c.aiSummary ? (
                          <p className="mt-1 text-muted-foreground">
                            {(() => {
                              const summary = c.aiSummary as unknown as CheckInAISummary;
                              return summary.weekSummary ?? "";
                            })()}
                          </p>
                        ) : null}
                      </div>
                    ))}
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
