"use client";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import AttendanceButtons from "./attendance-buttons";
import BulkAttendance from "./bulk-attendance";
import CourseDetails, {
  CalendarMarks,
  type CourseInfo,
} from "./course-details";
import { BookOpen, FlaskConical } from "lucide-react";
import { Fragment, useState, type DragEvent } from "react";

import { PERIOD_SLOTS } from "@/constants";
import {
  addDays,
  daysBetween,
  validatePeriodSpan,
  DAY_OFFSETS as teachingOffsets,
  isSchoolDay,
  dayNameForDate,
  formatShortDate,
  formatTime12,
  formatTimeRange,
  periodRangesOverlap,
} from "@/lib/schedule/dates";
import type { RoutineGridEntry, ScheduleDayName } from "@/lib/schedule/types";
import type { Vacation } from "@/lib/schedule/types";
import type { CalendarView } from "@/lib/schedule/calendar";
import { labLabels } from "@/lib/schedule/groups";
import { cn } from "@/lib/utils";
import TeacherAvatar from "./teacher-avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import WeekPicker from "./week-picker";

function measureCorner(corner: HTMLDivElement | null) {
  if (!corner) return;
  const viewport = corner.closest<HTMLElement>(".calendar-scroll");
  if (!viewport || typeof ResizeObserver === "undefined") return;
  const measure = () => {
    viewport.style.setProperty("--calendar-header", corner.offsetHeight + "px");
    viewport.style.setProperty("--calendar-axis", corner.offsetWidth + "px");
  };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(corner, { box: "border-box" });
  return () => observer.disconnect();
}

/** Opens on today when the week, month or semester doesn't fit the screen. */
function revealToday(node: HTMLElement | null) {
  const viewport = node?.closest<HTMLElement>(
    '[data-slot="scroll-area-viewport"]',
  );
  const corner = viewport?.querySelector<HTMLElement>("[data-calendar-corner]");
  if (!node || !viewport || !corner) return;
  const cell = node.getBoundingClientRect();
  const view = viewport.getBoundingClientRect();
  if (cell.right > view.right)
    viewport.scrollLeft += cell.left - view.left - corner.offsetWidth;
  if (cell.bottom > view.bottom)
    viewport.scrollTop += cell.top - view.top - corner.offsetHeight;
}

const DAY_OFFSETS = { ...teachingOffsets, Thu: 5, Fri: 6 };
const schoolDays: ScheduleDayName[] = ["Sat", "Sun", "Mon", "Tue", "Wed"];

function slotRowIndex(period: number) {
  return PERIOD_SLOTS.findIndex((slot) => slot.period === period);
}

type CalendarExam = {
  id: string;
  code: string;
  date: string;
  startTime: string;
  endTime: string;
  room: string | null;
};
function ExamEntry({ exam }: { exam: CalendarExam }) {
  return (
    <div className="border-l-4 border-violet-500 bg-violet-500/15 px-2 py-1 text-xs">
      <strong>{exam.code} · Semester exam</strong>
      <div>{formatTimeRange(exam.startTime, exam.endTime)}</div>
      {exam.room && <div>{exam.room}</div>}
    </div>
  );
}

