"use client";

import { useQuery } from "@tanstack/react-query";
import { X, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { useLocalPhoto } from "@/hooks/useLocalPhoto";
import type { JournalEntry } from "@/lib/types/journal";

interface PhotoCompareSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entries: [JournalEntry, JournalEntry] | null;
}

function ComparePhoto({ entry }: { entry: JournalEntry }) {
  const { t } = useTranslations();
  // Load photo from local IndexedDB
  const { photoUrl: localPhoto, isLoading: localLoading } = useLocalPhoto(entry.id, true);

  // Legacy fallback: fetch from API for entries with base64 stored in DB
  const { data: legacyPhoto, isLoading: legacyLoading } = useQuery<{ photoUrl: string | null }>({
    queryKey: ["journal", "photo", entry.id],
    queryFn: async () => {
      const res = await fetch(`/api/journal/${entry.id}/photo`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    enabled: !localPhoto && !localLoading,
  });

  const photoUrl = localPhoto ?? legacyPhoto?.photoUrl ?? null;
  const isLoading = localLoading || (!localPhoto && legacyLoading);

  const date = new Date(entry.date);
  const formattedDate = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="relative overflow-hidden rounded-xl bg-muted">
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt={`Progress ${formattedDate}`}
          loading="lazy"
          className="h-64 w-full object-cover"
        />
      ) : (
        <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
          {t.common.noData}
        </div>
      )}
      {/* Stats overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
        <p className="text-sm font-medium text-white">{formattedDate}</p>
        <div className="mt-1 flex gap-1.5">
          {entry.weight != null && (
            <Badge className="bg-white/20 text-xs text-white backdrop-blur-sm">
              {entry.weight} {t.common.kg}
            </Badge>
          )}
          {entry.bodyFat != null && (
            <Badge className="bg-white/20 text-xs text-white backdrop-blur-sm">
              {entry.bodyFat}%
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}

export function PhotoCompareSheet({
  open,
  onOpenChange,
  entries,
}: PhotoCompareSheetProps) {
  const { t } = useTranslations();

  if (!entries) return null;

  const [first, second] = entries;

  // Calculate differences
  const weightDiff =
    first.weight != null && second.weight != null
      ? second.weight - first.weight
      : null;
  const bfDiff =
    first.bodyFat != null && second.bodyFat != null
      ? second.bodyFat - first.bodyFat
      : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[95vh] max-w-md overflow-y-auto p-0">
        <DialogTitle className="sr-only">{t.journal.photoCompare.title}</DialogTitle>
        <div className="space-y-1 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">{t.journal.photoCompare.title}</h3>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Photos stacked */}
          <ComparePhoto entry={first} />
          <ComparePhoto entry={second} />

          {/* Difference summary */}
          {(weightDiff !== null || bfDiff !== null) && (
            <div className="rounded-lg bg-muted p-3">
              <p className="text-xs font-medium text-muted-foreground">
                {t.checkin.summary.weightChange}
              </p>
              <div className="mt-1 flex gap-3">
                {weightDiff !== null && (
                  <p className="text-sm">
                    {t.checkin.summary.weightChange}:{" "}
                    <span
                      className={
                        weightDiff < 0 ? "text-emerald-500" : "text-amber-500"
                      }
                    >
                      {weightDiff > 0 ? "+" : ""}
                      {weightDiff.toFixed(1)} {t.common.kg}
                    </span>
                  </p>
                )}
                {bfDiff !== null && (
                  <p className="text-sm">
                    {t.checkin.summary.bodyFatChange}:{" "}
                    <span
                      className={
                        bfDiff < 0 ? "text-emerald-500" : "text-amber-500"
                      }
                    >
                      {bfDiff > 0 ? "+" : ""}
                      {bfDiff.toFixed(1)}%
                    </span>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
