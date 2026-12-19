"use client";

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
import { formatDateLabel, normalizeTime } from "@/lib/schedule/dates";
import type { FinalExamView, SemesterData } from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

export default function FinalEditorSheet({
  open,
  onOpenChange,
  data,
  seriesCode,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: SemesterData;
  seriesCode: string;
}) {
  const semester = data.semester;
  const archived = semester.state === "archived";
  const [editingId, setEditingId] = useState<string | null>(null);
  const [courseId, setCourseId] = useState(data.courses[0]?.id ?? "");
  const [examDate, setExamDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("12:00");
  const [room, setRoom] = useState("");
  const [syllabus, setSyllabus] = useState("");
  const action = useScheduleAction();

  const courseLabel = (id: string) => {
    const course = data.courses.find((item) => item.id === id);
    return course ? `${course.code} · ${course.title}` : "Course";
  };

  const resetForm = () => {
    setEditingId(null);
    setCourseId(data.courses[0]?.id ?? "");
    setExamDate("");
    setStartTime("09:00");
    setEndTime("12:00");
    setRoom("");
    setSyllabus("");
    action.setError(null);
  };

  const startEdit = (exam: FinalExamView) => {
    setEditingId(exam.id);
    setCourseId(exam.courseId);
    setExamDate(exam.examDate);
    setStartTime(normalizeTime(exam.startTime) ?? "09:00");
    setEndTime(normalizeTime(exam.endTime) ?? "12:00");
    setRoom(exam.room ?? "");
    setSyllabus(exam.syllabus ?? "");
    action.setError(null);
  };

  const save = async () => {
    if (!courseId) {
      action.setError({ message: "Choose a course for the final exam." });
      return;
    }
    const ok = await action.run(() =>
      saveFinalExamAction({
        id: editingId ?? undefined,
        semesterId: semester.id,
        seriesCode,
        courseId,
        examDate,
        startTime,
        endTime,
        room,
        syllabus,
        expectedVersion: semester.version,
      }),
    );
    if (ok) resetForm();
  };

  const remove = async (id: string) => {
    const ok = await action.run(() =>
      deleteFinalExamAction({
        id,
        semesterId: semester.id,
        seriesCode,
        expectedVersion: semester.version,
      }),
    );
    if (ok && editingId === id) resetForm();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Final exams</SheetTitle>
          <SheetDescription>
            Confirm the date, time range, room, and syllabus for each course
            final. One final is kept per course.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
          {archived ? (
            <p className="text-muted-foreground text-sm">
              Archived semesters are read only.
            </p>
          ) : null}
          <ActionError error={action.error} />

          <section className="space-y-3">
            <h3 className="text-sm font-semibold tracking-wide uppercase">
              {editingId ? "Edit final exam" : "Add or update a final exam"}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="final-course">Course</Label>
                <Select
                  value={courseId || undefined}
                  onValueChange={(value) => {
                    setCourseId(value);
                    const existing = data.finalExams.find(
                      (exam) => exam.courseId === value,
                    );
                    if (existing && existing.id !== editingId) {
                      startEdit(existing);
                    }
                  }}
                  disabled={archived || data.courses.length === 0}
                >
                  <SelectTrigger
                    id="final-course"
                    className="border-b-input w-full border-b px-2"
                  >
                    <SelectValue placeholder="Choose course" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.code} · {course.title}
                        {data.finalExams.some(
                          (exam) => exam.courseId === course.id,
                        )
                          ? " · final set"
                          : ""}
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
                  disabled={archived}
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
                    disabled={archived}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="final-end">End</Label>
                  <Input
                    id="final-end"
                    type="time"
                    value={endTime}
                    onChange={(event) => setEndTime(event.target.value)}
                    disabled={archived}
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
                  disabled={archived}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="final-syllabus">Syllabus</Label>
                <Input
                  id="final-syllabus"
                  value={syllabus}
                  onChange={(event) => setSyllabus(event.target.value)}
                  placeholder="All chapters"
                  disabled={archived}
                />
              </div>
            </div>
            {!archived ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={save}
                  disabled={action.pending || !examDate}
                >
                  Save final exam
                </Button>
                {editingId ? (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={resetForm}
                    >
                      Cancel edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => remove(editingId)}
                      disabled={action.pending}
                    >
                      Delete final
                    </Button>
                  </>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold tracking-wide uppercase">
              Saved finals ({data.finalExams.length})
            </h3>
            {data.finalExams.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No final exams have been confirmed yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {[...data.finalExams]
                  .sort((a, b) => a.examDate.localeCompare(b.examDate))
                  .map((exam) => (
                    <li
                      key={exam.id}
                      className="border-border flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold">
                          {courseLabel(exam.courseId)}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {formatDateLabel(exam.examDate)} · {exam.startTime} to{" "}
                          {exam.endTime}
                          {exam.room ? ` · ${exam.room}` : ""}
                        </p>
                      </div>
                      {!archived ? (
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => startEdit(exam)}
                        >
                          Edit
                        </Button>
                      ) : null}
                    </li>
                  ))}
              </ul>
            )}
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