export interface GridData {
  exams?: CalendarExam[];
  weekStart: string;
  entries: RoutineGridEntry[];
  today?: string;
  date?: string;
  view?: CalendarView;
  weeks?: { week: string; label: string }[];
  courseInfo?: Record<string, CourseInfo>;
  vacations?: Vacation[];
  weekends?: boolean;
}
export default function RoutineGrid({
  view = "week",
  date: anchor,
  weeks = [],
  exams = [],
  vacations = [],
  courseInfo = {},
  weekends = false,
  weekStart,
  entries,
  today,
  onEdit,
  onVacation,
  onAdd,
}: GridData & {
  onVacation?: (vacation: Vacation, originalStart: string) => void;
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
    onEdit && !courseInfo[entry.courseId]?.semesterId
      ? onEdit(entry)
      : setDetail(entry);

  type DragItem = RoutineGridEntry | { vacation: Vacation; date: string };
  const [drag, setDrag] = useState<DragItem | null>(null);
  const [hover, setHover] = useState<string>();
  function resetDrag() {
    setDrag(null);
    setHover(undefined);
  }
  function draggable(item: DragItem) {
    if (!("vacation" in item ? onVacation : onEdit)) return {};
    return {
      draggable: true,
      title: "Drag to move or click to edit",
      onDragStart(event: DragEvent) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData(
          "text/plain",
          "vacation" in item ? item.vacation.name : item.courseCode,
        );
        setDrag(item);
      },
      onDragEnd: resetDrag,
    };
  }
  function target(date: string, period?: number) {
    if (!drag) return {};
    const day = dayNameForDate(date);
    const key = date + "/" + period;
    const firstPeriod = period ?? ("vacation" in drag ? 0 : drag.firstPeriod);
    if (
      !("vacation" in drag) &&
      (!isSchoolDay(day) ||
        (drag.source === "weekly" && vacation(date)) ||
        (period !== undefined &&
          !validatePeriodSpan(firstPeriod, drag.periodCount)))
    )
      return {};
    return {
      "data-over": hover === key || undefined,
      onDragOver(event: DragEvent) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setHover(key);
      },
      onDragLeave() {
        setHover((current) => (current === key ? undefined : current));
      },
      onDrop(event: DragEvent) {
        event.preventDefault();
        resetDrag();
        if ("vacation" in drag) {
          const shift = daysBetween(drag.date, date);
          const v = drag.vacation;
          if (shift)
            onVacation?.(
              {
                ...v,
                start: addDays(v.start, shift),
                end: addDays(v.end, shift),
              },
              v.start,
            );
        } else if (
          isSchoolDay(day) &&
          (drag.date !== date || drag.firstPeriod !== firstPeriod)
        ) {
          onEdit?.({
            ...drag,
            originalDate: drag.date,
            date,
            day,
            firstPeriod,
          });
        }
      },
    };
  }
  function vacationLabel(date: string) {
    const v = vacation(date);
    if (!v) return null;
    const label = "Vacation · " + v.name;
    return onVacation ? (
      <button
        type="button"
        {...draggable({ vacation: v, date })}
        className="max-w-full cursor-grab truncate text-left align-middle font-medium underline-offset-2 hover:underline"
        onClick={() => onVacation(v, v.start)}
      >
        {label}
      </button>
    ) : (
      <span>{label}</span>
    );
  }
  function entryActions(entry: RoutineGridEntry) {
    const info = courseInfo[entry.courseId];
    if (entry.kind !== "test")
      return <AttendanceButtons entry={entry} info={info} today={today} />;
    const test = info?.tests?.find((item) => "test:" + item.id === entry.key);
    return test ? <CalendarMarks test={test} /> : null;
  }
  function creditLabel(entry: RoutineGridEntry) {
    const value = courseInfo[entry.courseId]?.credits;
    return value ? (
      <span className="shrink-0 text-[11px] font-medium">
        {Number(value)} cr
      </span>
    ) : null;
  }
  function teacherLine(entry: RoutineGridEntry) {
    return (
      <span
        title={entry.teacherName}
        className="flex min-w-0 items-center gap-1 font-semibold"
      >
        {entry.teacherName.split(" / ").map((name, index) => (
          <span key={index} className="flex min-w-0 items-center gap-1">
            <TeacherAvatar
              compact
              name={name}
              photo={courseInfo[entry.courseId]?.photos[name]}
            />
            <span className="truncate">{name}</span>
          </span>
        ))}
      </span>
    );
  }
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
  const attendanceCorner = (
    <BulkAttendance
      entries={entries.filter((entry) => DAYS.includes(entry.day))}
      courseInfo={courseInfo}
      today={today}
      fallback={weeks.length ? "Week" : "Period"}
    />
  );
  const examsOn = (date: string) =>
    exams
      .filter((exam) => exam.date === date)
      .map((exam) => <ExamEntry key={exam.id} exam={exam} />);
  const hasExams = DAYS.some((day) =>
    exams.some((exam) => exam.date === addDays(weekStart, DAY_OFFSETS[day])),
  );
  const firstRow = hasExams ? 3 : 2;
  const rowTemplate = [
    "40px",
    ...(hasExams ? ["auto"] : []),
    ...PERIOD_SLOTS.map((slot) =>
      slot.period < 0 ? "34px" : "minmax(96px,1fr)",
    ),
  ].join(" ");
  return (
    <div className="bg-card h-full">
      {weeks.length ? (
        <ScrollArea horizontal className="calendar-scroll h-full">
          <div
            className="grid min-h-full min-w-[790px] text-xs"
            style={{
              gridTemplateRows: "36px",
              gridTemplateColumns:
                "7rem repeat(" + visibleDays.length + ",minmax(0,1fr))",
            }}
          >
            {["Week", ...visibleDays].map((d) => (
              <div
                key={d}
                ref={d === "Week" ? measureCorner : undefined}
                data-calendar-corner={d === "Week" ? "" : undefined}
                className={cn(
                  "bg-card sticky top-0 z-20 border-r border-b p-2 text-center font-semibold",
                  d === "Week" && "left-0 z-30 p-1",
                )}
              >
                {d === "Week" ? attendanceCorner : d}
              </div>
            ))}
            {weeks.map(({ week, label }) => (
              <Fragment key={week}>
                <div className="bg-card sticky left-0 z-20 border-r border-b px-1 py-2 text-center font-medium">
                  <WeekPicker week={week} label={label} />
                </div>
                {Array.from({ length: visibleDays.length }, (_, i) => {
                  const date = addDays(week, i);

                  const items = entries
                    .filter((e) => e.date === date)
                    .sort((a, b) => a.firstPeriod - b.firstPeriod);
                  return (
                    <div
                      key={date}
                      ref={today === date ? revealToday : undefined}
                      {...target(date)}
                      className={cn(
                        "data-over:ring-primary flex min-h-24 flex-col gap-1 border-r border-b p-1 data-over:ring-2 data-over:ring-inset",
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
                      {vacationLabel(date)}
                      {examsOn(date)}
                      {items.map((item) => (
                        <div
                          key={item.key}
                          className="flex flex-wrap items-center justify-end gap-0.5"
                        >
                          <button
                            {...draggable(item)}
                            className={cn(
                              "min-w-16 flex-1 rounded-sm px-1 py-0.5 text-left text-xs hover:underline [&[draggable=true]]:cursor-grab",
                              item.labFinal
                                ? "bg-warning-surface font-semibold"
                                : item.kind === "test"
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
                            {item.labFinal && "Lab final · "}
                            {item.courseCode} {creditLabel(item)}
                          </button>
                          {entryActions(item)}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </Fragment>
            ))}
          </div>
        </ScrollArea>
      ) : !DAYS.length ? (
        <p className="text-muted-foreground p-6 text-center">
          {formatShortDate(anchor ?? weekStart)} ·{" "}
          {vacation(anchor ?? weekStart)?.name ?? "No teaching periods"}
        </p>
      ) : (
        <ScrollArea horizontal className="calendar-scroll h-full">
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
            <div
              ref={measureCorner}
              data-calendar-corner=""
              className="bg-card border-border text-muted-foreground sticky top-0 left-0 z-30 flex items-center border-r border-b px-2 py-2 text-[11px] font-semibold tracking-wide uppercase"
            >
              {attendanceCorner}
            </div>
            {DAYS.map((day) => {
              const date = addDays(weekStart, DAY_OFFSETS[day]);
              const isToday = today === date;
              return (
                <div
                  key={day}
                  ref={isToday ? revealToday : undefined}
                  {...(drag && "vacation" in drag ? target(date) : {})}
                  style={{ gridColumn: "span 2" }}
                  className={cn(
                    "data-over:ring-primary bg-card border-border sticky top-0 z-20 flex min-w-0 items-center justify-center gap-2 overflow-hidden border-r border-b px-2 py-0.5 last:border-r-0 data-over:ring-2 data-over:ring-inset",
                    isToday && "bg-primary text-primary-foreground",
                  )}
                >
                  <span className="text-sm font-semibold">{day}</span>
                  <span
                    className={cn(
                      "min-w-0 truncate text-xs",
                      isToday ? "font-semibold" : "text-muted-foreground",
                    )}
                  >
                    {formatShortDate(date)}
                    {vacation(date) && (
                      <>
                        <br />
                        {vacationLabel(date)}
                      </>
                    )}
                  </span>
                </div>
              );
            })}

            {hasExams && (
              <>
                <div className="bg-card sticky left-0 z-20 border-r border-b p-2 text-xs font-semibold">
                  Exams
                </div>
                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="grid grid-cols-1 border-r border-b"
                    style={{ gridColumn: "span 2" }}
                  >
                    {examsOn(addDays(weekStart, DAY_OFFSETS[day]))}
                  </div>
                ))}
              </>
            )}
            {PERIOD_SLOTS.map((slot, slotIndex) => {
              const gridRow = slotIndex + firstRow;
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
                      {formatTime12(slot.time)}
                    </span>
                  </div>
                  {DAYS.map((day, dayIndex) => (
                    <div
                      key={`${slot.label}-${day}`}
                      {...(!isBreak
                        ? target(
                            addDays(weekStart, DAY_OFFSETS[day]),
                            slot.period,
                          )
                        : {})}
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
                        "data-over:ring-primary border-border border-r last:border-r-0 data-over:ring-2 data-over:ring-inset",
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
              const KindIcon = entry.kind === "lab" ? FlaskConical : BookOpen;
              const kindLabel =
                entry.kind === "lab"
                  ? "Lab"
                  : entry.kind === "test"
                    ? "Class test"
                    : "Class";
              const edit = () => openEntry(entry);
              const style = {
                gridColumn: parallel.includes(entry)
                  ? dayIndex * 2 + (entry.labGroup === "second" ? 3 : 2)
                  : dayIndex * 2 + 2 + " / span 2",
                gridRow: `${slotIndex + firstRow} / span ${entry.periodCount}`,
              };
              return (
                <div
                  key={entry.key}
                  style={style}
                  {...draggable(entry)}
                  className={cn(
                    drag && "pointer-events-none",
                    "group relative z-[15] flex min-h-0 flex-col gap-0.5 overflow-hidden border-l-4 px-2 py-1 text-xs",
                    entry.labFinal
                      ? "text-foreground border-warning bg-warning-surface"
                      : entry.kind === "class"
                        ? "border-primary bg-secondary text-secondary-foreground"
                        : entry.kind === "lab"
                          ? "border-accent-foreground/60 bg-accent text-accent-foreground"
                          : "border-warning bg-warning-surface text-foreground",
                  )}
                >
                  <button
                    type="button"
                    aria-label={
                      (onEdit ? "Edit " + entry.kind + " " : "View ") +
                      entry.courseCode +
                      " " +
                      entry.day +
                      " P" +
                      entry.firstPeriod
                    }
                    className="hover:bg-foreground/5 focus-visible:ring-primary absolute inset-0 z-10 cursor-pointer group-[[draggable=true]]:cursor-grab focus-visible:ring-2 focus-visible:ring-inset"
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
                    <span className="flex min-w-0 items-baseline gap-1 font-semibold">
                      <span className="truncate">{entry.courseCode}</span>
                      {creditLabel(entry)}
                    </span>
                    {entry.kind === "test" ? (
                      <strong
                        title="Class test"
                        aria-label="Class test"
                        className="bg-destructive text-destructive-foreground shrink-0 rounded px-1 text-xs"
                      >
                        CT
                      </strong>
                    ) : (
                      <KindIcon
                        className="size-3.5 shrink-0"
                        aria-label={kindLabel}
                        role="img"
                      />
                    )}
                  </div>
                  <p className="text-foreground flex min-w-0 items-center gap-1 font-medium">
                    <span className="truncate" title={entry.courseTitle}>
                      {entry.courseTitle}
                    </span>
                  </p>
                  {entry.labFinal && (
                    <strong className="text-warning">Lab final</strong>
                  )}
                  {teacherLine(entry)}
                  {entry.labGroup && (
                    <p className="font-medium">{labLabels[entry.labGroup]}</p>
                  )}
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-foreground/80 truncate">
                      {entry.room || "Room not set"}
                    </p>
                    {entryActions(entry)}
                  </div>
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
        </ScrollArea>
      )}
      {detail && (
        <Dialog
          open
          onOpenChange={(v) => {
            if (!v) setDetail(null);
          }}
        >
          <DialogContent className="max-h-[90dvh] gap-3 overflow-y-auto rounded-2xl p-5 max-sm:top-auto max-sm:bottom-0 max-sm:h-auto max-sm:max-h-[92dvh] max-sm:rounded-t-2xl sm:max-w-lg">
            <div className="space-y-1 pr-9">
              <div className="text-primary flex items-center gap-2 text-xs font-semibold">
                {detail.labFinal && "Lab final · "}
                {detail.courseCode} {creditLabel(detail)}
              </div>
              <DialogTitle className="text-lg leading-tight tracking-tight">
                {detail.courseTitle}
              </DialogTitle>
              <DialogDescription>
                {detail.kind === "test"
                  ? "Class test"
                  : detail.kind === "lab"
                    ? "Lab"
                    : "Class"}{" "}
                · {detail.day}, {formatShortDate(detail.date)} · P
                {detail.firstPeriod}
                {detail.periodCount > 1 &&
                  "–P" + (detail.firstPeriod + detail.periodCount - 1)}
                {" · "}
                {detail.room || "Room not set"}
                {detail.labGroup && " · " + labLabels[detail.labGroup]}
              </DialogDescription>
            </div>
            <div className="min-w-0 space-y-1 text-sm">
              {teacherLine(detail)}
              {detail.topics && <p className="break-words">{detail.topics}</p>}
            </div>
            {today && courseInfo[detail.courseId] && (
              <CourseDetails
                entry={detail}
                info={courseInfo[detail.courseId]}
                today={today}
                onEdit={
                  onEdit
                    ? () => {
                        setDetail(null);
                        onEdit(detail);
                      }
                    : undefined
                }
              />
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
