"use client";

import { useEffect } from "react";
import { markOnline } from "@/lib/presence/actions";

const INTERVAL = 60_000;

/** Keeps the student online in Chat while a portal tab is on screen. */
export default function Presence() {
  useEffect(() => {
    let last = 0;
    function beat() {
      if (document.hidden || Date.now() - last < INTERVAL / 2) return;
      last = Date.now();
      // A missed beat is harmless: the next one catches up.
      void markOnline().catch(() => {});
    }
    beat();
    const timer = window.setInterval(beat, INTERVAL);
    document.addEventListener("visibilitychange", beat);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", beat);
    };
  }, []);
  return null;
}
