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
  deleteWeeklyMeetingAction,
  saveWeeklyMeetingAction,
} from "@/lib/schedule/actions";
import {
  DAY_OFFSETS,
  periodLabel,
  SCHOOL_DAYS,
  validatePeriodSpan,
} from "@/lib/schedule/dates";
import type { ScheduleDayName, SemesterData } from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

const PERIOD_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function RoutineEditorSheet({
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

  const firstCourse = data.courses[0];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [courseId, setCourseId] = useState(firstCourse?.id ?? "");
  const [teacherId, setTeacherId] = useState(
    firstCourse?.teachers[0]?.id ?? "",
  );
  const [day, setDay] = useState<ScheduleDayName>("Sat");
  const [firstPeriod, setFirstPeriod] = useState("1");
  const [periodCount, setPeriodCount] = useState("1");
  const [room, setRoom] = useState("");

  const action = useScheduleAction();
  const selectedCourse = data.courses.find((course) => course.id === courseId);
  const teachers = selectedCourse?.teachers ?? [];
  const periodNumber = Number(firstPeriod);
  const countOptions = PERIOD_OPTIONS.filter((count) =>
    validatePeriodSpan(periodNumber, count),
  );

  const resetForm = () => {
    setEditingId(null);
    const course = data.courses[0];
    setCourseId(course?.id ?? "");
    setTeacherId(course?.teachers[0]?.id ?? "");
    setDay("Sat");
    setFirstPeriod("1");
    setPeriodCount("1");
    setRoom("");
    action.setError(null);
  };

  const startEdit = (meeting: SemesterData["weeklyMeetings"][number]) => {
    setEditingId(meeting.id);
    setCourseId(meeting.courseId);
    setTeacherId(meeting.teacherAssignmentId);
    setDay(meeting.day);
    setFirstPeriod(String(meeting.firstPeriod));
    setPeriodCount(String(meeting.periodCount));
    setRoom(meeting.room);
    action.setError(null);
  };

  const save = async () => {
    const ok = await action.run(() =>
      saveWeeklyMeetingAction({
        id: editingId ?? undefined,
        semesterId: semester.id,
        seriesCode,
        courseId,
        teacherAssignmentId: teacherId,
        day,
        firstPeriod: Number(firstPeriod),
        periodCount: Number(periodCount),
        room,
        expectedVersion: semester.version,
      }),
    );
    if (ok) resetForm();
  };

  const remove = async (id: string) => {
    const ok = await action.run(() =>
      deleteWeeklyMeetingAction({
        id,
        semesterId: semester.id,
        seriesCode,
        expectedVersion: semester.version,
      }),
    );
    if (ok && editingId === id) resetForm();
  };

  const courseLabel = (id: string) => {
    const course = data.courses.find((item) => item.id === id);
    return course ? `${course.code} · ${course.title}` : "Unknown course";
  };
  const teacherLabel = (id: string) => {
    for (const course of data.courses) {
      const found = course.teachers.find((teacher) => teacher.id === id);
      if (found) return found.teacherName;
    }
    return "Teacher not set";
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Routine entries</SheetTitle>
          <SheetDescription>
            Add the weekly classes and labs for this series. Changes are
            rejected if two entries overlap.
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
              {editingId ? "Edit entry" : "Add entry"}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="meeting-course">Course</Label>
                <Select
                  value={courseId || undefined}
                  onValueChange={(value) => {
                    setCourseId(value);
                    const course = data.courses.find(
                      (item) => item.id === value,
                    );
                    setTeacherId(course?.teachers[0]?.id ?? "");
                  }}
                  disabled={archived || data.courses.length === 0}
                >
                  <SelectTrigger
                    id="meeting-course"
                    className="border-b-input w-full border-b px-2"
                  >
                    <SelectValue placeholder="Choose course" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.code} · {course.title} ({course.type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="meeting-teacher">Teacher</Label>
                <Select
                  value={teacherId || undefined}
                  onValueChange={setTeacherId}
                  disabled={archived || teachers.length === 0}
                >
                  <SelectTrigger
                    id="meeting-teacher"
                    className="border-b-input w-full border-b px-2"
                  >
                    <SelectValue placeholder="Choose teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id}>
                        {teacher.teacherName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="meeting-day">Day</Label>
                <Select
                  value={day}
                  onValueChange={(value) => setDay(value as ScheduleDayName)}
                  disabled={archived}
                >
                  <SelectTrigger
                    id="meeting-day"
                    className="border-b-input w-full border-b px-2"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SCHOOL_DAYS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <Label htmlFor="meeting-first-period">Start period</Label>
                  <Select
                    value={firstPeriod}
                    onValueChange={(value) => {
                      setFirstPeriod(value);
                      const nextNumber = Number(value);
                      const nextCount = Number(periodCount);
                      if (!validatePeriodSpan(nextNumber, nextCount)) {
                        setPeriodCount("1");
                      }
                    }}
                    disabled={archived}
                  >
                    <SelectTrigger
                      id="meeting-first-period"
                      className="border-b-input w-full border-b px-2"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PERIOD_OPTIONS.map((period) => (
                        <SelectItem key={period} value={String(period)}>
                          P{period}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="meeting-period-count">Periods</Label>
                  <Select
                    value={periodCount}
                    onValueChange={setPeriodCount}
                    disabled={archived}
                  >
                    <SelectTrigger
                      id="meeting-period-count"
                      className="border-b-input w-full border-b px-2"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {countOptions.map((count) => (
                        <SelectItem key={count} value={String(count)}>
                          {count}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="meeting-room">Room</Label>
                <Input
                  id="meeting-room"
                  value={room}
                  onChange={(event) => setRoom(event.target.value)}
                  placeholder="L-201 or Lab-3"
                  disabled={archived}
                />
              </div>
            </div>
            {!archived ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={save}
                  disabled={action.pending || !courseId || !teacherId}
                >
                  {editingId ? "Save entry" : "Add entry"}
                </Button>
                {editingId ? (
                  <Button type="button" variant="ghost" onClick={resetForm}>
                    Cancel edit
                  </Button>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold tracking-wide uppercase">
              Weekly entries ({data.weeklyMeetings.length})
            </h3>
            {data.weeklyMeetings.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No weekly entries have been saved yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {[...data.weeklyMeetings]
                  .sort(
                    (a, b) =>
                      DAY_OFFSETS[a.day] - DAY_OFFSETS[b.day] ||
                      a.firstPeriod - b.firstPeriod,
                  )
                  .map((meeting) => (
                    <li
                      key={meeting.id}
                      className="border-border flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold">
                          {courseLabel(meeting.courseId)}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {meeting.day} ·{" "}
                          {periodLabel(
                            meeting.firstPeriod,
                            meeting.periodCount,
                          )}{" "}
                          · {meeting.room} ·{" "}
                          {teacherLabel(meeting.teacherAssignmentId)}
                        </p>
                      </div>
                      {!archived ? (
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => startEdit(meeting)}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="destructive"
                            onClick={() => remove(meeting.id)}
                            disabled={action.pending}
                          >
                            Delete
                          </Button>
                        </div>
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
