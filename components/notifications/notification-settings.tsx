"use client";

import {
  Bell,
  Check,
  Download,
  LoaderCircle,
  Send,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { pushPublicKey } from "@/lib/pwa/client";
import { cn } from "@/lib/utils";
import type { usePushSettings } from "./use-push-settings";

/** Alerts for when Mechowarts is closed, and installing it as an app. */
export default function NotificationSettings({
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
}: ReturnType<typeof usePushSettings>) {
  const needsIosInstall = ios && !installed && !subscribed;
  return (
    <div className="grid gap-4 p-4">
      <section className="grid gap-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-semibold">
            <Bell className="text-primary size-4" aria-hidden />
            Alerts on this device
          </h3>
          {ready && supported ? (
            <span
              className={cn(
                "text-sm",
                subscribed ? "text-ink font-semibold" : "text-muted-foreground",
              )}
            >
              {subscribed ? "On" : permission === "denied" ? "Blocked" : "Off"}
            </span>
          ) : null}
        </div>
        <p className="text-muted-foreground text-sm leading-relaxed">
          New chat messages and published schedules, even when Mechowarts is
          closed.
        </p>
        {!ready ? (
          <p role="status" className="text-muted-foreground text-sm">
            Checking this browser…
          </p>
        ) : !supported ? (
          <p className="text-muted-foreground text-sm leading-relaxed">
            This browser doesn&apos;t support push notifications.
          </p>
        ) : permission === "denied" ? (
          <p className="text-muted-foreground text-sm leading-relaxed">
            Notifications are blocked for Mechowarts in your browser settings.
          </p>
        ) : needsIosInstall ? (
          <p className="text-muted-foreground text-sm leading-relaxed">
            On iPhone and iPad, add Mechowarts to your Home Screen first, then
            enable notifications inside the installed app.
          </p>
        ) : !pushPublicKey ? (
          <p className="text-muted-foreground text-sm leading-relaxed">
            Push notifications are not available yet.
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
          <p className="text-muted-foreground text-sm">
            Enabled on this device. You can turn it off here at any time.
          </p>
        ) : null}
      </section>
      <section className="grid gap-2 border-t pt-4">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          <Smartphone className="text-primary size-4" aria-hidden />
          Install app
        </h3>
        {installed ? (
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <Check className="text-primary size-4" aria-hidden />
            Mechowarts is installed on this device.
          </p>
        ) : (
          <>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Add Mechowarts to your home screen for a full-screen app with an
              offline fallback.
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
              <p className="text-muted-foreground text-sm">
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
            "rounded-lg border px-3 py-2 text-sm leading-relaxed",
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
  );
}
