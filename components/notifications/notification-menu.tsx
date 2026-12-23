"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  Download,
  LoaderCircle,
  Send,
  Smartphone,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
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
  pushPublicKey,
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

export default function NotificationMenu() {
  const [open, setOpen] = useState(false);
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

  const needsIosInstall = ios && !installed && !subscribed;
  const showDot = ready && subscribed;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="text-muted-foreground hover:bg-accent hover:text-foreground relative flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors"
          title={showDot ? "Notifications enabled" : "Notifications"}
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {showDot ? (
            <span className="bg-primary absolute top-2 right-2 h-1.5 w-1.5 rounded-full" />
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="max-h-[min(80dvh,var(--radix-popover-content-available-height))] w-[min(22rem,calc(100vw-1rem))] gap-0 overflow-y-auto p-0"
      >
        <PopoverHeader className="border-b px-4 py-3">
          <PopoverTitle className="text-sm font-semibold tracking-normal normal-case">
            Notifications &amp; app
          </PopoverTitle>
          <PopoverDescription className="text-xs">
            Alerts for chats, tests and schedules, plus install options.
          </PopoverDescription>
        </PopoverHeader>
        <div className="grid gap-4 p-4">
          <section className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Bell className="text-primary size-4" aria-hidden />
                Push notifications
              </h3>
              {ready && supported ? (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    subscribed
                      ? "bg-secondary text-secondary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {subscribed
                    ? "On"
                    : permission === "denied"
                      ? "Blocked"
                      : "Off"}
                </span>
              ) : null}
            </div>
            <p className="text-muted-foreground text-xs leading-relaxed">
              New chat messages, class tests and published routines.
            </p>
            {!ready ? (
              <p role="status" className="text-muted-foreground text-xs">
                Checking this browser…
              </p>
            ) : !supported ? (
              <p className="text-muted-foreground text-xs leading-relaxed">
                This browser doesn&apos;t support push notifications.
              </p>
            ) : permission === "denied" ? (
              <p className="text-muted-foreground text-xs leading-relaxed">
                Notifications are blocked for Mechowarts in your browser
                settings.
              </p>
            ) : needsIosInstall ? (
              <p className="text-muted-foreground text-xs leading-relaxed">
                On iPhone and iPad, add Mechowarts to your Home Screen first,
                then enable notifications inside the installed app.
              </p>
            ) : !pushPublicKey ? (
              <p className="text-muted-foreground text-xs leading-relaxed">
                Push notifications aren&apos;t configured yet. Add the VAPID
                keys to enable them.
              </p>
            ) : subscribed ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void test()}
                  disabled={!!busy}
                >
                  {busy === "test" ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <Send />
                  )}
                  Send test
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => void disable()}
                  disabled={!!busy}
                >
                  {busy === "disable" ? (
                    <LoaderCircle className="animate-spin" />
                  ) : null}
                  Turn off
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                className="justify-self-start"
                onClick={() => void enable()}
                disabled={!!busy}
              >
                {busy === "enable" ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <Bell />
                )}
                Enable notifications
              </Button>
            )}
            {subscribed ? (
              <p className="text-muted-foreground text-[11px]">
                Enabled on this device. You can turn it off here at any time.
              </p>
            ) : null}
          </section>
          <section className="grid gap-2 border-t pt-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Smartphone className="text-primary size-4" aria-hidden />
              Install app
            </h3>
            {installed ? (
              <p className="text-muted-foreground flex items-center gap-2 text-xs">
                <Check className="text-primary size-4" aria-hidden />
                Mechowarts is installed on this device.
              </p>
            ) : (
              <>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Add Mechowarts to your home screen for a full-screen app with
                  an offline fallback.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="justify-self-start"
                  onClick={() => void install()}
                >
                  <Download />
                  Install app
                </Button>
                {ios ? (
                  <p className="text-muted-foreground text-[11px]">
                    On iPhone or iPad: tap Share, then Add to Home Screen.
                  </p>
                ) : null}
              </>
            )}
          </section>
          {notice ? (
            <p
              role={notice.tone === "error" ? "alert" : "status"}
              className={cn(
                "rounded-lg border px-3 py-2 text-xs leading-relaxed",
                notice.tone === "error"
                  ? "border-destructive/30 text-destructive"
                  : notice.tone === "success"
                    ? "border-primary/25 bg-secondary text-secondary-foreground"
                    : "bg-muted text-muted-foreground",
              )}
            >
              {notice.text}
            </p>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
