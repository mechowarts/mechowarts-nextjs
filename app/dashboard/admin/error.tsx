"use client";

import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-[70rem]">
      <EmptyNote
        level="h1"
        title="Administration did not load"
        action={<Button onClick={reset}>Try again</Button>}
      >
        Series, users and roles could not be read just now. Try again in a
        moment.
      </EmptyNote>
    </div>
  );
}
