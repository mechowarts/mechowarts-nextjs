"use client";

import { useEffect } from "react";
import { RefreshCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ScheduleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Schedule page failed:", error.message);
  }, [error]);

  return (
    <div className="border-destructive/30 bg-card rounded-xl border p-8 text-center">
      <h2 className="text-foreground text-lg font-semibold">
        We could not load the schedule
      </h2>
      <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
        The database may be temporarily unavailable. Your saved data is safe.
        Try again, and if the problem continues, contact the schedule
        administrator.
      </p>
      <Button type="button" className="mt-4" onClick={reset}>
        <RefreshCcw className="h-4 w-4" aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}
