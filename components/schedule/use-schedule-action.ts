"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { ActionResult } from "@/lib/schedule/types";

export interface ActionErrorState {
  message: string;
  stale?: boolean;
}

export function useScheduleAction(
  /** What was tried, like the fields of a form. An error goes once it changes. */
  tried?: string,
) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<
    (ActionErrorState & { tried?: string }) | null
  >(null);
  const setError = (error: ActionErrorState | null) =>
    setFailure(error && { ...error, tried });
  const error =
    failure && (failure.stale || failure.tried === tried) ? failure : null;

  const run = async <T>(
    action: () => Promise<ActionResult<T>>,
    onSuccess?: (data: T | undefined) => void,
  ) => {
    setError(null);
    setPending(true);
    try {
      const result = await action();
      if (!result.ok) {
        setError({
          message: result.error ?? "Something went wrong. Please try again.",
          stale: result.stale,
        });
        return false;
      }
      // Next is still busy with the action itself here. A refresh now would
      // wait, and a page that opens next would show its old copy.
      await new Promise((done) => setTimeout(done));
      router.refresh();
      onSuccess?.(result.data);
      return true;
    } catch {
      setError({
        message:
          "We could not reach the server. Check your connection and try again.",
      });
      return false;
    } finally {
      setPending(false);
    }
  };

  return { pending, error, setError, run };
}
