"use client";

import { RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";

export function OfflineSyncBanner() {
  const { pendingCount, isSyncing, sync } = useOfflineQueue();

  if (pendingCount === 0 && !isSyncing) return null;

  return (
    <div
      className="mx-auto flex max-w-lg items-center justify-between bg-amber-100 px-4 py-2 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"
      role="status"
      data-testid="offline-sync-banner"
    >
      <span className="text-xs font-medium">
        {isSyncing
          ? "Syncing changes..."
          : `${pendingCount} change${pendingCount !== 1 ? "s" : ""} pending sync`}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 text-amber-900 hover:text-amber-800 dark:text-amber-200 dark:hover:text-amber-100"
        onClick={sync}
        disabled={isSyncing}
        aria-label="Sync pending changes"
      >
        {isSyncing ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <RefreshCw className="h-3.5 w-3.5" />
        )}
      </Button>
    </div>
  );
}
