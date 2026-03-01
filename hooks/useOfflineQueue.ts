"use client";

import { useState, useEffect, useCallback } from "react";
import { getQueueCount, dequeueAll } from "@/lib/utils/offline-queue";

export function useOfflineQueue() {
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  const refreshCount = useCallback(async () => {
    try {
      const count = await getQueueCount();
      setPendingCount(count);
    } catch {
      // IndexedDB not available (SSR or unsupported browser)
    }
  }, []);

  const sync = useCallback(async () => {
    setIsSyncing(true);
    try {
      await dequeueAll();
      const count = await getQueueCount();
      setPendingCount(count);
    } catch {
      // Sync failed, count stays as-is
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    refreshCount();

    const handleOnline = () => {
      sync();
    };

    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [refreshCount, sync]);

  // Refresh count periodically in case SW enqueues items
  useEffect(() => {
    const interval = setInterval(refreshCount, 5000);
    return () => clearInterval(interval);
  }, [refreshCount]);

  return { pendingCount, isSyncing, sync };
}
