"use client";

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
import { timetableIssue } from "@/lib/schedule/timetable";
import {
  publishSectionAction,
  saveWeeklyMeetingAction,
} from "@/lib/schedule/actions";
import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";
import { Plus, GripVertical, Send } from "lucide-react";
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
  } | null>(null);
  const action = useScheduleAction();
  const [drag, setDrag] = useState<RoutineGridEntry | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const entries = weeklyTemplateEntries(data);
  const courses = new Map(data.courses.map((course) => [course.id, course]));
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
              "bg-muted sticky top-0 z-20 border-b text-center font-semibold",
            )}
          >
            <div
              role="columnheader"
              className="bg-muted sticky left-0 content-center border-r"
            >
              Day
            </div>
            {periods.map((slot) => (
              <div
                role="columnheader"
                key={slot.period}
                className="border-r py-2 last:border-0"
              >
                {slot.label}
                <span className="text-muted-foreground block font-normal tabular-nums">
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
                "relative min-h-24 shrink-0 grow grid-flow-row-dense border-b last:border-0",
              )}
            >
              <div
                role="rowheader"
                className="bg-muted sticky left-0 z-10 row-start-1 content-center border-r text-center font-semibold"
              >
                {day}
              </div>
              <div className="relative col-span-9 col-start-2 row-start-1 flex flex-col">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 grid grid-cols-9"
                >
                  {periods.map((slot) => (
                    <div key={slot.period} className="border-r last:border-0" />
                  ))}
                </div>
                <div className="relative grid flex-1 grid-flow-row-dense grid-cols-9">
                  {entries
                    .filter((entry) => entry.day === day)
                    .map((entry) => {
                      const group = entry.labGroup && labLabels[entry.labGroup];
                      const alternating = alternatingLab(
                        courses.get(entry.courseId),
                      );
                      const style = cn(
                        "hover:border-primary flex h-full w-full flex-col justify-center rounded-lg border p-2 text-left",
                        entry.kind === "lab" ? "bg-accent" : "bg-primary/5",
                      );
                      const content = (
                        <>
                          <strong>{entry.courseCode}</strong>
                          <span>{entry.teacherName}</span>
                          <span className="text-muted-foreground">
                            {[
                              entry.room,
                              group,
                              alternating && "Even weeks · alternates weekly",
                              courses.get(entry.courseId)?.labSwitchAfterWeek &&
                                "Swap after week " +
                                  courses.get(entry.courseId)
                                    ?.labSwitchAfterWeek,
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
                          className="p-1"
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
                {editable && (
                  <div className="relative grid grid-cols-9">
                    {periods.map((slot) => (
                      <button
                        key={slot.period}
                        type="button"
                        aria-label={
                          "Add class or lab " + day + " " + slot.label
                        }
                        className="text-muted-foreground hover:bg-accent hover:text-foreground flex h-8 items-center justify-center"
                        onClick={() =>
                          setEditor({ day, firstPeriod: slot.period })
                        }
                      >
                        <Plus aria-hidden className="size-4" />
                      </button>
                    ))}
                  </div>
                )}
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
              <DialogTitle>{selected.courseCode} settings</DialogTitle>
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
