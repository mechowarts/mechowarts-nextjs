"use client";

import { useEffect } from "react";
import { sendWaiting } from "./use-answers";

/** A phone can stay on a Wi-Fi without internet and never say so. */
const EVERY = 20_000;

/** Answers given without a connection go as soon as there is one, on any page. */
export default function SendWaiting({ roll }: { roll: string }) {
  useEffect(() => {
    const send = () => {
      if (navigator.onLine) sendWaiting(roll);
    };
    send();
    const timer = window.setInterval(send, EVERY);
    window.addEventListener("online", send);
    document.addEventListener("visibilitychange", send);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("online", send);
      document.removeEventListener("visibilitychange", send);
    };
  }, [roll]);
  return null;
}
