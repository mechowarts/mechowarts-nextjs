"use client";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { BookOpen, FlaskConical } from "lucide-react";
import { Fragment, useState } from "react";

import { PERIOD_SLOTS } from "@/constants";
import {
  addDays,
  DAY_OFFSETS as teachingOffsets,
  isSchoolDay,
  dayNameForDate,
  formatShortDate,
  periodRangesOverlap,
} from "@/lib/schedule/dates";
import type { RoutineGridEntry, ScheduleDayName } from "@/lib/schedule/types";
import type { Vacation } from "@/lib/schedule/types";
import type { CalendarView } from "@/lib/schedule/calendar";
import { labLabels } from "@/lib/schedule/groups";
import { cn } from "@/lib/utils";

const DAY_OFFSETS = { ...teachingOffsets, Thu: 5, Fri: 6 };
const schoolDays: ScheduleDayName[] = ["Sat", "Sun", "Mon", "Tue", "Wed"];

function slotRowIndex(period: number) {
  return PERIOD_SLOTS.findIndex((slot) => slot.period === period);
}

export interface GridData {
  weekStart: string;
  entries: RoutineGridEntry[];
  today?: string;
  date?: string;
  view?: CalendarView;
  weeks?: { week: string; label: string }[];
  vacations?: Vacation[];
  weekends?: boolean;
}
export default function RoutineGrid({
  view = "week",
  date: anchor,
  weeks = [],
  vacations = [],
  weekends = false,
  weekStart,
  entries,
  today,
  onEdit,
  onAdd,
}: GridData & {
  onEdit?: (entry: RoutineGridEntry) => void;
  onAdd?: (day: ScheduleDayName, firstPeriod: number) => void;
}) {
  const [detail, setDetail] = useState<RoutineGridEntry | null>(null);
  const visibleDays: (keyof typeof DAY_OFFSETS)[] = weekends
    ? [...schoolDays, "Thu", "Fri"]
    : schoolDays;
  const DAYS =
    view === "day"
      ? visibleDays.filter((d) => d === dayNameForDate(anchor ?? weekStart))
      : visibleDays;
  const vacation = (date: string) =>
    vacations.find((v) => v.start <= date && date <= v.end);
  const openEntry = (entry: RoutineGridEntry) =>
    onEdit ? onEdit(entry) : setDetail(entry);
  const parallel = entries
    .filter((a) => a.labGroup === "first" || a.labGroup === "second")
    .filter((a) =>
      entries.some(
        (b) =>
          a.day === b.day &&
          b.labGroup &&
          b.labGroup !== a.labGroup &&
          periodRangesOverlap(
            a.firstPeriod,
            a.periodCount,
            b.firstPeriod,
            b.periodCount,
          ),
      ),
    );
  const columns = DAYS.map((day) =>
    parallel.some((e) => e.day === day)
      ? "repeat(2,minmax(158px,1fr))"
      : "repeat(2,minmax(84px,1fr))",
  );
  const rowTemplate = [
    "auto",
    ...PERIOD_SLOTS.map((slot) =>
      slot.period < 0 ? "34px" : "minmax(86px,1fr)",
    ),
  ].join(" ");
  return (
    <div className="bg-card h-full">
      {weeks.length ? (
        <div className="h-full overflow-auto">
          <div
            className="grid min-h-full min-w-[790px] text-xs"
            style={{
              gridTemplateColumns:
                "5.5rem repeat(" + visibleDays.length + ",minmax(0,1fr))",
            }}
          >
            {["Week", ...visibleDays].map((d) => (
              <div
                key={d}
                className="bg-card sticky top-0 z-10 border-r border-b p-2 text-center font-semibold"
              >
                {d}
              </div>
            ))}
            {weeks.map(({ week, label }) => (
              <Fragment key={week}>
                <div className="bg-card sticky left-0 border-r border-b px-2 py-3 font-medium">
                  {label}
                </div>
                {Array.from({ length: visibleDays.length }, (_, i) => {
                  const date = addDays(week, i);
                  const holiday = vacation(date);
                  const items = entries
                    .filter((e) => e.date === date)
                    .sort((a, b) => a.firstPeriod - b.firstPeriod);
                  return (
                    <div
                      key={date}
                      className={cn(
                        "flex min-h-24 flex-col gap-1 border-r border-b p-1",
                        i > 4 && "bg-muted/50",
                        today === date && "bg-primary/10",
                        view === "month" &&
                          date.slice(0, 7) !== anchor?.slice(0, 7) &&
                          "bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "px-1 py-0.5 font-semibold",
                          date === today && "text-primary",
                        )}
                      >
                        {formatShortDate(date)}
                      </span>
                      {holiday && (
                        <span className="bg-muted p-1 font-medium">
                          Vacation · {holiday.name}
                        </span>
                      )}
                      {items.map((item) => (
                        <button
                          key={item.key}
                          className={cn(
                            "rounded-sm px-1 py-0.5 text-left text-xs hover:underline",
                            item.kind === "test"
                              ? "bg-destructive/20 font-semibold"
                              : item.kind === "lab"
                                ? "bg-accent"
                                : "bg-secondary",
                          )}
                          onClick={() => openEntry(item)}
                          onContextMenu={
                            onEdit
                              ? (e) => {
                                  e.preventDefault();
                                  openEntry(item);
                                }
                              : undefined
                          }
                        >
                          P{item.firstPeriod}{" "}
                          {item.kind === "test" ? "Class test · " : ""}
                          {item.courseCode}
                        </button>
                      ))}
                    </div>
                  );
                })}
              </Fragment>
            ))}
          </div>
        </div>
      ) : !DAYS.length ? (
        <p className="text-muted-foreground p-6 text-center">
          {formatShortDate(anchor ?? weekStart)} ·{" "}
          {vacation(anchor ?? weekStart)?.name ?? "No teaching periods"}
        </p>
      ) : (
        <div className="h-full overflow-auto">
          <div
            className={cn(
              "grid min-h-full text-sm",
              view !== "day" && "min-w-[928px]",
            )}
            style={{
              gridTemplateColumns: "88px " + columns.join(" "),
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
                  style={{ gridColumn: "span 2" }}
                  className={cn(
                    "bg-card border-border sticky top-0 z-20 flex items-center justify-center gap-2 border-r border-b px-2 py-2 last:border-r-0",
                    isToday && "bg-primary text-primary-foreground",
                  )}
                >
                  <span className="text-sm font-semibold">{day}</span>
                  <span
                    className={cn(
                      "text-xs",
                      isToday ? "font-semibold" : "text-muted-foreground",
                    )}
                  >
                    {formatShortDate(date)}
                    {vacation(date) && " · Vacation · " + vacation(date)?.name}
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
                      "bg-card border-border border-b-foreground/20 sticky left-0 z-20 flex flex-col justify-center border-r border-b px-2",
                      isBreak && "bg-muted",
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
                      style={{
                        gridRow,
                        gridColumn: dayIndex * 2 + 2 + " / span 2",
                      }}
                      onClick={
                        !isBreak && isSchoolDay(day) && onAdd
                          ? () => onAdd(day, slot.period)
                          : undefined
                      }
                      onContextMenu={
                        !isBreak && isSchoolDay(day) && onAdd
                          ? (event) => {
                              event.preventDefault();
                              onAdd(day, slot.period);
                            }
                          : undefined
                      }
                      title={
                        !isBreak && isSchoolDay(day) && onAdd
                          ? "Add entry"
                          : undefined
                      }
                      className={cn(
                        "border-border border-r last:border-r-0",
                        vacation(addDays(weekStart, DAY_OFFSETS[day])) &&
                          "bg-muted/60",
                        isBreak
                          ? "bg-muted/40"
                          : !isSchoolDay(day)
                            ? "bg-muted/40"
                            : onAdd && "hover:bg-secondary/50 cursor-pointer",
                      )}
                    />
                  ))}
                  <div
                    aria-hidden="true"
                    className="border-foreground/20 pointer-events-none relative z-[16] self-end border-b"
                    style={{ gridRow, gridColumn: "2 / -1" }}
                  />
                </Fragment>
              );
            })}

            {entries.map((entry) => {
              const slotIndex = slotRowIndex(entry.firstPeriod);
              if (slotIndex < 0) return null;
              const dayIndex = DAYS.indexOf(entry.day);
              if (dayIndex < 0) return null;
              const meetingId = entry.weeklyMeetingId;
              const KindIcon = entry.kind === "lab" ? FlaskConical : BookOpen;
              const kindLabel =
                entry.kind === "lab"
                  ? "Lab"
                  : entry.kind === "test"
                    ? "Class test"
                    : "Class";
              const edit = () => (onEdit ? onEdit(entry) : setDetail(entry));
              const style = {
                gridColumn: parallel.includes(entry)
                  ? dayIndex * 2 + (entry.labGroup === "second" ? 3 : 2)
                  : dayIndex * 2 + 2 + " / span 2",
                gridRow: `${slotIndex + 2} / span ${entry.periodCount}`,
              };
              return (
                <div
                  key={entry.key}
                  style={style}
                  className={cn(
                    "relative z-[15] flex min-h-0 flex-col gap-0.5 overflow-hidden border-l-4 px-2 py-1 text-xs",
                    entry.kind === "class" &&
                      "border-primary bg-secondary text-secondary-foreground",
                    entry.kind === "lab" &&
                      "border-accent-foreground/60 bg-accent text-accent-foreground",
                    entry.kind === "test" &&
                      "border-destructive/50 bg-destructive/20 text-foreground",
                  )}
                >
                  <button
                    type="button"
                    aria-label={
                      (!onEdit
                        ? "View "
                        : meetingId
                          ? "Edit weekly " + entry.kind + " "
                          : "Edit " + entry.kind + " ") +
                      entry.courseCode +
                      " " +
                      entry.day +
                      " P" +
                      entry.firstPeriod
                    }
                    className="hover:bg-foreground/5 focus-visible:ring-primary absolute inset-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-inset"
                    onClick={edit}
                    onContextMenu={
                      onEdit
                        ? (e) => {
                            e.preventDefault();
                            edit();
                          }
                        : undefined
                    }
                  />
                  <div className="flex items-start justify-between gap-1">
                    <span className="truncate font-semibold">
                      {entry.courseCode}
                    </span>
                    {entry.kind === "test" ? (
                      <strong className="bg-destructive shrink-0 rounded px-1 text-xs text-white">
                        Class test
                      </strong>
                    ) : (
                      <KindIcon
                        className="size-3.5 shrink-0"
                        aria-label={kindLabel}
                        role="img"
                      />
                    )}
                  </div>
                  <p className="text-foreground truncate font-medium">
                    {entry.courseTitle}
                  </p>
                  <p
                    title={entry.teacherName}
                    className="truncate font-semibold"
                  >
                    {entry.teacherName}
                  </p>
                  {entry.labGroup && (
                    <p className="font-medium">{labLabels[entry.labGroup]}</p>
                  )}
                  <p className="text-foreground/80 truncate">
                    {entry.room || "Room not set"}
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
      )}
      {detail && (
        <Dialog
          open
          onOpenChange={(v) => {
            if (!v) setDetail(null);
          }}
        >
          <DialogContent className="rounded-xl">
            <DialogTitle className="pr-9">
              {detail.courseCode} · {detail.courseTitle}
            </DialogTitle>
            <DialogDescription>
              {detail.kind === "test"
                ? "Class test"
                : detail.kind === "lab"
                  ? "Lab"
                  : "Class"}{" "}
              · {detail.date} · P{detail.firstPeriod}
              {detail.periodCount > 1 &&
                "–P" + (detail.firstPeriod + detail.periodCount - 1)}
            </DialogDescription>
            <div className="space-y-2">
              <p>{detail.teacherName}</p>
              <p>{detail.room || "Room not set"}</p>
              {detail.labGroup && <p>{labLabels[detail.labGroup]}</p>}
              <p>{detail.topics}</p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
