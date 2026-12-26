"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CalendarCheck,
  CalendarDays,
  FileText,
  LoaderCircle,
  MessageSquare,
  NotebookText,
  CircleHelp,
  ClipboardCheck,
  RotateCcw,
  Trophy,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Note } from "@/lib/notifications/feed";
import {
  addDays,
  DHAKA_TIME_ZONE,
  formatShortDate,
  todayInDhaka,
} from "@/lib/schedule/dates";
import { cn } from "@/lib/utils";

export const noteIcons = {
  class: CalendarCheck,
  test: FileText,
  schedule: CalendarDays,
  chat: MessageSquare,
  note: NotebookText,
  question: CircleHelp,
  lesson: RotateCcw,
  progress: Trophy,
  work: ClipboardCheck,
};

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: DHAKA_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
});

/** "Just now", "12 min ago", "2:30 PM", "Yesterday", then "21 Dec". */
export function noteTime(at: number, now: number) {
  const minutes = Math.floor((now - at) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return minutes + " min ago";
  const day = todayInDhaka(new Date(at));
  const today = todayInDhaka(new Date(now));
  if (day === today) return clock.format(at);
  return day === addDays(today, -1) ? "Yesterday" : formatShortDate(day);
}

/** What the menu and the toasts can do with a notification. */
export type NoteHandlers = {
  /** The student followed it to its page. */
  open: (note: Note) => void;
  addMarks: (note: Note) => void;
  /** Switches present and absent. Returns what went wrong, if anything. */
  switchAttendance: (note: Note) => Promise<string | null>;
};

export function NoteAction({ note, on }: { note: Note; on: NoteHandlers }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { action } = note;
  // The row's title already says what it is about, but a list of buttons
  // read on its own does not.
  const about = <span className="sr-only">: {note.title}</span>;

  if (action.type === "open")
    return (
      <Button asChild variant="outline" size="xs">
        <Link href={note.href} onNavigate={() => on.open(note)}>
          {action.label}
          {about}
        </Link>
      </Button>
    );
  if (action.type === "marks")
    return (
      <Button variant="outline" size="xs" onClick={() => on.addMarks(note)}>
        {action.result ? "Change marks" : "Add marks"}
        {about}
      </Button>
    );
  return (
    <>
      <Button
        variant="outline"
        size="xs"
        disabled={pending}
        onClick={async () => {
          setError(null);
          setPending(true);
          setError(await on.switchAttendance(note));
          setPending(false);
        }}
      >
        {pending && <LoaderCircle className="animate-spin" />}
        {action.absent ? "Mark present" : "Mark absent"}
        {about}
      </Button>
      {error && (
        <p role="alert" className="text-danger w-full text-sm">
          {error}
        </p>
      )}
    </>
  );
}

export default function NotificationItem({
  note,
  now,
  on,
  onClear,
}: {
  note: Note;
  now: number;
  on: NoteHandlers;
  onClear: () => void;
}) {
  const Icon = noteIcons[note.kind];
  return (
    <li className="hover:bg-muted/50 relative flex gap-3 py-3 pr-2 pl-4">
      <span className="relative mt-0.5 shrink-0">
        <Icon aria-hidden className="text-muted-foreground size-5" />
        {!note.read && (
          <span className="bg-action ring-popover absolute -top-1 -right-1 size-2.5 rounded-full ring-2" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-base leading-snug break-words">
          {/* The link covers the row. The buttons sit above it. */}
          <Link
            href={note.href}
            onNavigate={() => on.open(note)}
            className={cn(
              "after:absolute after:inset-0",
              !note.read && "font-semibold",
            )}
          >
            {!note.read && <span className="sr-only">Unread: </span>}
            {note.title}
          </Link>
        </p>
        <p
          className={cn(
            "text-muted-foreground mt-0.5 text-sm leading-relaxed break-words",
            // About money, and after a note is deleted it says so nowhere else.
            note.kind !== "note" && "line-clamp-3",
          )}
        >
          {note.body}
        </p>
        <div className="relative z-10 mt-2 flex w-fit flex-wrap items-center gap-x-3 gap-y-2">
          <NoteAction note={note} on={on} />
          <time
            dateTime={new Date(note.at).toISOString()}
            className="text-muted-foreground text-sm tabular-nums"
          >
            {noteTime(note.at, now)}
          </time>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground relative z-10 -mt-2 shrink-0"
        aria-label={"Clear: " + note.title}
        title="Clear"
        onClick={onClear}
      >
        <X />
      </Button>
    </li>
  );
}
