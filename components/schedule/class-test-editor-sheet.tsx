"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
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
  addClassTestAction,
  deleteClassTestAction,
  saveClassTestAction,
} from "@/lib/schedule/actions";
import {
  formatDateLabel,
  SCHOOL_DAYS,
  normalizeTime,
  periodLabel,
  periodStartTime,
  periodEndTime,
  validatePeriodSpan,
} from "@/lib/schedule/dates";
import type {
  ClassTestState,
  ScheduleDayName,
  ClassTestView,
  SemesterData,
} from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

const PERIOD_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function stateLabel(state: ClassTestState) {
  if (state === "confirmed") return "Confirmed";
  if (state === "cancelled") return "Cancelled";
  return "Tentative";
}

export default function ClassTestEditorSheet({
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
  const theoryCourses = data.courses.filter(
    (course) => course.type === "theory",
  );
  const firstCourse = theoryCourses[0];

  const [courseId, setCourseId] = useState(firstCourse?.id ?? "");
  const [teacherId, setTeacherId] = useState(
    firstCourse?.teachers[0]?.id ?? "",
  );
  const [plannedDay, setPlannedDay] = useState<ScheduleDayName | null>(null);
  const [plannedWeek, setPlannedWeek] = useState("4");

  const [editing, setEditing] = useState<ClassTestView | null>(null);
  const [state, setState] = useState<ClassTestState>("confirmed");
  const [date, setDate] = useState("");
  const [timeMode, setTimeMode] = useState<"period" | "custom" | "unset">(
    "period",
  );
  const [periodStart, setPeriodStart] = useState("1");
  const [periodCount, setPeriodCount] = useState("2");
  const [customStart, setCustomStart] = useState("09:00");
  const [customEnd, setCustomEnd] = useState("10:00");
  const [room, setRoom] = useState("");
  const [topics, setTopics] = useState("");
  const [notice, setNotice] = useState("");

  const createAction = useScheduleAction();
  const editAction = useScheduleAction();

  const selectedCourse = theoryCourses.find((course) => course.id === courseId);
  const teachers = selectedCourse?.teachers ?? [];
  const countOptions = PERIOD_OPTIONS.filter((count) =>
    validatePeriodSpan(Number(periodStart), count),
  );

  const courseLabel = (id: string) => {
    const course = data.courses.find((item) => item.id === id);
    return course ? `${course.code} · ${course.title}` : "Course";
  };
  const teacherName = (id: string) =>
    data.courses
      .flatMap((course) => course.teachers)
      .find((item) => item.id === id)?.teacherName ?? "Teacher not set";

  const dayPicker = (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="planned-day">Planned day</Label>
      <Select
        value={plannedDay ?? "unset"}
        onValueChange={(v) =>
          setPlannedDay(v === "unset" ? null : (v as ScheduleDayName))
        }
      >
        <SelectTrigger id="planned-day" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="unset">Not set</SelectItem>
            {SCHOOL_DAYS.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
  const resetForm = () => {
    setEditing(null);
    setPlannedDay(null);
    setPlannedWeek("4");
    setState("confirmed");
    setDate("");
    setTimeMode("period");
    setPeriodStart("1");
    setPeriodCount("2");
    setCustomStart("09:00");
    setCustomEnd("10:00");
    setRoom("");
    setTopics("");
    setNotice("");
    editAction.setError(null);
  };

  const startEdit = (test: ClassTestView) => {
    setEditing(test);
    requestAnimationFrame(() => document.getElementById("test-state")?.focus());
    setPlannedDay(test.plannedDay ?? null);
    setCourseId(test.courseId);
    setTeacherId(test.teacherAssignmentId);
    setPlannedWeek(test.plannedWeek ? String(test.plannedWeek) : "");
    setState(test.state);
    setDate(test.confirmedDate ?? "");
    if (test.customStartTime && test.customEndTime) {
      setTimeMode("custom");
      setCustomStart(normalizeTime(test.customStartTime) ?? "09:00");
      setCustomEnd(normalizeTime(test.customEndTime) ?? "10:00");
    } else {
      setTimeMode(test.periodStart ? "period" : "unset");
      setPeriodStart(String(test.periodStart ?? 1));
      setPeriodCount(String(test.periodCount ?? 2));
    }
    setRoom(test.room ?? "");
    setTopics(test.topics ?? "");
    setNotice(test.cancellationNotice ?? "");
    editAction.setError(null);
  };

  const addTest = async () => {
    const ok = await createAction.run(() =>
      addClassTestAction({
        semesterId: semester.id,
        seriesCode,
        courseId,
        teacherAssignmentId: teacherId,
        plannedDay,
        plannedWeek: plannedWeek ? Number(plannedWeek) : null,
        expectedVersion: semester.version,
      }),
    );
    if (ok) createAction.setError(null);
  };

  const saveEdit = async () => {
    if (!editing) return;
    const ok = await editAction.run(() =>
      saveClassTestAction({
        id: editing.id,
        semesterId: semester.id,
        seriesCode,
        courseId: editing.courseId,
        teacherAssignmentId: editing.teacherAssignmentId,
        plannedDay,
        plannedWeek: plannedWeek ? Number(plannedWeek) : null,
        state,
        confirmedDate: state === "planned" ? null : date,
        timeMode: timeMode === "unset" ? "period" : timeMode,
        periodStart: timeMode === "period" ? Number(periodStart) : null,
        periodCount: timeMode === "period" ? Number(periodCount) : null,
        customStartTime: timeMode === "custom" ? customStart : null,
        customEndTime: timeMode === "custom" ? customEnd : null,
        room,
        topics,
        cancellationNotice: state === "cancelled" ? notice : null,
        expectedVersion: semester.version,
      }),
    );
    if (ok) resetForm();
  };

  const removeTest = async (id: string) => {
    const ok = await editAction.run(() =>
      deleteClassTestAction({
        id,
        semesterId: semester.id,
        seriesCode,
        expectedVersion: semester.version,
      }),
    );
    if (ok && editing?.id === id) resetForm();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>Class tests</SheetTitle>
          <SheetDescription>
            Add test slots, then confirm the date and time. Confirmed tests
            replace the overlapping lecture for that date only.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
          {archived ? (
            <p className="text-muted-foreground text-sm">
              Archived semesters are read only.
            </p>
          ) : null}
          <ActionError error={createAction.error} />
          <ActionError error={editAction.error} />

          {!archived && !editing ? (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold tracking-wide uppercase">
                Add a test slot
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="test-course">Course</Label>
                  <Select
                    value={courseId || undefined}
                    onValueChange={(value) => {
                      setCourseId(value);
                      const course = theoryCourses.find(
                        (item) => item.id === value,
                      );
                      setTeacherId(course?.teachers[0]?.id ?? "");
                    }}
                  >
                    <SelectTrigger
                      id="test-course"
                      className="border-b-input w-full border-b px-2"
                    >
                      <SelectValue placeholder="Choose theory course" />
                    </SelectTrigger>
                    <SelectContent>
                      {theoryCourses.map((course) => (
                        <SelectItem key={course.id} value={course.id}>
                          {course.code} · {course.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="test-teacher">Teacher</Label>
                  <Select
                    value={teacherId || undefined}
                    onValueChange={setTeacherId}
                    disabled={teachers.length === 0}
                  >
                    <SelectTrigger
                      id="test-teacher"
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
                  <Label htmlFor="test-planned-week">
                    Planned teaching week (optional)
                  </Label>
                  <Input
                    id="test-planned-week"
                    type="number"
                    min={1}
                    max={60}
                    value={plannedWeek}
                    onChange={(event) => setPlannedWeek(event.target.value)}
                    placeholder="4"
                  />
                </div>
                {dayPicker}
              </div>
              <Button
                type="button"
                size="sm"
                onClick={addTest}
                disabled={
                  createAction.pending || !courseId || !teacherId || !semester
                }
              >
                Add test slot
              </Button>
              <p className="text-muted-foreground text-xs">
                Week 4 is a common starting point. The saved week is the actual
                tentative week shown to students.
              </p>
            </section>
          ) : null}

          {editing ? (
            <section className="border-border bg-muted/20 space-y-3 rounded-lg border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">Edit test</h3>
                  <p className="text-muted-foreground text-xs">
                    {courseLabel(editing.courseId)} ·{" "}
                    {teacherName(editing.teacherAssignmentId)} · Slot{" "}
                    {editing.slotNumber}
                  </p>
                </div>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={resetForm}
                >
                  Close
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="test-state">State</Label>
                  <Select
                    value={state}
                    onValueChange={(value) => setState(value as ClassTestState)}
                  >
                    <SelectTrigger
                      id="test-state"
                      className="border-b-input w-full border-b px-2"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planned">Tentative</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {state !== "planned" ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="test-date">Date</Label>
                    <Input
                      id="test-date"
                      type="date"
                      value={date}
                      onChange={(event) => setDate(event.target.value)}
                    />
                  </div>
                ) : null}
                <div className="space-y-1.5">
                  <Label htmlFor="test-planned-week-edit">Planned week</Label>
                  <Input
                    id="test-planned-week-edit"
                    type="number"
                    min={1}
                    max={60}
                    value={plannedWeek}
                    onChange={(event) => setPlannedWeek(event.target.value)}
                    placeholder="Optional"
                  />
                </div>
                {dayPicker}
                <div className="space-y-1.5">
                  <Label htmlFor="test-time-mode">Time source</Label>
                  <Select
                    value={timeMode}
                    onValueChange={(value) =>
                      setTimeMode(value as "period" | "custom" | "unset")
                    }
                  >
                    <SelectTrigger
                      id="test-time-mode"
                      className="border-b-input w-full border-b px-2"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unset">Time not set</SelectItem>
                      <SelectItem value="period">Class periods</SelectItem>
                      <SelectItem value="custom">Custom times</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {timeMode === "unset" ? null : timeMode === "period" ? (
                  <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="test-period-start">Start period</Label>
                      <Select
                        value={periodStart}
                        onValueChange={(value) => {
                          setPeriodStart(value);
                          if (
                            !validatePeriodSpan(
                              Number(value),
                              Number(periodCount),
                            )
                          ) {
                            setPeriodCount("1");
                          }
                        }}
                      >
                        <SelectTrigger
                          id="test-period-start"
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
                      <Label htmlFor="test-period-count">Periods</Label>
                      <Select
                        value={periodCount}
                        onValueChange={setPeriodCount}
                      >
                        <SelectTrigger
                          id="test-period-count"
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
                ) : (
                  <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="test-custom-start">Start time</Label>
                      <Input
                        id="test-custom-start"
                        type="time"
                        value={customStart}
                        onChange={(event) => setCustomStart(event.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="test-custom-end">End time</Label>
                      <Input
                        id="test-custom-end"
                        type="time"
                        value={customEnd}
                        onChange={(event) => setCustomEnd(event.target.value)}
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="test-room">Room</Label>
                  <Input
                    id="test-room"
                    value={room}
                    onChange={(event) => setRoom(event.target.value)}
                    placeholder="L-201"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="test-topics">Topics</Label>
                  <Input
                    id="test-topics"
                    value={topics}
                    onChange={(event) => setTopics(event.target.value)}
                    placeholder="Chapters 1 to 3"
                  />
                </div>
                {state === "cancelled" ? (
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="test-notice">Cancellation notice</Label>
                    <Input
                      id="test-notice"
                      value={notice}
                      onChange={(event) => setNotice(event.target.value)}
                      placeholder="Cancelled by the teacher. A new date will be announced."
                    />
                  </div>
                ) : null}
              </div>
              <p className="text-muted-foreground text-xs">
                {timeMode === "unset"
                  ? "Set a time to confirm this test."
                  : timeMode === "period"
                    ? `Periods ${periodLabel(Number(periodStart), Number(periodCount))} · ${periodStartTime(Number(periodStart))} to ${periodEndTime(Number(periodStart), Number(periodCount))}`
                    : "Custom times are used as entered, in Asia/Dhaka."}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={saveEdit}
                  disabled={editAction.pending}
                >
                  Save test
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => removeTest(editing.id)}
                  disabled={editAction.pending}
                >
                  Delete test
                </Button>
              </div>
            </section>
          ) : null}

          <section className="space-y-2">
            <h3 className="text-sm font-semibold tracking-wide uppercase">
              All class tests ({data.classTests.length})
            </h3>
            {data.classTests.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No class tests have been added yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {[...data.classTests]
                  .sort(
                    (a, b) =>
                      courseLabel(a.courseId).localeCompare(
                        courseLabel(b.courseId),
                      ) ||
                      teacherName(a.teacherAssignmentId).localeCompare(
                        teacherName(b.teacherAssignmentId),
                      ) ||
                      a.slotNumber - b.slotNumber,
                  )
                  .map((test) => (
                    <li
                      key={test.id}
                      className="border-border flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold">
                          {courseLabel(test.courseId)} · Slot {test.slotNumber}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {test.plannedDay &&
                            test.state === "planned" &&
                            test.plannedDay + " · "}
                          {teacherName(test.teacherAssignmentId)} ·{" "}
                          {test.state === "confirmed" && test.confirmedDate
                            ? `${formatDateLabel(test.confirmedDate)} · ${
                                test.customStartTime
                                  ? `${normalizeTime(test.customStartTime)} to ${normalizeTime(test.customEndTime)}`
                                  : periodLabel(
                                      test.periodStart ?? 1,
                                      test.periodCount ?? 1,
                                    )
                              }`
                            : test.state === "cancelled"
                              ? "Cancelled"
                              : test.plannedWeek
                                ? `Teaching week ${test.plannedWeek}`
                                : "Week not set"}
                          {test.room ? ` · ${test.room}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Badge
                          className={
                            test.state === "confirmed"
                              ? "bg-accent text-accent-foreground px-2 py-1"
                              : test.state === "cancelled"
                                ? "bg-destructive/10 text-destructive px-2 py-1"
                                : "bg-muted text-muted-foreground px-2 py-1"
                          }
                        >
                          {stateLabel(test.state)}
                        </Badge>
                        {!archived ? (
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => startEdit(test)}
                          >
                            Edit
                          </Button>
                        ) : null}
                      </div>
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
