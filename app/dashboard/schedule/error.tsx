"use client";

import { useEffect } from "react";
import EmptyNote from "@/components/shared/empty-note";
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
    <div role="alert" className="px-4.5 lg:px-7.5">
      <EmptyNote
        title="The schedule did not load"
        action={<Button onClick={reset}>Try again</Button>}
      >
        Your saved data is safe. Try again in a moment.
      </EmptyNote>
    </div>
  );
}
