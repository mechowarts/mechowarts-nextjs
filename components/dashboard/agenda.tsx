"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  formatDateLabel,
  formatTime12,
  relativeDay,
  todayInDhaka,
  utcMilliseconds,
} from "@/lib/schedule/dates";
import { duration } from "@/lib/focus/format";
import type { AgendaItem } from "@/lib/schedule/overview";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";

/** Today's classes with what is on now, then the next day that has any. */
export default function Agenda({
  today,
  items,
  next,
  serverNow,
  calendar,
  empty,
}: {
  today: string;
  items: AgendaItem[];
  next: { date: string; items: AgendaItem[] } | null;
  serverNow: number;
  /** Calendar link that ends where the date goes. */
  calendar: string;
  empty: string;
}) {
  const router = useRouter();
  const now = useNow(serverNow);
  const date = todayInDhaka(new Date(now));

  // A tab left open overnight still holds yesterday's schedule.
  useEffect(() => {
    if (date > today) router.refresh();
  }, [date, today, router]);

  const timed = items.map((item) => {
    const start = utcMilliseconds(today, item.time);
    const end = item.end ? utcMilliseconds(today, item.end) : start;
    return { item, start, done: end <= now, live: start <= now && now < end };
  });
  const upNext = timed.find((e) => e.start > now);

  return (
    <>
      {timed.map(({ item, start, done, live }) => (
        <AgendaRow
          key={item.id}
          item={item}
          href={calendar + today + "&view=day"}
          done={done}
          status={
            live
              ? "Now"
              : start === upNext?.start
                ? "In " + duration(Math.ceil((start - now) / 60_000))
                : ""
          }
        />
      ))}
      {!items.length && (
        <p className="text-muted-foreground border-t pt-4">{empty}</p>
      )}
      {next && timed.every((e) => e.done) && (
        <div className="mt-5">
          <h3 className="mb-3 text-sm font-semibold">
            {formatDateLabel(next.date)}
            <span className="text-muted-foreground font-normal">
              {" "}
              · {relativeDay(today, next.date)}
            </span>
          </h3>
          {next.items.map((item) => (
            <AgendaRow
              key={item.id}
              item={item}
              href={calendar + next.date + "&view=day"}
            />
          ))}
        </div>
      )}
    </>
  );
}

function AgendaRow({
  item,
  href,
  status,
  done = false,
}: {
  item: AgendaItem;
  href: string;
  status?: string;
  done?: boolean;
}) {
  return (
    <Link
      href={href}
      className="hover:bg-secondary/50 flex items-start gap-3 border-t py-4"
    >
      <span className="text-muted-foreground w-20 shrink-0 text-xs leading-relaxed tabular-nums">
        <time className="text-foreground block font-medium">
          {formatTime12(item.time)}
        </time>
        {item.end && <time className="block">{formatTime12(item.end)}</time>}
      </span>
      <span
        className={cn(
          "min-w-0 flex-1 border-l-2 pl-3",
          done ? "text-muted-foreground" : "border-primary",
        )}
      >
        <span className="flex items-center justify-between gap-3 text-xs">
          <span className={cn("font-semibold", !done && "text-primary")}>
            {item.code} · {item.kind}
          </span>
          {(status || done) && (
            <span
              className={cn(
                "shrink-0 font-medium",
                status === "Now" &&
                  "bg-secondary text-secondary-foreground rounded-md px-2 py-0.5 font-semibold",
              )}
            >
              {status || "Done"}
            </span>
          )}
        </span>
        <span className="mt-1 block font-medium">{item.title}</span>
        <span className="text-muted-foreground mt-1 block text-xs">
          {[item.teacher, item.room].filter(Boolean).join(" · ")}
        </span>
      </span>
    </Link>
  );
}
