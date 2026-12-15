"use client";

import { RefreshCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div className="border-destructive/30 bg-card rounded-xl border p-8 text-center">
      <h2 className="text-foreground text-lg font-semibold">
        Administration could not load
      </h2>
      <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
        Series and representative data could not be read right now. Try again in
        a moment.
      </p>
      <Button type="button" className="mt-4" onClick={reset}>
        <RefreshCcw className="h-4 w-4" aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}
