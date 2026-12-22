"use client";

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
import { normalizeTime } from "@/lib/schedule/dates";
import type { FinalExamView, SemesterData } from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

export default function FinalEditorSheet({
  editing,
  close,
  data,
  initialDate,
  initialCourseId,
}: {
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
    editing?.examDate ?? initialDate ?? "",
  );
  const [startTime, setStartTime] = useState(
    normalizeTime(editing?.startTime) ?? "09:00",
  );
  const [endTime, setEndTime] = useState(
    normalizeTime(editing?.endTime) ?? "12:00",
  );
  const [room, setRoom] = useState(editing?.room ?? "");
  const [syllabus, setSyllabus] = useState(editing?.syllabus ?? "");
  const action = useScheduleAction();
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
        syllabus,
        expectedVersion: semester.version,
      }),
    );
    if (ok) close();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this " + label.toLowerCase() + "?")) return;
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
          <SheetTitle className="text-sm">{label}</SheetTitle>
          <SheetDescription className="sr-only">
            Edit {label.toLowerCase()}
          </SheetDescription>
          {editing && <CalendarEntryLink data={data} entry={editing} />}
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-6">
          {!courses.length ? (
            <p>
              {data.courses.length
                ? "No eligible courses remaining."
                : "Add a course in Semester setup first."}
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
                <div className="space-y-1.5">
                  <Label htmlFor="final-date">Date</Label>
                  <Input
                    id="final-date"
                    type="date"
                    value={examDate}
                    onChange={(event) => setExamDate(event.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="final-start">Start</Label>
                    <Input
                      id="final-start"
                      type="time"
                      value={startTime}
                      onChange={(event) => setStartTime(event.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="final-end">End</Label>
                    <Input
                      id="final-end"
                      type="time"
                      value={endTime}
                      onChange={(event) => setEndTime(event.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="final-room">Room</Label>
                  <Input
                    id="final-room"
                    value={room}
                    onChange={(event) => setRoom(event.target.value)}
                    placeholder="Exam Hall"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="final-syllabus">Syllabus</Label>
                  <Input
                    id="final-syllabus"
                    value={syllabus}
                    onChange={(event) => setSyllabus(event.target.value)}
                    placeholder="All chapters"
                  />
                </div>
              </div>

              <ActionError error={action.error} />
            </>
          )}
        </div>
        {courses.length > 0 && (
          <div className="bg-popover flex shrink-0 flex-wrap justify-end gap-2 border-t px-5 py-3">
            <Button onClick={save} disabled={action.pending || !examDate}>
              {action.pending ? "Saving…" : "Save " + label.toLowerCase()}
            </Button>
            {editing && (
              <Button
                variant="destructive"
                disabled={action.pending}
                onClick={() => remove(editing.id)}
              >
                Delete exam
              </Button>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
