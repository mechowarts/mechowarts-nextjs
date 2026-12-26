"use client";

import CalendarEntryLink from "./calendar-entry-link";

import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogDescription,
} from "@/components/ui/dialog";
import { ToolbarActions } from "@/components/shared/toolbar";
import { Button } from "@/components/ui/button";
import { CourseSlot } from "./empty-slot";
import { routineEntryStyle } from "./routine-entry-style";
import {
  LAB_STARTS,
  LAB_PERIODS,
  labsBeside,
  timetableIssue,
  waitsForGroup,
  weeklySlotAvailable,
} from "@/lib/schedule/timetable";
import {
  publishSectionAction,
  saveWeeklyMeetingAction,
} from "@/lib/schedule/actions";
import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";
import { GripVertical, Send } from "lucide-react";
import { PERIOD_SLOTS } from "@/constants";
import {
  SCHOOL_DAYS,
  weekStartFor,
  formatTime12,
  periodStartTime,
} from "@/lib/schedule/dates";
import { alternatingLab, labLabels } from "@/lib/schedule/groups";
import { weeklyTemplateEntries } from "@/lib/schedule/routine";
import { namedTeachers, shortName } from "@/lib/schedule/teachers";
import type {
  RoutineGridEntry,
  ScheduleDayName,
  SemesterData,
} from "@/lib/schedule/types";
import { cn } from "@/lib/utils";
import TeacherAvatar from "./teacher-avatar";
import TeacherNames from "./teacher-names";
import RoutineEntryDialog from "./routine-entry-dialog";

const periods = PERIOD_SLOTS.filter((slot) => slot.period > 0);
const columns = "grid grid-cols-[4rem_repeat(9,minmax(7rem,1fr))]";

