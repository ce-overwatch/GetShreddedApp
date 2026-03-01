"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-4">
      <AlertCircle className="h-8 w-8 text-destructive" />
      <div className="text-center">
        <p className="text-sm font-medium">Something went wrong</p>
        <p className="mt-1 text-xs text-muted-foreground">
          An unexpected error occurred. Please try again.
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={reset}>
        Try Again
      </Button>
    </div>
  );
}
