"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Check, Coffee, Timer } from "lucide-react";
import { toast } from "sonner";
import NoticeToast, { slideIn } from "@/components/shared/notice-toast";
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
const TOAST = "focus-timer";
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

  const away = !pathname.startsWith(PAGE);
  useEffect(() => {
    if (!finished || !away) return;
    const dismiss = () => useFocus.setState({ finished: null });
    // The timer page tells the student itself, so only hide the message there.
    let hidden = false;
    slideIn(
      () => (
        <NoticeToast
          icon={finished === "focus" ? Check : Timer}
          {...messages[finished]}
          onDismiss={dismiss}
        >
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
        </NoticeToast>
      ),
      // It waits for an answer, because the student may be looking away.
      {
        id: TOAST,
        duration: Infinity,
        onDismiss: () => {
          if (!hidden) dismiss();
        },
      },
    );
    return () => {
      hidden = true;
      toast.dismiss(TOAST);
    };
  }, [finished, away, setBreak]);
  return null;
}
