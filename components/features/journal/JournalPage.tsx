"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus, GitCompare, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { JournalEntryCard } from "./JournalEntryCard";
import { JournalEntrySheet } from "./JournalEntrySheet";
import { PhotoCompareSheet } from "./PhotoCompareSheet";
import type { JournalEntry } from "@/lib/types/journal";

export function JournalPage() {
  const { t } = useTranslations();
  const [entrySheetOpen, setEntrySheetOpen] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const { data: entries, isLoading } = useQuery<JournalEntry[]>({
    queryKey: ["journal"],
    queryFn: async () => {
      const res = await fetch("/api/journal");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
  });

  const photoEntries = entries?.filter((e) => e.hasPhoto) ?? [];
  const canCompare = photoEntries.length >= 2;

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((i) => i !== id);
      }
      if (prev.length >= 2) {
        return [prev[1], id];
      }
      return [...prev, id];
    });
  }

  function handleCompare() {
    if (selectedIds.length === 2) {
      setCompareOpen(true);
    }
  }

  function exitCompareMode() {
    setCompareMode(false);
    setSelectedIds([]);
  }

  const compareEntries =
    selectedIds.length === 2
      ? ([
          entries?.find((e) => e.id === selectedIds[0]),
          entries?.find((e) => e.id === selectedIds[1]),
        ].filter(Boolean) as [JournalEntry, JournalEntry])
      : null;

  return (
    <div className="space-y-4" data-testid="journal-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{t.journal.title}</h1>
        <div className="flex items-center gap-2">
          {compareMode ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={exitCompareMode}
              >
                {t.common.cancel}
              </Button>
              <Button
                size="sm"
                onClick={handleCompare}
                disabled={selectedIds.length !== 2}
                data-testid="journal-compare-confirm"
              >
                {t.journal.photoCompare.title} ({selectedIds.length}/2)
              </Button>
            </>
          ) : (
            <>
              {canCompare && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCompareMode(true)}
                  data-testid="journal-compare-btn"
                >
                  <GitCompare className="mr-1.5 h-4 w-4" />
                  {t.journal.photoCompare.title}
                </Button>
              )}
              <Button
                size="sm"
                onClick={() => setEntrySheetOpen(true)}
                data-testid="journal-add-btn"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                {t.journal.addEntry}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl border p-3">
              <Skeleton className="h-16 w-16 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-40" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      ) : !entries?.length ? (
        <div className="flex h-48 flex-col items-center justify-center gap-3 text-center">
          <BookOpen className="h-10 w-10 text-muted-foreground/40" />
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {t.journal.noEntries}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setEntrySheetOpen(true)}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            {t.journal.addEntry}
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry) => (
            <JournalEntryCard
              key={entry.id}
              entry={entry}
              compareMode={compareMode}
              selected={selectedIds.includes(entry.id)}
              onSelect={() => toggleSelect(entry.id)}
            />
          ))}
        </div>
      )}

      <JournalEntrySheet
        open={entrySheetOpen}
        onOpenChange={setEntrySheetOpen}
      />

      <PhotoCompareSheet
        open={compareOpen}
        onOpenChange={(open) => {
          setCompareOpen(open);
          if (!open) exitCompareMode();
        }}
        entries={compareEntries}
      />
    </div>
  );
}
