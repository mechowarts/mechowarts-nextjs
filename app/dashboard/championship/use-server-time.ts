"use client";

import { useEffect, useState } from "react";

/** The server's time, moving on by itself. A phone's own clock can be wrong. */
export function useServerTime(serverNow: number) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const from = performance.now();
    const timer = setInterval(
      () => setNow(serverNow + performance.now() - from),
      1000,
    );
    return () => clearInterval(timer);
  }, [serverNow]);
  return now;
}
