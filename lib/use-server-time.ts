"use client";

import { useSyncExternalStore } from "react";

/** How far the server's time is ahead of `performance.now()`. */
export const serverClock = { ahead: -Infinity };

/**
 * The server's time now. `said` is what it was when a page or an answer was
 * written, and that can be long ago: with Back, the router shows a page as it
 * was. Old news only makes the time too early, so the largest one counts.
 */
export function serverTime(said: number) {
  const here = performance.now();
  serverClock.ahead = Math.max(serverClock.ahead, said - here);
  return serverClock.ahead + here;
}

/** Often enough that no second is left out. */
export const tick = (look: () => void) => {
  const timer = setInterval(look, 250);
  return () => clearInterval(timer);
};

/** The server's time, moving on by itself. A phone's own clock can be wrong. */
export const useServerTime = (said: number) =>
  useSyncExternalStore(
    tick,
    () => Math.floor(serverTime(said) / 1000) * 1000,
    () => said,
  );
