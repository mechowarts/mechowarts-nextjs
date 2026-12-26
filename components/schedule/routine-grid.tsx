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
import { Button } from "@/components/ui/button";
import {
  Fragment,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
} from "react";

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
import { groupsOverlap, labLabels } from "@/lib/schedule/groups";
import { entryTimes } from "@/lib/schedule/routine";
import { cn } from "@/lib/utils";
import TeacherAvatar from "./teacher-avatar";
import TeacherNames from "./teacher-names";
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

/** Opens on a day, or a changed class, when not everything fits the screen. */
function reveal(node: HTMLElement | null) {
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

const kindNames = { class: "Class", lab: "Lab", test: "Class test" };

/** "P4", or the time of a test that has its own. */
const slotLabel = (entry: RoutineGridEntry) =>
  entry.startTime
    ? formatTime12(entry.startTime)
    : "P" +
      entry.firstPeriod +
      (entry.periodCount > 1
        ? "–P" + (entry.firstPeriod + entry.periodCount - 1)
        : "");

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
    <div className="border-ink bg-selected border-l-4 px-2 py-1 text-sm">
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
  onRestore,
}: GridData & {
  onVacation?: (vacation: Vacation, originalStart: string) => void;
  /** `from` is what was pressed, so that the keyboard can go back to it. */
  onEdit?: (entry: RoutineGridEntry, from?: HTMLElement | null) => void;
  onAdd?: (day: ScheduleDayName, firstPeriod: number) => void;
  /** Brings back a class or a test that was called off or moved away. */
  onRestore?: (entry: RoutineGridEntry) => void;
}) {
  const [detail, setDetail] = useState<RoutineGridEntry | null>(null);
  const from = useRef<HTMLElement>(null);
  const visibleDays: (keyof typeof DAY_OFFSETS)[] = weekends
    ? [...schoolDays, "Thu", "Fri"]
    : schoolDays;
  const DAYS =
    view === "day"
      ? visibleDays.filter((d) => d === dayNameForDate(anchor ?? weekStart))
      : visibleDays;
  const vacation = (date: string) =>
    vacations.find((v) => v.start <= date && date <= v.end);
  const openEntry = (entry: RoutineGridEntry, pressed: HTMLElement) => {
    from.current = pressed;
    if (onEdit && !entry.cancelled && !courseInfo[entry.courseId]?.semesterId)
      onEdit(entry, pressed);
    else setDetail(entry);
  };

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
    if (entry.cancelled) return null;
    if (entry.kind !== "test")
      return <AttendanceButtons entry={entry} info={info} today={today} />;
    const test = info?.tests?.find((item) => "test:" + item.id === entry.key);
    return test ? <CalendarMarks test={test} /> : null;
  }
  function creditLabel(entry: RoutineGridEntry) {
    const value = courseInfo[entry.courseId]?.credits;
    return value ? (
      <span className="shrink-0 text-sm font-medium">{Number(value)} cr</span>
    ) : null;
  }
  /** Whole names where there is room for them, else as much as fits. */
  function teacherLine(entry: RoutineGridEntry, roomy: boolean, half: boolean) {
    const { photos, letters } = courseInfo[entry.courseId] ?? {};
    return (
      <span
        title={entry.teacherNames.join(", ")}
        className={cn(
          "flex min-w-0 gap-1 font-semibold",
          roomy ? "flex-col" : "items-center",
        )}
      >
        {entry.teacherNames.map((name, index) => (
          <span
            key={index}
            // Half a day is just as wide as a surname, so the name goes on
            // below the picture there.
            className={
              half
                ? "break-words"
                : cn(
                    "flex items-center gap-1",
                    // Half of three letters says nothing.
                    letters?.[name] && view !== "day" ? "shrink-0" : "min-w-0",
                  )
            }
          >
            <TeacherAvatar
              size="xs"
              name={name}
              photo={photos?.[name]}
              className={half ? "mr-1 inline-flex align-middle" : undefined}
            />
            <span
              className={
                half ? undefined : roomy ? "min-w-0 wrap-anywhere" : "truncate"
              }
            >
              {(view !== "day" && letters?.[name]) || name}
            </span>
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
          !groupsOverlap(a.labGroup, b.labGroup) &&
          periodRangesOverlap(
            a.firstPeriod,
            a.periodCount,
            b.firstPeriod,
            b.periodCount,
          ),
      ),
    );
  // Every day is as wide as the others, also one with two labs at once.
  const dayWidth = parallel.length ? 200 : 168;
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
  // In the lunch break, after P9: tests that no period can hold.
  const between = entries.filter(
    (entry) => !entry.firstPeriod && DAYS.includes(entry.day),
  );
  const hasTop = hasExams || between.length > 0;
  const firstRow = hasTop ? 3 : 2;
  const rowTemplate = [
    "minmax(40px,auto)",
    ...(hasTop ? ["auto"] : []),
    ...PERIOD_SLOTS.map((slot) =>
      slot.period < 0 ? "48px" : "minmax(96px,1fr)",
    ),
  ].join(" ");
  // Whoever comes for a change of this day finds it, also late in the day.
  const news =
    view === "day" && entries.find((e) => e.changed || e.cancelled)?.key;
  /** One box of the grid. `place` is where it goes, unless it has no period. */
  function renderEntry(entry: RoutineGridEntry, place?: CSSProperties) {
    const { cancelled } = entry;
    const half = parallel.includes(entry);
    const roomy = half || entry.periodCount > 1 || view === "day";
    const KindIcon = entry.kind === "lab" ? FlaskConical : BookOpen;
    const { start, end } = entryTimes(entry);
    return (
      <div
        key={entry.key}
        ref={entry.key === news ? reveal : undefined}
        style={place}
        {...(cancelled || !entry.firstPeriod ? {} : draggable(entry))}
        className={cn(
          drag && "pointer-events-none",
          "group relative flex min-h-0 flex-col overflow-hidden border-l-4 px-2 py-1 text-sm",
          cancelled
            ? "border-line bg-card text-muted-foreground"
            : entry.labFinal || entry.kind === "test"
              ? "text-foreground border-warning bg-warning-surface"
              : entry.kind === "class"
                ? "border-primary bg-secondary text-secondary-foreground"
                : "border-accent-foreground/60 bg-accent text-accent-foreground",
        )}
      >
        <button
          type="button"
          aria-label={
            (onEdit && !cancelled ? "Edit " + entry.kind + " " : "View ") +
            entry.courseCode +
            " " +
            entry.day +
            " " +
            (entry.startTime ? slotLabel(entry) : "P" + entry.firstPeriod) +
            (entry.movedTo
              ? ", moved to " + entry.movedTo
              : cancelled
                ? ", cancelled"
                : entry.changed
                  ? ", " + entry.changed
                  : "")
          }
          className="hover:ring-primary/40 focus-visible:ring-primary absolute inset-0 z-10 cursor-pointer outline-none ring-inset group-[[draggable=true]]:cursor-grab hover:ring-1 focus-visible:ring-2"
          onClick={(e) => openEntry(entry, e.currentTarget)}
          onContextMenu={
            onEdit
              ? (e) => {
                  e.preventDefault();
                  openEntry(entry, e.currentTarget);
                }
              : undefined
          }
        />
        {/* Above the lines between periods, so that none runs through a word. */}
        <div className="pointer-events-none relative z-[17] flex min-w-0 flex-col gap-0.5 bg-inherit">
          <div className="flex items-start justify-between gap-1">
            <span className="flex min-w-0 items-baseline gap-1 font-semibold">
              <span className={cn("truncate", cancelled && "line-through")}>
                {entry.courseCode}
              </span>
              {!half && !cancelled && creditLabel(entry)}
            </span>
            {entry.kind === "test" ? (
              <strong
                title="Class test"
                aria-label="Class test"
                className="bg-ink text-sheet shrink-0 rounded-xs px-1 text-sm"
              >
                CT
              </strong>
            ) : (
              <KindIcon
                className={cn("size-3.5 shrink-0", half && "mt-1")}
                aria-label={kindNames[entry.kind]}
                role="img"
              />
            )}
          </div>
          {cancelled && (
            <strong>
              {entry.movedTo ? "Moved to " + entry.movedTo : "Cancelled"}
            </strong>
          )}
          {entry.changed && (
            <strong className="text-foreground">{entry.changed}</strong>
          )}
          <p
            title={entry.courseTitle}
            className={cn(
              "font-medium",
              roomy ? "line-clamp-3 wrap-anywhere hyphens-auto" : "truncate",
              cancelled ? "line-through" : "text-foreground",
            )}
          >
            {entry.courseTitle}
          </p>
          {entry.labFinal && (
            <strong className="text-warning">Lab final</strong>
          )}
          {entry.startTime && (
            <p className="font-semibold tabular-nums">
              {formatTimeRange(start, end)}
            </p>
          )}
          {!cancelled && teacherLine(entry, roomy, half)}
          {entry.labGroup && (
            <p className="font-medium">{labLabels[entry.labGroup]}</p>
          )}
          {!cancelled && (
            <div className="flex items-center justify-between gap-1">
              <p className="text-foreground/80 truncate">
                {entry.room || "Room not set"}
              </p>
              {entryActions(entry)}
            </div>
          )}
          {entry.kind === "test" && entry.topics ? (
            <p className="text-muted-foreground line-clamp-2">{entry.topics}</p>
          ) : null}
        </div>
      </div>
    );
  }
  return (
    <div className="bg-card h-full">
      {weeks.length ? (
        <ScrollArea horizontal className="calendar-scroll h-full">
          <div
            className="grid min-h-full min-w-[790px] text-sm"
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
                      ref={today === date ? reveal : undefined}
                      {...target(date)}
                      className={cn(
                        "data-over:ring-primary flex min-h-24 flex-col gap-1 border-r border-b p-1 data-over:ring-2 data-over:ring-inset",
                        today === date && "bg-selected",
                        view === "month" &&
                          date.slice(0, 7) !== anchor?.slice(0, 7) &&
                          "text-muted-foreground opacity-60",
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
                            {...(item.cancelled ? {} : draggable(item))}
                            className={cn(
                              "min-w-16 flex-1 rounded-sm px-1 py-0.5 text-left text-sm hover:underline max-lg:min-h-11 [&[draggable=true]]:cursor-grab",
                              item.cancelled
                                ? "text-muted-foreground"
                                : item.labFinal || item.kind === "test"
                                  ? "bg-warning-surface font-semibold"
                                  : item.kind === "lab"
                                    ? "bg-accent"
                                    : "bg-secondary",
                            )}
                            onClick={(e) => openEntry(item, e.currentTarget)}
                            onContextMenu={
                              onEdit
                                ? (e) => {
                                    e.preventDefault();
                                    openEntry(item, e.currentTarget);
                                  }
                                : undefined
                            }
                          >
                            {item.startTime
                              ? slotLabel(item)
                              : "P" + item.firstPeriod}{" "}
                            {item.kind === "test" ? "Class test · " : ""}
                            {item.labFinal && "Lab final · "}
                            {item.cancelled ? (
                              <>
                                {item.movedTo ? "Moved" : "Cancelled"} ·{" "}
                                <s>{item.courseCode}</s>
                              </>
                            ) : (
                              <>
                                {item.courseCode} {creditLabel(item)}
                                {item.changed && (
                                  <span className="block text-sm">
                                    {item.changed}
                                  </span>
                                )}
                              </>
                            )}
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
            className="grid min-h-full text-sm"
            style={{
              minWidth:
                view === "day" ? undefined : 104 + DAYS.length * dayWidth,
              gridTemplateColumns: `104px repeat(${DAYS.length * 2},minmax(0,1fr))`,
              gridTemplateRows: rowTemplate,
            }}
          >
            <div
              ref={measureCorner}
              data-calendar-corner=""
              className="bg-card border-border text-muted-foreground sticky top-0 left-0 z-30 flex items-center border-r border-b px-2 text-sm font-semibold"
            >
              {attendanceCorner}
            </div>
            {DAYS.map((day) => {
              const date = addDays(weekStart, DAY_OFFSETS[day]);
              const isToday = today === date;
              return (
                <div
                  key={day}
                  // The arrows keep the weekday, so a phone keeps its place.
                  ref={date === (anchor ?? today) ? reveal : undefined}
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
                      "min-w-0 truncate text-sm",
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

            {hasTop && (
              <>
                <div className="bg-card sticky left-0 z-20 border-r border-b p-2 text-sm font-semibold">
                  {hasExams ? "Exams" : "Tests"}
                </div>
                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="grid grid-cols-1 border-r border-b"
                    style={{ gridColumn: "span 2" }}
                  >
                    {examsOn(addDays(weekStart, DAY_OFFSETS[day]))}
                    {between
                      .filter((entry) => entry.day === day)
                      .map((entry) => renderEntry(entry))}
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
                    className="bg-card border-border border-b-foreground/20 sticky left-0 z-20 flex flex-col justify-center border-r border-b px-2"
                  >
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        isBreak ? "text-muted-foreground" : "text-foreground",
                      )}
                    >
                      {slot.label}
                    </span>
                    <span className="text-muted-foreground text-sm tabular-nums">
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
                        !isBreak &&
                          isSchoolDay(day) &&
                          onAdd &&
                          "hover:bg-muted cursor-pointer",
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
              const dayIndex = DAYS.indexOf(entry.day);
              if (slotIndex < 0 || dayIndex < 0) return null;
              return renderEntry(entry, {
                gridColumn: parallel.includes(entry)
                  ? dayIndex * 2 + (entry.labGroup === "second" ? 3 : 2)
                  : dayIndex * 2 + 2 + " / span 2",
                gridRow: `${slotIndex + firstRow} / span ${entry.periodCount}`,
              });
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
          <DialogContent
            className="gap-4 sm:max-w-lg"
            // Else a phone opens its keyboard for the first field.
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              if (event.currentTarget instanceof HTMLElement)
                event.currentTarget.focus();
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              from.current?.focus();
            }}
          >
            <div className="space-y-1 pr-9">
              <div className="text-muted-foreground flex items-center gap-2 text-sm">
                {detail.labFinal && "Lab final · "}
                {detail.courseCode} {creditLabel(detail)}
              </div>
              <DialogTitle>{detail.courseTitle}</DialogTitle>
              <DialogDescription>
                {[
                  kindNames[detail.kind],
                  detail.day + ", " + formatShortDate(detail.date),
                  detail.startTime && detail.endTime
                    ? formatTimeRange(detail.startTime, detail.endTime)
                    : slotLabel(detail),
                  detail.room || "Room not set",
                  detail.labGroup && labLabels[detail.labGroup],
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </DialogDescription>
            </div>
            {detail.cancelled && (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-base">
                  {detail.movedTo
                    ? `This class was moved to ${detail.movedTo}.`
                    : detail.kind === "test"
                      ? "This class test was cancelled. " +
                        (detail.reason ?? "")
                      : "This class was cancelled. It does not count for attendance."}
                </p>
                {onRestore && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      onRestore(detail);
                      setDetail(null);
                    }}
                  >
                    {detail.movedTo ? "Move it back" : "Bring it back"}
                  </Button>
                )}
              </div>
            )}
            {detail.changed && (
              <p className="text-base font-semibold">{detail.changed}</p>
            )}
            <div className="min-w-0 space-y-1 text-sm">
              <TeacherNames
                teachers={detail.teacherNames.map((name) => ({
                  teacherName: name,
                  photo: courseInfo[detail.courseId]?.photos[name],
                }))}
                className="text-ink"
              />
              {detail.topics && <p className="break-words">{detail.topics}</p>}
            </div>
            {today && courseInfo[detail.courseId] && (
              <CourseDetails
                entry={detail}
                info={courseInfo[detail.courseId]}
                today={today}
                onEdit={
                  onEdit && !detail.cancelled
                    ? () => {
                        setDetail(null);
                        onEdit(detail, from.current);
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
