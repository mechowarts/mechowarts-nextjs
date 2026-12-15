"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { ActionResult } from "@/lib/schedule/types";

export interface ActionErrorState {
  message: string;
  stale?: boolean;
}

export function useScheduleAction() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ActionErrorState | null>(null);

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
