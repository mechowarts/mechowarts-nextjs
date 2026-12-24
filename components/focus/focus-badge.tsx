"use client";

import { useEffect, useState } from "react";
import { Pause } from "lucide-react";
import { countdown } from "@/lib/focus/format";
import { useFocus } from "@/lib/focus/store";
import { cn } from "@/lib/utils";

/** The running countdown beside the Practice link. */
export default function FocusBadge() {
  const { session, breakEndsAt } = useFocus();
  const [now, setNow] = useState(0);
  const end = session ? session.endsAt?.getTime() : breakEndsAt;
  useEffect(() => {
    if (!end) return;
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 500);
    const first = setTimeout(tick, 0);
    return () => {
      clearInterval(timer);
      clearTimeout(first);
    };
  }, [end]);
  if (!session && !breakEndsAt) return null;
  if (end && !now) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "flex items-center gap-1 text-xs font-semibold tabular-nums",
        session && end ? "text-primary" : "text-muted-foreground",
      )}
    >
      {!end && <Pause className="size-3" />}
      {countdown(end ? end - now : (session?.pausedMs ?? 0))}
    </span>
  );
}
