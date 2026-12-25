"use client";

import { useEffect } from "react";
import { NOTIFICATION_EVENT, registerServiceWorker } from "@/lib/pwa/client";

export default function ServiceWorkerManager() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "PUSH_SUBSCRIPTION_CHANGE") {
        window.dispatchEvent(new Event("mechowarts:push-subscription-change"));
      } else if (event.data?.type === "NOTIFICATION") {
        window.dispatchEvent(new Event(NOTIFICATION_EVENT));
      }
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    void registerServiceWorker().catch((error) => {
      console.error(
        "Service worker registration failed:",
        error instanceof Error ? error.message : "unknown error",
      );
    });
    return () => {
      navigator.serviceWorker.removeEventListener("message", onMessage);
    };
  }, []);
  return null;
}
