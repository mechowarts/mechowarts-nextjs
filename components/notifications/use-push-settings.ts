"use client";

import { useEffect, useState } from "react";
import {
  removePushSubscription,
  savePushSubscription,
  sendTestNotification,
} from "@/lib/notifications/actions";
import {
  existingPushSubscription,
  getOrCreatePushSubscription,
  isIos,
  isStandalone,
  pushSupported,
  serializePushSubscription,
} from "@/lib/pwa/client";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type Notice = { tone: "info" | "error" | "success"; text: string };

async function syncExistingPush() {
  const subscription = await existingPushSubscription();
  if (!subscription) return { subscribed: false };
  const payload = serializePushSubscription(subscription);
  if (!payload) return { subscribed: false };
  const result = await savePushSubscription(payload);
  if (!result.ok) {
    return {
      subscribed: false,
      error: result.error || "Couldn't sync notifications.",
    };
  }
  return { subscribed: true };
}

/**
 * Alerts from the device itself, and installing the app. The bell keeps this
 * running so the browser's one install offer is not missed.
 */
export function usePushSettings() {
  const [ready, setReady] = useState(false);
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] =
    useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState<"enable" | "disable" | "test" | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const supportedNow = pushSupported();

    const onInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    const media = window.matchMedia?.("(display-mode: standalone)");
    const onMediaChange = () => setInstalled(isStandalone());

    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    media?.addEventListener?.("change", onMediaChange);

    const sync = () => {
      void syncExistingPush()
        .then((result) => {
          if (cancelled) return;
          setSubscribed(result.subscribed);
          if (result.subscribed) setPermission("granted");
          if (result.error) {
            setNotice({ tone: "error", text: result.error });
          }
        })
        .catch(() => {
          if (!cancelled) setSubscribed(false);
        });
    };
    const onSubscriptionChange = () => {
      if (supportedNow && Notification.permission === "granted") sync();
    };

    window.addEventListener(
      "mechowarts:push-subscription-change",
      onSubscriptionChange,
    );

    queueMicrotask(() => {
      if (cancelled) return;
      setSupported(supportedNow);
      setIos(isIos());
      setInstalled(isStandalone());
      if (supportedNow) setPermission(Notification.permission);
      setReady(true);
      if (supportedNow && Notification.permission === "granted") sync();
    });

    return () => {
      cancelled = true;
      window.removeEventListener("beforeinstallprompt", onInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener(
        "mechowarts:push-subscription-change",
        onSubscriptionChange,
      );
      media?.removeEventListener?.("change", onMediaChange);
    };
  }, []);

  async function enable() {
    setBusy("enable");
    setNotice(null);
    let created: PushSubscription | null = null;
    try {
      let currentPermission = Notification.permission;
      if (currentPermission !== "granted") {
        currentPermission = await Notification.requestPermission();
        setPermission(currentPermission);
      }
      if (currentPermission !== "granted") {
        setNotice(
          currentPermission === "denied"
            ? {
                tone: "error",
                text: "Notifications are blocked. Allow them in your browser settings.",
              }
            : {
                tone: "info",
                text: "Notification permission was not granted.",
              },
        );
        return;
      }
      const hadSubscription = await existingPushSubscription().catch(
        () => null,
      );
      const subscription = await getOrCreatePushSubscription();
      if (!hadSubscription) created = subscription;
      const payload = serializePushSubscription(subscription);
      if (!payload) {
        throw new Error("This browser didn't return a complete subscription.");
      }
      const result = await savePushSubscription(payload);
      if (!result.ok) {
        throw new Error(result.error || "Couldn't save notifications.");
      }
      setSubscribed(true);
      setNotice({
        tone: "success",
        text: "Notifications enabled on this device.",
      });
    } catch (error) {
      if (created) await created.unsubscribe().catch(() => {});
      setNotice({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Couldn't enable notifications. Please try again.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function disable() {
    setBusy("disable");
    setNotice(null);
    try {
      const subscription = await existingPushSubscription().catch(() => null);
      if (subscription) {
        const payload = serializePushSubscription(subscription);
        if (payload) {
          const result = await removePushSubscription({
            endpoint: payload.endpoint,
          });
          if (!result.ok) {
            throw new Error(result.error || "Couldn't update notifications.");
          }
        }
        await subscription.unsubscribe().catch(() => {});
      }
      setSubscribed(false);
      setNotice({
        tone: "info",
        text: "Notifications turned off on this device.",
      });
    } catch (error) {
      setNotice({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Couldn't turn off notifications. Please try again.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function test() {
    setBusy("test");
    setNotice(null);
    try {
      const result = await sendTestNotification();
      if (!result.ok) {
        setNotice({ tone: "error", text: result.error });
        return;
      }
      setNotice({
        tone: "success",
        text:
          result.sent > 1
            ? `Test notification sent to ${result.sent} devices.`
            : "Test notification sent.",
      });
    } catch {
      setNotice({
        tone: "error",
        text: "Couldn't send a test notification. Please try again.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function install() {
    setNotice(null);
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstallPrompt(null);
        setNotice({
          tone: "success",
          text: "Mechowarts is being installed on this device.",
        });
      } else {
        setNotice({
          tone: "info",
          text: "Install dismissed. You can install later from your browser menu.",
        });
      }
      return;
    }
    setNotice({
      tone: "info",
      text: ios
        ? "On iPhone or iPad, tap Share, then Add to Home Screen."
        : "Open your browser menu and choose Install app or Add to Home screen.",
    });
  }

  return {
    ready,
    supported,
    permission,
    subscribed,
    busy,
    notice,
    installed,
    ios,
    enable,
    disable,
    test,
    install,
  };
}
