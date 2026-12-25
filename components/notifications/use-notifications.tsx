"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef } from "react";
import { Bell, CircleAlert, Undo2 } from "lucide-react";
import { toast } from "sonner";
import type { NotificationFeed } from "@/app/api/notifications/route";
import NoticeToast from "@/components/shared/notice-toast";
import { Button } from "@/components/ui/button";
import { useChatRead } from "@/lib/chat/read";
import { updateNotifications } from "@/lib/notifications/actions";
import type { Note } from "@/lib/notifications/feed";
import { NOTIFICATION_EVENT } from "@/lib/pwa/client";
import { recordAttendance } from "@/lib/schedule/attendance-action";
import { NoteAction, noteIcons, type NoteHandlers } from "./notification-item";

const KEY = ["notifications"];
const CHECK_EVERY = 60_000;
const SHOW_FOR = 8_000;
// More than this at once becomes a single toast.
const MOST_TOASTS = 2;

async function load({ signal }: { signal: AbortSignal }) {
  const response = await fetch("/api/notifications", { signal });
  if (!response.ok) throw new Error("Notifications could not be loaded.");
  return (await response.json()) as NotificationFeed;
}

// A newer message in the same conversation replaces the older toast.
const toastId = (note: Note) =>
  note.chat ? "chat:" + note.chat.thread : note.key;

/**
 * The student's notifications, kept fresh while the tab is on screen. Anything
 * that arrives after the page opened also slides in as a toast.
 */
