"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

import type { ActionErrorState } from "./use-schedule-action";

export default function ActionError({
  error,
  className,
}: {
  error: ActionErrorState | null;
  className?: string;
}) {
  if (!error) return null;
  return (
    <Alert variant="destructive" className={className}>
      <AlertTitle>Could not save</AlertTitle>
      <AlertDescription>
        <p>{error.message}</p>
        {error.stale ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => window.location.reload()}
          >
            Reload page
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
