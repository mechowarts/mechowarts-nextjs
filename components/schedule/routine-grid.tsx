import { Fragment } from "react";

import { PERIOD_SLOTS } from "@/constants";
import { addDays, DAY_OFFSETS, formatShortDate } from "@/lib/schedule/dates";
import type { RoutineGridEntry, ScheduleDayName } from "@/lib/schedule/types";
import { cn } from "@/lib/utils";

const DAYS: ScheduleDayName[] = ["Sat", "Sun", "Mon", "Tue", "Wed"];

function slotRowIndex(period: number) {
  return PERIOD_SLOTS.findIndex((slot) => slot.period === period);
}

export default function RoutineGrid({
  weekStart,
  entries,
  today,
}: {
  weekStart: string;
  entries: RoutineGridEntry[];
  today?: string;
}) {
  const rowHeights = PERIOD_SLOTS.map((slot) => (slot.period < 0 ? 30 : 72));
  const rowTemplate = `auto ${rowHeights.map((height) => `${height}px`).join(" ")}`;

  return (
    <div className="border-border bg-card overflow-hidden rounded-xl border shadow-sm">
      <div className="max-h-[72vh] overflow-auto">
        <div
          className="grid min-w-[820px] text-sm"
          style={{
            gridTemplateColumns: "88px repeat(5, minmax(150px, 1fr))",
            gridTemplateRows: rowTemplate,
          }}
        >
          <div className="bg-card border-border text-muted-foreground sticky top-0 left-0 z-30 flex items-center border-r border-b px-2 py-2 text-[11px] font-semibold tracking-wide uppercase">
            Period
          </div>
          {DAYS.map((day) => {
            const date = addDays(weekStart, DAY_OFFSETS[day]);
            const isToday = today === date;
            return (
              <div
                key={day}
                className={cn(
                  "bg-card border-border sticky top-0 z-20 flex items-center justify-between gap-2 border-r border-b px-3 py-2 last:border-r-0",
                  isToday && "bg-secondary",
                )}
              >
                <span className="text-foreground text-sm font-semibold">
                  {day}
                </span>
                <span
                  className={cn(
                    "text-xs",
                    isToday
                      ? "text-secondary-foreground font-semibold"
                      : "text-muted-foreground",
                  )}
                >
                  {formatShortDate(date)}
                </span>
              </div>
            );
          })}

          {PERIOD_SLOTS.map((slot, slotIndex) => {
            const gridRow = slotIndex + 2;
            const isBreak = slot.period < 0;
            return (
              <Fragment key={slot.label}>
                <div
                  style={{ gridRow, gridColumn: 1 }}
                  className={cn(
                    "bg-card border-border sticky left-0 z-10 flex flex-col justify-center border-r border-b px-2",
                    isBreak && "bg-muted/60",
                  )}
                >
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      isBreak ? "text-muted-foreground" : "text-foreground",
                    )}
                  >
                    {slot.label}
                  </span>
                  <span className="text-muted-foreground text-[11px]">
                    {slot.time}
                  </span>
                </div>
                {DAYS.map((day, dayIndex) => (
                  <div
                    key={`${slot.label}-${day}`}
                    style={{ gridRow, gridColumn: dayIndex + 2 }}
                    className={cn(
                      "border-border border-r border-b last:border-r-0",
                      isBreak && "bg-muted/40",
                    )}
                  />
                ))}
              </Fragment>
            );
          })}

          {entries.map((entry) => {
            const slotIndex = slotRowIndex(entry.firstPeriod);
            if (slotIndex < 0) return null;
            const dayIndex = DAYS.indexOf(entry.day);
            if (dayIndex < 0) return null;
            const style = {
              gridColumn: dayIndex + 2,
              gridRow: `${slotIndex + 2} / span ${entry.periodCount}`,
            };
            return (
              <div
                key={entry.key}
                style={style}
                className={cn(
                  "relative z-[15] m-1 flex min-h-0 flex-col gap-0.5 overflow-hidden rounded-lg border p-2 text-xs shadow-sm",
                  entry.kind === "class" &&
                    "border-primary/30 bg-secondary text-secondary-foreground",
                  entry.kind === "lab" &&
                    "border-accent-foreground/20 bg-accent text-accent-foreground",
                  entry.kind === "test" &&
                    "border-destructive/50 bg-destructive/10 text-foreground",
                )}
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="truncate font-semibold">
                    {entry.courseCode}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                      entry.kind === "class" && "bg-primary/15 text-foreground",
                      entry.kind === "lab" && "bg-card/70 text-foreground",
                      entry.kind === "test" &&
                        "bg-destructive/20 text-destructive",
                    )}
                  >
                    {entry.kind === "class"
                      ? "Class"
                      : entry.kind === "lab"
                        ? "Lab"
                        : "Class Test"}
                  </span>
                </div>
                <p className="text-foreground line-clamp-2 font-medium">
                  {entry.courseTitle}
                </p>
                <p className="truncate opacity-90">{entry.teacherName}</p>
                <p className="text-foreground/80 truncate">
                  {entry.room ? `Room ${entry.room}` : "Room not set"}
                </p>
                {entry.kind === "test" && entry.topics ? (
                  <p className="text-muted-foreground line-clamp-2">
                    {entry.topics}
                  </p>
                ) : null}
                {entry.source === "calendar" ? (
                  <span className="text-[10px] font-semibold tracking-wide uppercase opacity-80">
                    Changed for this week
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
