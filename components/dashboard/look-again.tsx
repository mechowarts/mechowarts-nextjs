"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const EVERY = 20_000;

/** Asks the server again while someone waits on this page and looks at it. */
export default function LookAgain() {
  const router = useRouter();
  useEffect(() => {
    let last = Date.now();
    const look = () => {
      if (document.hidden || Date.now() - last < EVERY - 1000) return;
      last = Date.now();
      router.refresh();
    };
    const timer = window.setInterval(look, EVERY);
    document.addEventListener("visibilitychange", look);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
    };
  }, [router]);
  return null;
}
