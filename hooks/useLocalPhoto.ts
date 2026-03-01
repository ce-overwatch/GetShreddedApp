"use client";

import { useEffect, useState } from "react";
import { getPhoto } from "@/lib/utils/photo-store";

interface PhotoResult {
  entryId: string;
  photoUrl: string | null;
}

export function useLocalPhoto(entryId: string, enabled: boolean) {
  const [result, setResult] = useState<PhotoResult | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    getPhoto(entryId).then(
      (url) => {
        if (!cancelled) setResult({ entryId, photoUrl: url });
      },
      () => {
        if (!cancelled) setResult({ entryId, photoUrl: null });
      }
    );

    return () => {
      cancelled = true;
    };
  }, [entryId, enabled]);

  if (!enabled) {
    return { photoUrl: null, isLoading: false };
  }

  // Still loading if we haven't resolved for this specific entry
  const isLoading = !result || result.entryId !== entryId;

  return { photoUrl: result?.entryId === entryId ? result.photoUrl : null, isLoading };
}
