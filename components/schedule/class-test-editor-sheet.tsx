"use client";

import { useState, useMemo } from "react";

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
  deleteClassTestAction,
  saveClassTestAction,
} from "@/lib/schedule/actions";
import {
  SCHOOL_DAYS,
  formatDateLabel,
  weekStartFor,
  dayNameForDate,
  isSchoolDay,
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

import TeacherAvatar from "./teacher-avatar";
import SyllabusTopicsPicker from "./syllabus-topics-picker";
import { classTestSlot, teachingWeekStarts } from "@/lib/schedule/calendar";
import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

const PERIOD_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function ClassTestEditorSheet({
  quiz = false,
  editing,
  close,
  data,
  initialWeek,
  initialDay,
}: {
  quiz?: boolean;
  editing?: ClassTestView;
  close: () => void;
  data: SemesterData;
  initialWeek?: number | null;
  initialDay?: ScheduleDayName | null;
}) {
  const { semester } = data;
  const isQuiz =
    quiz ||
    data.courses.some(
      (course) => course.id === editing?.courseId && course.type === "lab",
    );
  const theoryCourses = data.courses.filter(
    (course) => course.type === (isQuiz ? "lab" : "theory"),
  );
  const firstCourse =
    theoryCourses.find((c) => c.teachers.length) ?? theoryCourses[0];
  const [courseId, setCourseId] = useState(
    editing?.courseId ?? firstCourse?.id ?? "",
  );
  const [teacherId, setTeacherId] = useState(
    editing?.teacherAssignmentId ?? firstCourse?.teachers[0]?.id ?? "",
  );
  const weeks = useMemo(() => teachingWeekStarts(data), [data]);
  const originalDate = editing?.confirmedDate;
  const originalWeek = originalDate
    ? weeks.indexOf(weekStartFor(originalDate)) + 1
    : 0;
  const originalDay = originalDate ? dayNameForDate(originalDate) : null;
  const [rescheduled, setRescheduled] = useState(false);
  const [plannedDay, setPlannedDay] = useState<ScheduleDayName | null>(
    originalDay && isSchoolDay(originalDay)
      ? originalDay
      : (editing?.plannedDay ?? initialDay ?? null),
  );
  const [plannedWeek, setPlannedWeek] = useState(
    String(originalWeek || editing?.plannedWeek || initialWeek || ""),
  );
  const [state, setState] = useState<ClassTestState>(
    editing?.state ?? "confirmed",
  );
  const slot = useMemo(
    () =>
      classTestSlot(
        data,
        weeks[Number(plannedWeek) - 1],
        courseId,
        plannedDay,
        teacherId,
      ),
    [data, weeks, plannedWeek, courseId, plannedDay, teacherId],
  );
  const date =
    originalDate && !rescheduled ? originalDate : (slot?.date ?? null);
  const meeting = slot?.meeting;
  const [modeOverride, setTimeMode] = useState<
    "period" | "custom" | "unset" | undefined
  >(
    editing?.customStartTime
      ? "custom"
      : editing?.periodStart
        ? "period"
        : undefined,
  );
  const timeMode = modeOverride ?? (meeting ? "period" : "unset");
  const [startOverride, setPeriodStart] = useState(
    editing?.periodStart?.toString(),
  );
  const [countOverride, setPeriodCount] = useState(
    editing?.periodCount?.toString(),
  );
  const periodStart = startOverride ?? String(meeting?.firstPeriod ?? 1);
  const suggestedCount = String(meeting?.periodCount ?? 1);
  const periodCount =
    countOverride ??
    (validatePeriodSpan(Number(periodStart), Number(suggestedCount))
      ? suggestedCount
      : "1");
  const [customStart, setCustomStart] = useState(
    normalizeTime(editing?.customStartTime) ?? "09:00",
  );
  const [customEnd, setCustomEnd] = useState(
    normalizeTime(editing?.customEndTime) ?? "10:00",
  );
  const [roomOverride, setRoom] = useState(editing?.room ?? undefined);
  const room = roomOverride ?? meeting?.room ?? "";
  const [topicKeys, setTopicKeys] = useState<string[]>(
    editing?.topicKeys ?? [],
  );
  const [slideCountInput, setSlideCountInput] = useState(
    editing?.slideCount != null ? String(editing.slideCount) : "",
  );
  const [notice, setNotice] = useState(editing?.cancellationNotice ?? "");
  const editAction = useScheduleAction();
  const teachers = theoryCourses.find((c) => c.id === courseId)?.teachers ?? [];
  const selectedCourse = theoryCourses.find((c) => c.id === courseId);
  const chapters = selectedCourse?.chapters ?? [];
  const countOptions = PERIOD_OPTIONS.filter((n) =>
    validatePeriodSpan(Number(periodStart), n),
  );
  const dayPicker = (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="planned-day">Planned day</Label>
      <Select
        value={plannedDay ?? meeting?.day ?? "unset"}
        onValueChange={(v) => {
          setRescheduled(true);
          setPlannedDay(v === "unset" ? null : (v as ScheduleDayName));
        }}
      >
        <SelectTrigger id="planned-day" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="unset">Automatic</SelectItem>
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
  const saveEdit = async () => {
    const resolvedDay = date ? dayNameForDate(date) : null;
    const ok = await editAction.run(() =>
      saveClassTestAction({
        id: editing?.id,
        semesterId: semester.id,
        seriesCode: semester.seriesCode,
        courseId,
        teacherAssignmentId: teacherId,
        plannedDay:
          plannedDay ??
          (resolvedDay && isSchoolDay(resolvedDay) ? resolvedDay : null),
        plannedWeek: plannedWeek ? Number(plannedWeek) : null,
        state,
        confirmedDate: state === "planned" ? null : date,
        timeMode: timeMode === "unset" ? "period" : timeMode,
        periodStart: timeMode === "period" ? Number(periodStart) : null,
        periodCount: timeMode === "period" ? Number(periodCount) : null,
        customStartTime: timeMode === "custom" ? customStart : null,
        customEndTime: timeMode === "custom" ? customEnd : null,
        room,
        topicKeys,
        slideCount: slideCountInput ? Number(slideCountInput) : null,
        cancellationNotice: state === "cancelled" ? notice : null,
        expectedVersion: semester.version,
      }),
    );
    if (ok) close();
  };

  const removeTest = async (id: string) => {
    if (!confirm("Delete this class test?")) return;
    const ok = await editAction.run(() =>
      deleteClassTestAction({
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
      <SheetContent side="right" className="w-full sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>
            {editing ? "Edit " : "Add "}
            {isQuiz ? "lab quiz" : "class test"}
          </SheetTitle>
          <SheetDescription>
            Choose a teaching week. The date follows the planned day or the
            first class for this course. Students can see saved tests when the
            semester is active.
          </SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="test-course">Course</Label>
              <Select
                disabled={!!editing}
                value={courseId || undefined}
                onValueChange={(value) => {
                  setCourseId(value);
                  setTopicKeys([]);
                  setSlideCountInput("");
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
                  <SelectValue
                    placeholder={
                      isQuiz ? "Choose lab course" : "Choose theory course"
                    }
                  />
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
                disabled={!!editing || teachers.length === 0}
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
                      <span className="inline-flex max-w-full items-center gap-2 align-middle">
                        <TeacherAvatar
                          compact
                          name={teacher.teacherName}
                          photo={teacher.photo}
                        />
                        <span className="truncate">{teacher.teacherName}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
                  {editing && (
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="test-planned-week-edit">Planned week</Label>
              <Input
                id="test-planned-week-edit"
                type="number"
                min={1}
                max={weeks.length}
                value={plannedWeek}
                onChange={(event) => {
                  setRescheduled(true);
                  setPlannedWeek(event.target.value);
                }}
                placeholder={state === "confirmed" ? "Week number" : "Optional"}
              />
            </div>
            {dayPicker}
            <p
              role="status"
              className="bg-secondary text-secondary-foreground rounded-lg px-3 py-2 text-sm sm:col-span-2"
            >
              {date
                ? formatDateLabel(date)
                : plannedWeek
                  ? "No teaching date matches this week and day."
                  : "Enter a teaching week to see the date."}
              {meeting && (
                <span className="block text-xs">
                  Routine ·{" "}
                  {periodLabel(meeting.firstPeriod, meeting.periodCount)} ·{" "}
                  {meeting.room}
                </span>
              )}
            </p>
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
                        !validatePeriodSpan(Number(value), Number(periodCount))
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
                  <Select value={periodCount} onValueChange={setPeriodCount}>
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
              {editing?.topics &&
                !editing.topicKeys?.length &&
                !topicKeys.length && (
                  <p className="text-muted-foreground text-xs">
                    Current topics: {editing.topics}. Select syllabus topics to
                    replace them.
                  </p>
                )}
              <SyllabusTopicsPicker
                chapters={chapters}
                value={topicKeys}
                onChange={setTopicKeys}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="test-slide-count">Lecture slides to study</Label>
              <Input
                id="test-slide-count"
                type="number"
                min={0}
                max={999}
                value={slideCountInput}
                onChange={(event) => setSlideCountInput(event.target.value)}
                placeholder="Optional"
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
          {!teacherId && (
            <p>Assign a teacher to a theory course in Semester setup first.</p>
          )}
          <ActionError error={editAction.error} />
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={saveEdit}
              disabled={
                editAction.pending ||
                !teacherId ||
                (state === "confirmed" && !date)
              }
            >
              {editAction.pending ? "Saving…" : "Save test"}
            </Button>
            {editing && (
              <Button
                variant="destructive"
                disabled={editAction.pending}
                onClick={() => removeTest(editing.id)}
              >
                Delete test
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
