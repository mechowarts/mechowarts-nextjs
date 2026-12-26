"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { saveAnswers } from "@/lib/championship/actions";

/** How long to wait before sending again without a connection. */
const RETRY_MS = 4000;
const KEY = "championship-answers";
type Sent = [n: number, answer: string][];

/** Answers of this paper that never left the device, also after a reload. */
export function readUnsent(day: string, roll: string): Sent {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return kept?.day === day && kept.roll === roll && Array.isArray(kept.sent)
      ? kept.sent
      : [];
  } catch {
    return [];
  }
}
function keepUnsent(day: string, roll: string, sent: Sent) {
  try {
    if (sent.length)
      localStorage.setItem(KEY, JSON.stringify({ day, roll, sent }));
    else localStorage.removeItem(KEY);
  } catch {
    // The browser stores nothing. The answers are still on the page.
  }
}

/**
 * The answers of a running paper. Each is sent at once. Without a connection
 * they wait here and are sent again until they arrive.
 */
export default function useAnswers({
  day,
  roll,
  seconds,
  saved,
  unsent,
  onClosed,
}: {
  day: string;
  roll: string;
  /** What the server says is left. */
  seconds: number;
  saved: Sent;
  unsent: Sent;
  /** The time is up, or the paper was handed in on another device. */
  onClosed: (lost: number) => void;
}) {
  const [answers, setAnswers] = useState(
    () => new Map<number, string>([...saved, ...unsent]),
  );
  const waiting = useRef(new Map<number, string>(unsent));
  const sending = useRef<Promise<boolean>>(undefined);
  const [stuck, setStuck] = useState(false);
  const [left, setLeft] = useState(seconds);
  const list = () => [...waiting.current];

  /** Whether everything arrived. */
  async function sendAll() {
    do {
      const batch = list();
      let result;
      try {
        result = await saveAnswers({ day, answers: batch });
      } catch {
        result = null;
      }
      if (result?.ok) {
        // One that changed again meanwhile goes with the next batch.
        for (const [n, answer] of batch)
          if (waiting.current.get(n) === answer) waiting.current.delete(n);
        keepUnsent(day, roll, list());
        setStuck(false);
        if (result.data) setLeft(result.data.secondsLeft);
      } else if (result?.stale) {
        keepUnsent(day, roll, []);
        const lost = waiting.current.size;
        waiting.current.clear();
        onClosed(lost);
        return false;
      } else {
        setStuck(true);
        return false;
      }
    } while (waiting.current.size);
    return true;
  }
  /** Sends what waits, one batch after another so an old one can't come last. */
  function send(always = false) {
    if (!sending.current && (always || waiting.current.size))
      sending.current = sendAll().finally(() => {
        sending.current = undefined;
      });
    return sending.current;
  }
  const sendAgain = useEffectEvent(() => void send());
  const look = useEffectEvent(() => {
    if (!document.hidden) void send(true);
  });

  useEffect(() => {
    sendAgain();
    const again = () => sendAgain();
    window.addEventListener("online", again);
    // A sleeping phone stops the clock, so it asks for the time when it wakes.
    const wake = () => look();
    document.addEventListener("visibilitychange", wake);
    return () => {
      window.removeEventListener("online", again);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);
  useEffect(() => {
    if (!stuck) return;
    const timer = setInterval(() => sendAgain(), RETRY_MS);
    return () => clearInterval(timer);
  }, [stuck]);

  return {
    answers,
    stuck,
    seconds: left,
    answer(n: number, value: string) {
      setAnswers((all) => new Map(all).set(n, value));
      waiting.current.set(n, value);
      keepUnsent(day, roll, list());
      void send();
    },
    /** What has not arrived yet, once whatever is on its way has. */
    async rest() {
      await sending.current;
      return list();
    },
    /** The server has everything now. */
    done() {
      waiting.current.clear();
      keepUnsent(day, roll, []);
    },
    send,
  };
}
