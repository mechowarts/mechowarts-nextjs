"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Check, Coffee, Timer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { playChime } from "@/lib/focus/chime";
import { countdown } from "@/lib/focus/format";
import {
  BREAK_MS,
  restoreBreak,
  useFocus,
  useFocusSession,
  type FocusSnapshot,
} from "@/lib/focus/store";

const PAGE = "/dashboard/pomodoro";
const messages = {
  focus: {
    title: "Focus complete",
    body: "Your study time has been recorded.",
  },
  break: { title: "Break over", body: "Ready for another focus session?" },
};

function setTitlePrefix(prefix: string) {
  const title = prefix + document.title.replace(/^\d{2,}:\d{2} · /, "");
  if (title !== document.title) document.title = title;
}

// Uses the permission and service worker from the notifications menu. It never
// asks for permission by itself.
async function notify({ title, body }: { title: string; body: string }) {
  if (
    !document.hidden ||
    typeof Notification === "undefined" ||
    Notification.permission !== "granted"
  )
    return;
  const registration = await navigator.serviceWorker?.getRegistration();
  await registration?.showNotification(title, {
    body,
    icon: "/icons/icon-192.png",
    badge: "/icons/badge-72.png",
    tag: "focus-timer",
    data: { url: PAGE },
  });
}

/** Keeps the timer running, and announced, on every dashboard page. */
export default function FocusClock({ initial }: { initial: FocusSnapshot }) {
  const router = useRouter();
  const pathname = usePathname();
  const session = useFocusSession(initial);
  const { breakEndsAt, finished, sync, setBreak, finish } = useFocus();
  const kind = session ? "focus" : "break";
  const end = session ? session.endsAt?.getTime() : breakEndsAt;

  useEffect(() => sync(initial), [initial, sync]);
  useEffect(restoreBreak, []);
  useEffect(() => {
    if (!end) return;
    const until = end;
    function tick() {
      const left = until - Date.now();
      if (left > 0) return setTitlePrefix(countdown(left) + " · ");
      clearInterval(timer);
      finish(kind);
      playChime();
      notify(messages[kind]).catch(() => {});
      if (kind === "focus") router.refresh();
    }
    const timer = setInterval(tick, 500);
    tick();
    return () => {
      clearInterval(timer);
      setTitlePrefix("");
    };
  }, [end, kind, finish, router]);

  const message =
    finished && !pathname.startsWith(PAGE) ? messages[finished] : null;
  const dismiss = () => useFocus.setState({ finished: null });
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 flex justify-end max-lg:bottom-[calc(4.25rem+env(safe-area-inset-bottom))] sm:inset-x-6"
    >
      {message && (
        <div className="bg-popover text-popover-foreground shadow-overlay motion-safe:animate-in motion-safe:slide-in-from-bottom-4 pointer-events-auto flex w-full max-w-sm flex-col gap-3 rounded-xl border p-4 text-sm">
          <div className="flex items-start gap-3">
            <span className="bg-secondary text-secondary-foreground grid size-9 shrink-0 place-items-center rounded-lg">
              {finished === "focus" ? (
                <Check aria-hidden className="size-4" />
              ) : (
                <Timer aria-hidden className="size-4" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{message.title}</p>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {message.body}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Dismiss"
              onClick={dismiss}
            >
              <X />
            </Button>
          </div>
          <div className="flex gap-2">
            {finished === "focus" && (
              <Button size="sm" onClick={() => setBreak(Date.now() + BREAK_MS)}>
                <Coffee />5 min break
              </Button>
            )}
            <Button
              size="sm"
              variant={finished === "focus" ? "outline" : "default"}
              asChild
            >
              <Link href={PAGE} onClick={dismiss}>
                Open timer
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
