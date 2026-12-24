"use client";

import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-[70rem]">
      <EmptyNote
        level="h1"
        title="This page did not load"
        action={<Button onClick={reset}>Try again</Button>}
      >
        Check your connection and try again. The menu still works, so you can
        also open another page.
      </EmptyNote>
    </div>
  );
}