export default function WeeklyTemplate({
  data,
  editable,
  list = false,
}: {
  data: SemesterData;
  editable: boolean;
  list?: boolean;
}) {
  const [editor, setEditor] = useState<{
    day: ScheduleDayName;
    firstPeriod: number;
    entry?: RoutineGridEntry;
    courseId?: string;
    labGroup?: "first" | "second";
  } | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const action = useScheduleAction(String(data.semester.version));
  const [drag, setDrag] = useState<RoutineGridEntry | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const entries = weeklyTemplateEntries(data);
  const courses = new Map(data.courses.map((course) => [course.id, course]));
  const teachersOf = (entry: RoutineGridEntry) =>
    namedTeachers(entry.teacherNames, courses.get(entry.courseId)?.teachers);
  const available = data.courses.filter((course) =>
    weeklySlotAvailable(course, data.weeklyMeetings),
  );
  const waiting = data.courses
    .filter((course) => waitsForGroup(course, data.weeklyMeetings))
    .map(
      ({ code }) =>
        `${code} needs a group for its first class. Then it can have a second one.`,
    );
  function endDrag() {
    setDrag(null);
    setOver(null);
  }
  function move(day: ScheduleDayName, firstPeriod: number) {
    endDrag();
    if (
      !editable ||
      action.pending ||
      !drag ||
      (drag.kind === "lab" && !LAB_STARTS.includes(firstPeriod)) ||
      (drag.day === day && drag.firstPeriod === firstPeriod)
    )
      return;
    const meeting = data.weeklyMeetings.find(
      (item) => item.id === drag.weeklyMeetingId,
    );
    if (!meeting) return;
    void action.run(() =>
      saveWeeklyMeetingAction({
        ...meeting,
        periodCount: drag.kind === "lab" ? LAB_PERIODS : meeting.periodCount,
        day,
        firstPeriod,
        semesterId: data.semester.id,
        seriesCode: data.semester.seriesCode,
        expectedVersion: data.semester.version,
      }),
    );
  }
  function touchTarget(x: number, y: number) {
    return document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>("[data-drop-slot]")?.dataset.dropSlot;
  }
  function publish() {
    const issue = timetableIssue(data);
    if (issue) return action.setError({ message: issue });
    void action.run(() =>
      publishSectionAction({
        semesterId: data.semester.id,
        seriesCode: data.semester.seriesCode,
        section: "routine",
        expectedVersion: data.semester.version,
      }),
    );
  }
  const selected = editor?.entry;
  const selectedMeeting = data.weeklyMeetings.find(
    (m) => m.id === selected?.weeklyMeetingId,
  );
  return (
    <>
      {editable && !data.semester.routinePublishedAt && (
        <ToolbarActions>
          <Button disabled={action.pending} onClick={publish}>
            <Send aria-hidden />
            Publish timetable
          </Button>
        </ToolbarActions>
      )}
      <ActionError error={action.error} />
      {list ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-4.5 py-6 lg:px-7.5">
          <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
            {SCHOOL_DAYS.map((day) => {
              const classes = entries
                .filter((entry) => entry.day === day)
                .sort((a, b) => a.firstPeriod - b.firstPeriod);
              return (
                <section key={day}>
                  <h2 className="text-section mb-2">{day}</h2>
                  {!classes.length ? (
                    <p className="text-muted-foreground text-sm">No classes.</p>
                  ) : (
                    <ul className="border-line divide-line divide-y border-y">
                      {classes.map((entry) => (
                        <li key={entry.key}>
                          <button
                            className="group flex w-full items-start gap-4 py-3 text-left text-base"
                            onClick={(event) => {
                              trigger.current = event.currentTarget;
                              setEditor({
                                day,
                                firstPeriod: entry.firstPeriod,
                                entry,
                              });
                            }}
                          >
                            <span className="text-muted-foreground w-17 shrink-0 text-sm leading-6 font-normal tabular-nums">
                              {formatTime12(periodStartTime(entry.firstPeriod))}
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col gap-1">
                              <span className="font-semibold group-hover:underline">
                                {entry.courseTitle}
                              </span>
                              <span className="text-muted-foreground text-sm leading-relaxed">
                                {[
                                  entry.courseCode,
                                  entry.room,
                                  entry.labGroup && labLabels[entry.labGroup],
                                  alternatingLab(courses.get(entry.courseId)) &&
                                    "Alternates weekly",
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                              <TeacherNames
                                teachers={teachersOf(entry)}
                                className="text-muted-foreground text-sm"
                              />
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      ) : (
        <div
          role="table"
          aria-label="Timetable"
          className="bg-card min-h-0 flex-1 overflow-auto text-sm"
        >
          <div className="flex min-h-full min-w-[67rem] flex-col">
            <div
              role="row"
              className={cn(
                columns,
                "bg-card sticky top-0 z-20 border-b text-left font-semibold",
              )}
            >
              <div
                role="columnheader"
                className="bg-card text-muted-foreground sticky left-0 content-center border-r px-2 text-sm"
              >
                Day
              </div>
              {periods.map((slot) => (
                <div
                  role="columnheader"
                  key={slot.period}
                  className="border-r p-2 last:border-0"
                >
                  {slot.label}
                  <span className="text-muted-foreground block text-sm font-normal tabular-nums">
                    {formatTime12(slot.time)}
                  </span>
                </div>
              ))}
            </div>
            {SCHOOL_DAYS.map((day) => (
              <div
                role="row"
                key={day}
                className={cn(
                  columns,
                  "relative min-h-16 shrink-0 grow grid-flow-row-dense border-b last:border-0",
                )}
              >
                <div
                  role="rowheader"
                  className="bg-card sticky left-0 z-10 row-start-1 border-r p-2 font-semibold"
                >
                  {day}
                </div>
                <div className="relative col-span-9 col-start-2 row-start-1 flex flex-col">
                  <div className="absolute inset-0 grid grid-cols-9">
                    {periods.map((slot) => {
                      const occupying = entries.filter(
                        (e) =>
                          e.day === day &&
                          e.firstPeriod <= slot.period &&
                          slot.period < e.firstPeriod + e.periodCount,
                      );
                      const labFits =
                        LAB_STARTS.includes(slot.period) &&
                        !entries.some(
                          (e) =>
                            e.day === day &&
                            e.firstPeriod < slot.period + LAB_PERIODS &&
                            e.firstPeriod + e.periodCount > slot.period,
                        );
                      return (
                        <div
                          className="border-foreground/20 relative border-r last:border-0"
                          key={slot.period}
                        >
                          {editable && !occupying.length && (
                            <CourseSlot
                              courses={available.filter(
                                (c) => c.type !== "lab" || labFits,
                              )}
                              missing={labFits ? waiting : []}
                              disabled={action.pending}
                              label={
                                "Add class or lab " + day + " " + slot.label
                              }
                              onChoose={(course) =>
                                setEditor({
                                  day,
                                  firstPeriod: slot.period,
                                  courseId: course.id,
                                })
                              }
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="pointer-events-none relative grid flex-1 grid-flow-row-dense grid-cols-9 grid-rows-2">
                    {entries
                      .filter((entry) => entry.day === day)
                      .flatMap((entry) => {
                        const meeting = data.weeklyMeetings.find(
                          (m) => m.id === entry.weeklyMeetingId,
                        );
                        const beside =
                          editable && meeting && labsBeside(meeting, data);
                        const group =
                          entry.labGroup && labLabels[entry.labGroup];
                        const course = courses.get(entry.courseId);
                        const alternating = alternatingLab(course);
                        const parallel =
                          entry.kind === "lab" &&
                          entries.some(
                            (other) =>
                              other.key !== entry.key &&
                              other.day === day &&
                              other.firstPeriod === entry.firstPeriod,
                          );
                        const assigned = [
                          entry.teacherAssignmentId,
                          entry.secondTeacherAssignmentId,
                        ].filter(Boolean);
                        const style = cn(
                          routineEntryStyle,
                          "pointer-events-auto",
                          entry.kind === "lab"
                            ? "border-accent-foreground/60 bg-accent"
                            : "border-primary bg-secondary",
                        );
                        const content = (
                          <>
                            <span className="flex w-full items-center gap-1">
                              <span className="min-w-0 flex-1 truncate font-semibold">
                                {entry.courseCode}
                              </span>
                              {course?.credits && (
                                <span className="shrink-0 text-sm font-semibold">
                                  {Number(course.credits)} cr
                                </span>
                              )}
                            </span>
                            <span className="text-muted-foreground flex max-w-full flex-wrap gap-x-2 gap-y-1 text-sm">
                              {assigned.map((id) => {
                                const teacher = course?.teachers.find(
                                  (t) => t.id === id,
                                );
                                const name =
                                  teacher?.teacherName ?? "Teacher not set";
                                const short = teacher && shortName(teacher);
                                return (
                                  <span
                                    key={id}
                                    title={name}
                                    className="flex max-w-full min-w-0 items-center gap-1"
                                  >
                                    <TeacherAvatar
                                      size="xs"
                                      name={name}
                                      photo={teacher?.photo}
                                    />
                                    <span className="truncate">
                                      {short ?? name}
                                    </span>
                                  </span>
                                );
                              })}
                            </span>
                            <span className="text-muted-foreground max-w-full truncate text-sm">
                              {[
                                entry.room,
                                group,
                                alternating && "Even weeks · alternates weekly",
                                group &&
                                  course?.labSwitchAfterWeek &&
                                  "Swap after week " +
                                    course.labSwitchAfterWeek,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </>
                        );
                        const place = {
                          gridColumn:
                            entry.firstPeriod + " / span " + entry.periodCount,
                        };
                        return [
                          <div
                            key={entry.key}
                            role="cell"
                            aria-colindex={entry.firstPeriod + 1}
                            aria-colspan={entry.periodCount}
                            style={place}
                            className={cn(
                              "relative flex min-w-0 flex-col",
                              parallel || beside ? "border-b" : "row-span-2",
                            )}
                          >
                            <button
                              type="button"
                              className={cn(
                                style,
                                "relative",
                                editable &&
                                  "cursor-grab active:cursor-grabbing [&>span:nth-child(2)]:pr-5 [&>span:nth-child(3)]:pr-5",
                              )}
                              disabled={action.pending}
                              draggable={editable}
                              onDragStart={(event) => {
                                if (!editable) return;
                                event.dataTransfer.effectAllowed = "move";
                                event.dataTransfer.setData(
                                  "text/plain",
                                  entry.key,
                                );
                                setDrag(entry);
                              }}
                              onDragEnd={endDrag}
                              onClick={(event) => {
                                trigger.current = event.currentTarget;
                                setEditor({
                                  day,
                                  firstPeriod: entry.firstPeriod,
                                  entry,
                                });
                              }}
                            >
                              {content}
                              {editable && (
                                <span
                                  aria-hidden
                                  className="absolute top-5 right-0 bottom-0 flex w-7 touch-none items-center justify-center"
                                  onPointerDown={(event) => {
                                    if (event.pointerType !== "touch") return;
                                    event.currentTarget.setPointerCapture(
                                      event.pointerId,
                                    );
                                    setDrag(entry);
                                  }}
                                  onPointerMove={(event) => {
                                    if (
                                      !event.currentTarget.hasPointerCapture(
                                        event.pointerId,
                                      )
                                    )
                                      return;
                                    setOver(
                                      touchTarget(
                                        event.clientX,
                                        event.clientY,
                                      ) ?? null,
                                    );
                                  }}
                                  onPointerUp={(event) => {
                                    if (
                                      !event.currentTarget.hasPointerCapture(
                                        event.pointerId,
                                      )
                                    )
                                      return;
                                    const slot = touchTarget(
                                      event.clientX,
                                      event.clientY,
                                    );
                                    if (!slot) return endDrag();
                                    const [day, period] = slot.split(":");
                                    move(
                                      day as ScheduleDayName,
                                      Number(period),
                                    );
                                  }}
                                  onPointerCancel={endDrag}
                                  onClick={(event) => event.stopPropagation()}
                                >
                                  <GripVertical className="text-muted-foreground size-4" />
                                </span>
                              )}
                            </button>
                          </div>,
                          beside && (
                            <div
                              key={entry.key + ":beside"}
                              role="cell"
                              style={place}
                              className="pointer-events-auto relative min-h-11"
                            >
                              <CourseSlot
                                courses={beside.labs}
                                disabled={action.pending}
                                label={`Add a lab for ${labLabels[beside.labGroup]} ${day} P${entry.firstPeriod}`}
                                text={`Add for ${labLabels[beside.labGroup]}`}
                                className="bg-card text-muted-foreground"
                                onChoose={(course) =>
                                  setEditor({
                                    day,
                                    firstPeriod: entry.firstPeriod,
                                    courseId: course.id,
                                    labGroup: beside.labGroup,
                                  })
                                }
                              />
                            </div>
                          ),
                        ];
                      })}
                  </div>
                  {drag && (
                    <div
                      className="absolute inset-0 grid grid-cols-9"
                      aria-hidden
                    >
                      {periods.map(({ period }) => {
                        if (drag.kind === "lab" && !LAB_STARTS.includes(period))
                          return null;
                        const key = day + ":" + period;
                        return (
                          <div
                            key={period}
                            data-drop-slot={key}
                            className={cn(
                              "border-r border-dashed",
                              drag.kind === "lab" && "col-span-3",
                              over === key &&
                                "bg-primary/15 ring-primary ring-2 ring-inset",
                            )}
                            onDragOver={(event) => {
                              event.preventDefault();
                              event.dataTransfer.dropEffect = "move";
                              setOver(key);
                            }}
                            onDrop={(event) => {
                              event.preventDefault();
                              move(day, period);
                            }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {!editable && selected && selectedMeeting && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setEditor(null);
          }}
        >
          <DialogContent
            onCloseAutoFocus={(event) => {
              if (trigger.current?.isConnected) {
                event.preventDefault();
                trigger.current.focus();
              }
            }}
          >
            <DialogHeader>
              <DialogTitle>{selected.courseTitle}</DialogTitle>
              <DialogDescription>{selected.courseCode}</DialogDescription>
            </DialogHeader>
            <dl className="grid grid-cols-[auto_1fr] gap-3">
              <dt>Schedule</dt>
              <dd>
                {selected.day} · P{selected.firstPeriod}
                {selected.periodCount > 1 &&
                  "-P" + (selected.firstPeriod + selected.periodCount - 1)}
              </dd>
              <dt>Room</dt>
              <dd>{selected.room}</dd>
              <dt>Teacher</dt>
              <dd>
                <TeacherNames teachers={teachersOf(selected)} />
              </dd>
              {selected.labGroup &&
                courses.get(selected.courseId)?.labSwitchAfterWeek && (
                  <>
                    <dt>Swap after week</dt>
                    <dd>
                      {courses.get(selected.courseId)?.labSwitchAfterWeek}
                    </dd>
                  </>
                )}
              {selectedMeeting.switchWeek && (
                <>
                  <dt>Teachers switch in week</dt>
                  <dd>{selectedMeeting.switchWeek}</dd>
                </>
              )}
              {selected.kind === "lab" && (
                <>
                  <dt>Lab group</dt>
                  <dd>
                    {selected.labGroup
                      ? labLabels[selected.labGroup]
                      : "All rolls"}
                    {alternatingLab(courses.get(selected.courseId)) &&
                      " (even weeks, alternates weekly)"}
                  </dd>
                </>
              )}
            </dl>
            <CalendarEntryLink data={data} entry={selected} />
          </DialogContent>
        </Dialog>
      )}
      {editable && editor && (
        <RoutineEntryDialog
          weeklyOnly
          data={data}
          initial={editor}
          weekStart={weekStartFor(data.semester.firstTeachingDate)}
          close={() => setEditor(null)}
        />
      )}
    </>
  );
}
