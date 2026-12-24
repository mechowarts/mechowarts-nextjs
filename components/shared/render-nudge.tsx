"use client";

import { useEffect, useState } from "react";

// Each try can reveal only part of a large page, so there are several.
const DELAYS = [100, 250, 500, 800, 1200, 1700, 2300, 3000, 4000, 6000];

/**
 * Works around a React bug in Next 16.2, fixed in Next 16.3: when a response
 * becomes ready in the middle of a render, React can miss it. The new page or
 * the refreshed data then stays hidden until something else on screen changes.
 * This component is that something else. Delete it after upgrading Next.
 */
export default function RenderNudge() {
  const [, nudge] = useState(0);
  useEffect(() => {
    let timers: number[] = [];
    const clear = () => timers.forEach((timer) => clearTimeout(timer));
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries() as PerformanceResourceTiming[];
      if (!entries.some((entry) => entry.initiatorType === "fetch")) return;
      clear();
      timers = DELAYS.map((delay) =>
        window.setTimeout(() => nudge((count) => count + 1), delay),
      );
    });
    observer.observe({ type: "resource" });
    return () => {
      observer.disconnect();
      clear();
    };
  }, []);
  return null;
}
