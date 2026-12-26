"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import SignInAgain from "@/components/shared/sign-in-again";
import { Button } from "@/components/ui/button";

import type { ActionErrorState } from "./use-schedule-action";

/**
 * Says what went wrong, without a title that could be wrong. When somebody
 * changed the same thing meanwhile, its button brings their version and
 * leaves what was typed where it is.
 */
export default function ActionError({
  error,
  className,
}: {
  error: ActionErrorState | null;
  className?: string;
}) {
  const router = useRouter();
  const [loading, load] = useTransition();
  const [loaded, setLoaded] = useState<ActionErrorState | null>(null);
  if (!error) return null;
  const latest = loaded === error && !loading;
  return (
    <Alert variant="destructive" className={className}>
      <AlertDescription>
        <p>
          {latest
            ? "The latest version is loaded. Check it and try again."
            : error.message}
        </p>
        <SignInAgain message={error.message} />
        {error.stale && !latest ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-foreground"
            disabled={loading}
            onClick={() => {
              setLoaded(error);
              load(() => router.refresh());
            }}
          >
            {loading ? "Loading…" : "Load the latest"}
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
