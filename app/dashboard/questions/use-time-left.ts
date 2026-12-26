"use client";

import { useEffect, useState } from "react";

/** Counts the seconds of a test down to zero. */
export default function useTimeLeft(seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    // The clock of the phone may change, but this one only goes forward.
    const end = performance.now() + seconds * 1000;
    const timer = setInterval(
      () => setLeft(Math.max(0, Math.round((end - performance.now()) / 1000))),
      1000,
    );
    return () => clearInterval(timer);
  }, [seconds]);
  return left;
}
