"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useServerTime } from "@/lib/use-server-time";

/** Loads the page again when something opens or closes, for a tab left open. */
export default function RefreshAt({
  at,
  serverNow,
}: {
  at: number;
  serverNow: number;
}) {
  const router = useRouter();
  const due = useServerTime(serverNow) > at;
  useEffect(() => {
    // Without a connection, a refresh would replace the page with an error.
    const look = () => {
      if (!document.hidden && navigator.onLine) router.refresh();
    };
    if (due) look();
    // A sleeping phone stops the clock, so it looks again when it wakes up.
    document.addEventListener("visibilitychange", look);
    window.addEventListener("online", look);
    return () => {
      document.removeEventListener("visibilitychange", look);
      window.removeEventListener("online", look);
    };
  }, [due, router]);
  return null;
}
