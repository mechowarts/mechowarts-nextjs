"use client";

import { useSyncExternalStore } from "react";
import { serverTime, tick } from "@/lib/use-server-time";

const secondsTo = (end: number, now: number) =>
  Math.max(0, Math.ceil((end - now) / 1000));

/** Counts the seconds of a test down to zero. Both times are the server's. */
export default function useTimeLeft(endsAt: number, now: number) {
  return useSyncExternalStore(
    tick,
    () => secondsTo(endsAt, serverTime(now)),
    () => secondsTo(endsAt, now),
  );
}
