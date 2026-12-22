"use client";

import CalendarEntryLink from "./calendar-entry-link";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogDescription,
} from "@/components/ui/dialog";
import HeaderActions from "@/components/dashboard/header-actions";
import HeaderTool from "@/components/dashboard/header-tool";
import { Button } from "@/components/ui/button";
import { CourseSlot } from "./empty-slot";
import { timetableIssue, weeklyLimit } from "@/lib/schedule/timetable";
import {
  publishSectionAction,
  saveWeeklyMeetingAction,
} from "@/lib/schedule/actions";
import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";
import { GripVertical, Send } from "lucide-react";
import { PERIOD_SLOTS } from "@/constants";
import { SCHOOL_DAYS, weekStartFor } from "@/lib/schedule/dates";
import { alternatingLab, labLabels } from "@/lib/schedule/groups";
import { weeklyTemplateEntries } from "@/lib/schedule/routine";
import type {
  RoutineGridEntry,
  ScheduleDayName,
  SemesterData,
} from "@/lib/schedule/types";
import { cn } from "@/lib/utils";
import TeacherAvatar from "./teacher-avatar";
import RoutineEntryDialog from "./routine-entry-dialog";

const periods = PERIOD_SLOTS.filter((slot) => slot.period > 0);
const columns = "grid grid-cols-[4rem_repeat(9,minmax(7rem,1fr))]";