export function useNotifications({
  menuOpen,
  openMenu,
  onOpen,
  addMarks,
}: {
  menuOpen: boolean;
  openMenu: () => void;
  onOpen: (href: string) => void;
  addMarks: (note: Note) => void;
}) {
  const client = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const query = useQuery({
    queryKey: KEY,
    queryFn: load,
    refetchInterval: CHECK_EVERY,
    refetchOnWindowFocus: "always",
    retry: 1,
  });
  const { data } = query;

  async function change(
    notes: Note[],
    state: "read" | "cleared" | "unread",
    keepToast = false,
  ): Promise<boolean> {
    if (!notes.length) return true;
    const keys = new Set(notes.map((note) => note.key));
    // An answer that is on its way would bring back the old state.
    await client.cancelQueries({ queryKey: KEY });
    client.setQueryData<NotificationFeed>(
      KEY,
      (feed) =>
        feed && {
          ...feed,
          notes:
            state === "cleared"
              ? feed.notes.filter((note) => !keys.has(note.key))
              : feed.notes.map((note) =>
                  keys.has(note.key)
                    ? { ...note, read: state === "read" }
                    : note,
                ),
        },
    );
    if (state !== "unread" && !keepToast)
      for (const note of notes) toast.dismiss(toastId(note));
    const result = await updateNotifications({
      keys: [...keys],
      state,
    }).catch(() => ({
      ok: false,
      error: "Couldn't update notifications. Check your connection.",
    }));
    if (result.ok) {
      await client.cancelQueries({ queryKey: KEY });
      return true;
    }
    showError(result.error ?? "Couldn't update notifications.");
    void client.invalidateQueries({ queryKey: KEY });
    return false;
  }

  async function clear(notes: Note[]) {
    if (!(await change(notes, "cleared"))) return;
    const id = "cleared";
    toast.custom(
      () => (
        <NoticeToast
          icon={Bell}
          title={
            notes.length === 1
              ? "Notification cleared"
              : notes.length + " notifications cleared"
          }
          onDismiss={() => toast.dismiss(id)}
        >
          <Button
            variant="outline"
            size="xs"
            onClick={async () => {
              toast.dismiss(id);
              await client.cancelQueries({ queryKey: KEY });
              client.setQueryData<NotificationFeed>(
                KEY,
                (feed) =>
                  feed && {
                    ...feed,
                    notes: [...feed.notes, ...notes].sort(
                      (a, b) => b.at - a.at,
                    ),
                  },
              );
              await change(
                notes.filter((note) => note.read),
                "read",
              );
              await change(
                notes.filter((note) => !note.read),
                "unread",
              );
              await client.invalidateQueries({ queryKey: KEY });
            }}
          >
            <Undo2 />
            Undo
          </Button>
        </NoticeToast>
      ),
      { id, duration: SHOW_FOR },
    );
  }

  const on: NoteHandlers = {
    open: (note) => {
      void change([note], "read");
      onOpen(note.href);
    },
    addMarks,
    switchAttendance: async (note) => {
      const { action } = note;
      if (action.type !== "attendance") return null;
      const { semesterId, courseId, occurrence, absent } = action;
      try {
        const result = await recordAttendance({
          semesterId,
          courseId,
          occurrence,
          // Nothing is stored for a class the student attended.
          present: absent ? null : false,
        });
        if (!result.ok) return result.error ?? "Couldn't save attendance.";
      } catch {
        return "Couldn't save attendance. Check your connection.";
      }
      const toasted = toast
        .getToasts()
        .some((item) => item.id === toastId(note));
      await saved(note, true);
      const fresh = client
        .getQueryData<NotificationFeed>(KEY)
        ?.notes.find((item) => item.key === note.key);
      if (toasted && fresh) show(fresh);
      return null;
    },
  };

  /** Something the notification asked for is done, here or on its page. */
  async function saved(note: Note, keepToast = false) {
    router.refresh();
    await change([note], "read", keepToast);
    await client.invalidateQueries({ queryKey: KEY });
  }

  function show(note: Note) {
    const id = toastId(note);
    toast.custom(
      () => (
        <NoticeToast
          icon={noteIcons[note.kind]}
          title={note.title}
          body={note.body}
          onDismiss={() => toast.dismiss(id)}
        >
          <NoteAction note={note} on={on} />
        </NoticeToast>
      ),
      { id, duration: SHOW_FOR },
    );
  }

  const seen = useRef<Set<string> | null>(null);
  const announce = useEffectEvent((notes: Note[]) => {
    const known = seen.current;
    seen.current = new Set([
      ...(known ?? []),
      ...notes.map((note) => note.key),
    ]);
    // What was waiting when the page opened is counted on the bell instead.
    if (!known || menuOpen) return;
    const news = notes.filter(
      (note) =>
        !note.read &&
        !known.has(note.key) &&
        !(note.chat && pathname === "/dashboard/chat"),
    );
    if (news.length <= MOST_TOASTS) return news.reverse().forEach(show);
    const id = "several";
    toast.custom(
      () => (
        <NoticeToast
          icon={Bell}
          title={news.length + " new notifications"}
          onDismiss={() => toast.dismiss(id)}
        >
          <Button
            variant="outline"
            size="xs"
            onClick={() => {
              toast.dismiss(id);
              openMenu();
            }}
          >
            Show them
          </Button>
        </NoticeToast>
      ),
      { id, duration: SHOW_FOR },
    );
  });
  useEffect(() => {
    if (data) announce(data.notes);
  }, [data]);

  // Reading a conversation in Chat reads its notification too. Each is sent
  // once, so a failed save is not repeated without end.
  const chatRead = useChatRead((state) => state.read);
  const sent = useRef(new Set<string>());
  const readChats = useEffectEvent((notes: Note[]) => {
    const read = notes.filter(
      ({ key, read, chat }) =>
        chat &&
        !read &&
        !sent.current.has(key) &&
        (chatRead?.[chat.thread] ?? 0) >= chat.message,
    );
    for (const note of read) sent.current.add(note.key);
    void change(read, "read");
  });
  useEffect(() => {
    if (data && chatRead) readChats(data.notes);
  }, [data, chatRead]);

  // The device received an alert while this tab is open, so ask right away.
  useEffect(() => {
    const check = () => void client.invalidateQueries({ queryKey: KEY });
    window.addEventListener(NOTIFICATION_EVENT, check);
    return () => window.removeEventListener(NOTIFICATION_EVENT, check);
  }, [client]);

  return { ...query, on, change, clear, saved };
}

function showError(message: string) {
  const id = "notification-error";
  toast.custom(
    () => (
      <NoticeToast
        icon={CircleAlert}
        title={message}
        onDismiss={() => toast.dismiss(id)}
      />
    ),
    { id, duration: SHOW_FOR },
  );
}
