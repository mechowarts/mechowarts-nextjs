"use client";

import { useEffect, useState } from "react";

function formatRemaining(milliseconds: number) {
  const totalMinutes = Math.max(0, Math.floor(milliseconds / 60_000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export default function Countdown({
  startMs,
  endMs,
  serverNowMs,
}: {
  startMs: number;
  endMs: number;
  serverNowMs: number;
}) {
  const [now, setNow] = useState(serverNowMs);

  useEffect(() => {
    const offset = Date.now() - serverNowMs;
    const tick = () => setNow(serverNowMs + (Date.now() - offset));
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, [serverNowMs]);

  if (now >= endMs) {
    return <span className="text-muted-foreground text-sm">Ended</span>;
  }
  if (now >= startMs) {
    return (
      <span className="text-primary text-sm font-semibold">
        In progress · ends in {formatRemaining(endMs - now)}
      </span>
    );
  }
  return (
    <span className="text-foreground text-sm font-semibold">
      Starts in {formatRemaining(startMs - now)}
    </span>
  );
}
