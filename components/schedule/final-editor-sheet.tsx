"use client";

import ConfirmAction from "@/components/shared/confirm-action";
import CalendarEntryLink from "./calendar-entry-link";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  deleteFinalExamAction,
  saveFinalExamAction,
} from "@/lib/schedule/actions";
import { examClashes } from "@/lib/schedule/clashes";
import {
  dayNameForDate,
  isDateString,
  normalizeTime,
} from "@/lib/schedule/dates";
import { EXAM_HOURS, semesterDays } from "@/lib/schedule/semester-rules";
import type { FinalExamView, SemesterData } from "@/lib/schedule/types";

import ActionError from "./action-error";
import ClashNote from "./clash-note";
import { useScheduleAction } from "./use-schedule-action";

export default function FinalEditorSheet({
  editing,
  close,
  data,
  initialDate,
  initialCourseId,
  onMarks,
}: {
  /** Opens the editor's own marks in this exam. */
  onMarks?: () => void;
  editing?: FinalExamView;
  close: () => void;
  data: SemesterData;
  initialDate?: string;
  initialCourseId?: string;
}) {
  const { semester } = data;
  const label = "Semester exam";
  const courses = data.courses.filter(
    (c) =>
      c.type === "theory" &&
      (c.id === editing?.courseId ||
        !data.finalExams.some((exam) => exam.courseId === c.id)),
  );
  const [courseId, setCourseId] = useState(
    editing?.courseId ?? initialCourseId ?? courses[0]?.id ?? "",
  );
  const [examDate, setExamDate] = useState(
    initialDate ?? editing?.examDate ?? "",
  );
  const [startTime, setStartTime] = useState(
    normalizeTime(editing?.startTime) ?? "14:00",
  );
  const [endTime, setEndTime] = useState(
    normalizeTime(editing?.endTime) ?? "17:00",
  );
  const [room, setRoom] = useState(editing?.room ?? "");
  const action = useScheduleAction(
    JSON.stringify([courseId, examDate, startTime, endTime, room]),
  );
  const clashes = isDateString(examDate)
    ? examClashes(data, {
        teachers: [],
        room,
        day: dayNameForDate(examDate),
        date: examDate,
        start: startTime,
        end: endTime,
      })
    : [];
  const save = async () => {
    if (!courseId) {
      action.setError({ message: "Choose a course." });
      return;
    }
    const ok = await action.run(() =>
      saveFinalExamAction({
        id: editing?.id,
        semesterId: semester.id,
        seriesCode: semester.seriesCode,
        courseId,
        examDate,
        startTime,
        endTime,
        room,
        expectedVersion: semester.version,
      }),
    );
    if (ok) close();
  };

  const remove = async (id: string) => {
    const ok = await action.run(() =>
      deleteFinalExamAction({
        id,
        semesterId: semester.id,
        seriesCode: semester.seriesCode,
        expectedVersion: semester.version,
      }),
    );
    if (ok) close();
  };

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <SheetContent side="right" className="w-full sm:max-w-xl">
        <SheetHeader className="shrink-0 px-5 py-4 pr-14">
          <SheetTitle>{label}</SheetTitle>
          <SheetDescription className="sr-only">
            Edit {label.toLowerCase()}
          </SheetDescription>
          {editing && <CalendarEntryLink data={data} entry={editing} />}
          {onMarks && (
            <Button
              size="sm"
              variant="outline"
              className="self-start"
              onClick={onMarks}
            >
              My marks
            </Button>
          )}
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-6">
          {!courses.length ? (
            <p>
              {data.courses.length
                ? "Every theory has its semester exam already."
                : "Add a course in Semesters first."}
            </p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="final-course">Course</Label>
                  <Select
                    value={courseId}
                    onValueChange={setCourseId}
                    disabled={!!editing}
                  >
                    <SelectTrigger id="final-course" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.map((course) => (
                        <SelectItem key={course.id} value={course.id}>
                          {course.code} · {course.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="final-date">Date</Label>
                  <Input
                    id="final-date"
                    type="date"
                    {...semesterDays(data)}
                    value={examDate}
                    onChange={(event) => setExamDate(event.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:col-span-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="final-start">Start</Label>
                    <Input
                      id="final-start"
                      type="time"
                      {...EXAM_HOURS}
                      value={startTime}
                      onChange={(event) => setStartTime(event.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="final-end">End</Label>
                    <Input
                      id="final-end"
                      type="time"
                      {...EXAM_HOURS}
                      value={endTime}
                      onChange={(event) => setEndTime(event.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="final-room">Room</Label>
                  <Input
                    id="final-room"
                    value={room}
                    onChange={(event) => setRoom(event.target.value)}
                    placeholder="Exam Hall"
                  />
                </div>
              </div>

              <ClashNote notes={clashes} />
              <ActionError error={action.error} />
            </>
          )}
        </div>
        {courses.length > 0 && (
          <div className="bg-popover flex shrink-0 flex-wrap justify-end gap-2 border-t px-5 py-3">
            <Button onClick={save} disabled={action.pending || !examDate}>
              {action.pending ? "Saving…" : "Save " + label.toLowerCase()}
            </Button>
            {editing && !editing.marked && (
              <ConfirmAction
                title={"Delete this " + label.toLowerCase() + "?"}
                description="It disappears from everyone’s schedule."
                confirm="Delete"
                onConfirm={() => remove(editing.id)}
              >
                <Button
                  variant="ghost"
                  className="text-danger"
                  disabled={action.pending}
                >
                  Delete exam
                </Button>
              </ConfirmAction>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