export default function WeeklyTemplate({
  data,
  editable,
}: {
  data: SemesterData;
  editable: boolean;
}) {
  const [editor, setEditor] = useState<{
    day: ScheduleDayName;
    firstPeriod: number;
    entry?: RoutineGridEntry;
    courseId?: string;
    group?: "first" | "second";
  } | null>(null);
  const action = useScheduleAction();
  const [drag, setDrag] = useState<RoutineGridEntry | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const entries = weeklyTemplateEntries(data);
  const courses = new Map(data.courses.map((course) => [course.id, course]));
  const available = data.courses.filter(
    (course) =>
      data.weeklyMeetings.filter((m) => m.courseId === course.id).length <
      weeklyLimit(course),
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
        <HeaderActions>
          <HeaderTool label="Publish timetable">
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Publish timetable"
              disabled={action.pending}
              onClick={publish}
            >
              <Send />
            </Button>
          </HeaderTool>
        </HeaderActions>
      )}
      <ActionError error={action.error} />
      <div
        role="table"
        aria-label="Timetable"
        className="bg-card min-h-0 flex-1 overflow-auto text-xs"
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
              className="bg-card text-muted-foreground sticky left-0 content-center border-r px-2 text-[11px] uppercase"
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
                <span className="text-muted-foreground block text-[11px] font-normal tabular-nums">
                  {slot.time}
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
                    const group =
                      occupying.length === 1 ? occupying[0].labGroup : null;
                    const parallel = group === "first" || group === "second";
                    return (
                      <div
                        className="relative border-r last:border-0"
                        key={slot.period}
                      >
                        {editable && (!occupying.length || parallel) && (
                          <CourseSlot
                            courses={
                              parallel
                                ? available.filter((c) => c.type === "lab")
                                : available
                            }
                            disabled={action.pending}
                            label={"Add class or lab " + day + " " + slot.label}
                            className={parallel ? "top-auto h-1/2" : undefined}
                            onChoose={(course) =>
                              setEditor({
                                day,
                                firstPeriod: slot.period,
                                courseId: course.id,
                                group: parallel
                                  ? group === "first"
                                    ? "second"
                                    : "first"
                                  : undefined,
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
                    .map((entry) => {
                      const group = entry.labGroup && labLabels[entry.labGroup];
                      const course = courses.get(entry.courseId);
                      const alternating = alternatingLab(course);
                      const assigned = [
                        entry.teacherAssignmentId,
                        entry.secondTeacherAssignmentId,
                      ].filter(Boolean);
                      const style = cn(
                        "pointer-events-auto flex w-full min-w-0 flex-1 flex-col gap-0.5 border-l-4 px-2 py-1 text-left text-xs hover:brightness-95 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
                        entry.kind === "lab"
                          ? "border-accent-foreground/60 bg-accent text-accent-foreground"
                          : "border-primary bg-secondary text-secondary-foreground",
                      );
                      const content = (
                        <>
                          <span className="flex flex-wrap items-baseline gap-x-1.5">
                            <strong>{entry.courseCode}</strong>
                            {course?.credits && (
                              <span className="text-muted-foreground text-[11px] font-medium whitespace-nowrap">
                                {Number(course.credits)} cr
                              </span>
                            )}
                          </span>
                          <span className="flex flex-wrap gap-x-2 gap-y-1">
                            {assigned.map((id) => {
                              const teacher = course?.teachers.find(
                                (t) => t.id === id,
                              );
                              const name =
                                teacher?.teacherName ?? "Teacher not set";
                              return (
                                <span
                                  key={id}
                                  title={name}
                                  className="flex max-w-full min-w-0 items-center gap-1"
                                >
                                  <TeacherAvatar
                                    compact
                                    name={name}
                                    photo={teacher?.photo}
                                  />
                                  <span className="truncate">{name}</span>
                                </span>
                              );
                            })}
                          </span>
                          <span className="text-muted-foreground text-[11px]">
                            {[
                              entry.room,
                              group,
                              alternating && "Even weeks · alternates weekly",
                              course?.labSwitchAfterWeek &&
                                "Swap after week " + course.labSwitchAfterWeek,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </>
                      );
                      return (
                        <div
                          key={entry.key}
                          role="cell"
                          aria-colindex={entry.firstPeriod + 1}
                          aria-colspan={entry.periodCount}
                          style={{
                            gridColumn:
                              entry.firstPeriod +
                              " / span " +
                              entry.periodCount,
                          }}
                          className={cn(
                            "flex min-w-0 flex-col",
                            entry.labGroup === "first" ||
                              entry.labGroup === "second"
                              ? "border-b"
                              : "row-span-2",
                          )}
                        >
                          <button
                            type="button"
                            className={cn(
                              style,
                              "relative",
                              editable &&
                                "cursor-grab pr-7 active:cursor-grabbing",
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
                            onClick={() =>
                              setEditor({
                                day,
                                firstPeriod: entry.firstPeriod,
                                entry,
                              })
                            }
                          >
                            {content}
                            {editable && (
                              <span
                                aria-hidden
                                className="absolute inset-y-0 right-0 flex w-7 touch-none items-center justify-center"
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
                                    touchTarget(event.clientX, event.clientY) ??
                                      null,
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
                                  move(day as ScheduleDayName, Number(period));
                                }}
                                onPointerCancel={endDrag}
                                onClick={(event) => event.stopPropagation()}
                              >
                                <GripVertical className="text-muted-foreground size-4" />
                              </span>
                            )}
                          </button>
                        </div>
                      );
                    })}
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[16] grid grid-cols-9"
                >
                  {periods.map((slot) => (
                    <div
                      key={slot.period}
                      className="border-foreground/20 border-r last:border-r-0"
                    />
                  ))}
                </div>
                {drag && (
                  <div
                    className="absolute inset-0 grid grid-cols-9"
                    aria-hidden
                  >
                    {periods.map(({ period }) => {
                      const key = day + ":" + period;
                      return (
                        <div
                          key={period}
                          data-drop-slot={key}
                          className={cn(
                            "border-r border-dashed",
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
      {!editable && selected && selectedMeeting && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setEditor(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-sm">
                {selected.courseCode} settings
              </DialogTitle>
              <DialogDescription>{selected.courseTitle}</DialogDescription>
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
              <dd>{selected.teacherName}</dd>
              {courses.get(selected.courseId)?.labSwitchAfterWeek && (
                <>
                  <dt>Swap after week</dt>
                  <dd>{courses.get(selected.courseId)?.labSwitchAfterWeek}</dd>
                </>
              )}
              {selectedMeeting.switchWeek && (
                <>
                  <dt>Switch week</dt>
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
