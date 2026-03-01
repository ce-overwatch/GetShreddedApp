"use client";

import { useQuery } from "@tanstack/react-query";
import { ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { useLocalPhoto } from "@/hooks/useLocalPhoto";
import type { JournalEntry } from "@/lib/types/journal";

interface JournalEntryCardProps {
  entry: JournalEntry;
  compareMode: boolean;
  selected: boolean;
  onSelect: () => void;
}

export function JournalEntryCard({
  entry,
  compareMode,
  selected,
  onSelect,
}: JournalEntryCardProps) {
  const { t } = useTranslations();
  // Load photo from local IndexedDB
  const { photoUrl: localPhoto } = useLocalPhoto(entry.id, entry.hasPhoto);

  // Legacy fallback: fetch from API for entries with base64 stored in DB
  const { data: legacyPhoto } = useQuery<{ photoUrl: string | null }>({
    queryKey: ["journal", "photo", entry.id],
    queryFn: async () => {
      const res = await fetch(`/api/journal/${entry.id}/photo`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    enabled: entry.hasPhoto && !localPhoto,
  });

  const photoUrl = localPhoto ?? legacyPhoto?.photoUrl ?? null;

  const date = new Date(entry.date);
  const formattedDate = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <button
      type="button"
      onClick={compareMode ? onSelect : undefined}
      className={cn(
        "flex w-full gap-3 rounded-lg border p-3 text-left transition-colors",
        compareMode && "cursor-pointer hover:bg-muted/50",
        selected && "border-primary bg-primary/5",
        !compareMode && "cursor-default"
      )}
      data-testid={`journal-entry-${entry.id}`}
    >
      {/* Photo thumbnail */}
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt={`Progress photo from ${formattedDate}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <ImageIcon className="h-6 w-6 text-muted-foreground/50" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 space-y-1">
        <p className="text-sm font-medium">{formattedDate}</p>
        <div className="flex flex-wrap gap-1.5">
          {entry.weight != null && (
            <Badge variant="secondary" className="text-xs">
              {entry.weight} {t.common.kg}
            </Badge>
          )}
          {entry.bodyFat != null && (
            <Badge variant="secondary" className="text-xs">
              {entry.bodyFat}%
            </Badge>
          )}
          {entry.waist != null && (
            <Badge variant="outline" className="text-xs">
              {t.checkin.form.waist} {entry.waist}{t.common.cm}
            </Badge>
          )}
          {entry.chest != null && (
            <Badge variant="outline" className="text-xs">
              {t.checkin.form.chest} {entry.chest}{t.common.cm}
            </Badge>
          )}
          {entry.arms != null && (
            <Badge variant="outline" className="text-xs">
              {t.checkin.form.arms} {entry.arms}{t.common.cm}
            </Badge>
          )}
        </div>
      </div>

      {/* Compare selection indicator */}
      {compareMode && (
        <div
          className={cn(
            "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
            selected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-muted-foreground/30"
          )}
        >
          {selected && <span className="text-xs font-bold">&#10003;</span>}
        </div>
      )}
    </button>
  );
}
