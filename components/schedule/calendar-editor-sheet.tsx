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
  addCalendarChangeAction,
  deleteCalendarChangeAction,
} from "@/lib/schedule/actions";
import {
  formatDateLabel,
  formatWeekRange,
  periodLabel,
  SCHOOL_DAYS,
  validatePeriodSpan,
} from "@/lib/schedule/dates";
import type { ScheduleDayName, SemesterData } from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

const PERIOD_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function CalendarEditorSheet({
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

  const [scope, setScope] = useState<"date" | "week">("date");
  const [targetDate, setTargetDate] = useState(semester.firstTeachingDate);
  const [actionType, setActionType] = useState<"add" | "remove">("remove");
  const [weeklyMeetingId, setWeeklyMeetingId] = useState(
    data.weeklyMeetings[0]?.id ?? "",
  );
  const [courseId, setCourseId] = useState(data.courses[0]?.id ?? "");
  const [teacherId, setTeacherId] = useState(
    data.courses[0]?.teachers[0]?.id ?? "",
  );
  const [day, setDay] = useState<ScheduleDayName>("Sat");
  const [firstPeriod, setFirstPeriod] = useState("1");
  const [periodCount, setPeriodCount] = useState("1");
  const [room, setRoom] = useState("");

  const action = useScheduleAction();
  const selectedCourse = data.courses.find((course) => course.id === courseId);
  const teachers = selectedCourse?.teachers ?? [];
  const countOptions = PERIOD_OPTIONS.filter((count) =>
    validatePeriodSpan(Number(firstPeriod), count),
  );

  const courseLabel = (id: string) => {
    const course = data.courses.find((item) => item.id === id);
    return course ? `${course.code} · ${course.title}` : "Unknown course";
  };
  const teacherName = (id: string) =>
    data.courses
      .flatMap((course) => course.teachers)
      .find((item) => item.id === id)?.teacherName ?? "Teacher not set";

  const save = async () => {
    const ok = await action.run(() =>
      addCalendarChangeAction({
        semesterId: semester.id,
        seriesCode,
        scope,
        targetDate: scope === "date" ? targetDate : null,
        weekStartDate: scope === "week" ? targetDate : null,
        action: actionType,
        weeklyMeetingId: actionType === "remove" ? weeklyMeetingId : null,
        courseId: actionType === "add" ? courseId : null,
        teacherAssignmentId: actionType === "add" ? teacherId : null,
        day: actionType === "add" && scope === "week" ? day : null,
        firstPeriod: actionType === "add" ? Number(firstPeriod) : null,
        periodCount: actionType === "add" ? Number(periodCount) : null,
        room: actionType === "add" ? room : null,
        expectedVersion: semester.version,
      }),
    );
    if (ok && actionType === "add") setRoom("");
  };

  const removeChange = async (id: string) => {
    await action.run(() =>
      deleteCalendarChangeAction({
        id,
        semesterId: semester.id,
        seriesCode,
        expectedVersion: semester.version,
      }),
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Calendar changes</SheetTitle>
          <SheetDescription>
            Cancel a class for one date or a whole Saturday week, or add a
            replacement class.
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
              Add a change
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="change-scope">Applies to</Label>
                <Select
                  value={scope}
                  onValueChange={(value) => setScope(value as "date" | "week")}
                  disabled={archived}
                >
                  <SelectTrigger
                    id="change-scope"
                    className="border-b-input w-full border-b px-2"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">One date</SelectItem>
                    <SelectItem value="week">A whole week</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="change-date">
                  {scope === "date" ? "Date" : "Any date in the week"}
                </Label>
                <Input
                  id="change-date"
                  type="date"
                  value={targetDate}
                  onChange={(event) => setTargetDate(event.target.value)}
                  disabled={archived}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="change-action">Change</Label>
                <Select
                  value={actionType}
                  onValueChange={(value) =>
                    setActionType(value as "add" | "remove")
                  }
                  disabled={archived}
                >
                  <SelectTrigger
                    id="change-action"
                    className="border-b-input w-full border-b px-2"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="remove">Remove a class</SelectItem>
                    <SelectItem value="add">Add a replacement class</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {actionType === "remove" ? (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="change-meeting">Routine entry</Label>
                  <Select
                    value={weeklyMeetingId || undefined}
                    onValueChange={setWeeklyMeetingId}
                    disabled={archived || data.weeklyMeetings.length === 0}
                  >
                    <SelectTrigger
                      id="change-meeting"
                      className="border-b-input w-full border-b px-2"
                    >
                      <SelectValue placeholder="Choose routine entry" />
                    </SelectTrigger>
                    <SelectContent>
                      {data.weeklyMeetings.map((meeting) => (
                        <SelectItem key={meeting.id} value={meeting.id}>
                          {meeting.day}{" "}
                          {periodLabel(
                            meeting.firstPeriod,
                            meeting.periodCount,
                          )}{" "}
                          · {courseLabel(meeting.courseId)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="change-course">Course</Label>
                    <Select
                      value={courseId || undefined}
                      onValueChange={(value) => {
                        setCourseId(value);
                        const course = data.courses.find(
                          (item) => item.id === value,
                        );
                        setTeacherId(course?.teachers[0]?.id ?? "");
                      }}
                      disabled={archived}
                    >
                      <SelectTrigger
                        id="change-course"
                        className="border-b-input w-full border-b px-2"
                      >
                        <SelectValue placeholder="Choose course" />
                      </SelectTrigger>
                      <SelectContent>
                        {data.courses.map((course) => (
                          <SelectItem key={course.id} value={course.id}>
                            {course.code} · {course.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="change-teacher">Teacher</Label>
                    <Select
                      value={teacherId || undefined}
                      onValueChange={setTeacherId}
                      disabled={archived || teachers.length === 0}
                    >
                      <SelectTrigger
                        id="change-teacher"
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
                  {scope === "week" ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="change-day">Day</Label>
                      <Select
                        value={day}
                        onValueChange={(value) =>
                          setDay(value as ScheduleDayName)
                        }
                        disabled={archived}
                      >
                        <SelectTrigger
                          id="change-day"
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
                  ) : null}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="change-first-period">Start period</Label>
                      <Select
                        value={firstPeriod}
                        onValueChange={(value) => {
                          setFirstPeriod(value);
                          if (
                            !validatePeriodSpan(
                              Number(value),
                              Number(periodCount),
                            )
                          ) {
                            setPeriodCount("1");
                          }
                        }}
                        disabled={archived}
                      >
                        <SelectTrigger
                          id="change-first-period"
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
                      <Label htmlFor="change-period-count">Periods</Label>
                      <Select
                        value={periodCount}
                        onValueChange={setPeriodCount}
                        disabled={archived}
                      >
                        <SelectTrigger
                          id="change-period-count"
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
                    <Label htmlFor="change-room">Room</Label>
                    <Input
                      id="change-room"
                      value={room}
                      onChange={(event) => setRoom(event.target.value)}
                      placeholder="L-201 or Lab-3"
                      disabled={archived}
                    />
                  </div>
                </>
              )}
            </div>
            {!archived ? (
              <Button
                type="button"
                onClick={save}
                disabled={
                  action.pending ||
                  (actionType === "remove" && !weeklyMeetingId) ||
                  (actionType === "add" && (!courseId || !teacherId))
                }
              >
                Save calendar change
              </Button>
            ) : null}
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold tracking-wide uppercase">
              Saved changes ({data.calendarChanges.length})
            </h3>
            {data.calendarChanges.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No date or week changes have been saved yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {data.calendarChanges.map((change) => {
                  const target = change.targetDate
                    ? formatDateLabel(change.targetDate)
                    : change.weekStartDate
                      ? `Week of ${formatWeekRange(change.weekStartDate)}`
                      : "";
                  let detail = "";
                  if (change.action === "remove") {
                    const meeting = data.weeklyMeetings.find(
                      (item) => item.id === change.weeklyMeetingId,
                    );
                    detail = meeting
                      ? `Remove ${meeting.day} ${periodLabel(meeting.firstPeriod, meeting.periodCount)} · ${courseLabel(meeting.courseId)}`
                      : "Remove routine entry";
                  } else {
                    detail = `Add ${change.day ?? ""} ${periodLabel(change.firstPeriod ?? 1, change.periodCount ?? 1)} · ${
                      change.courseId ? courseLabel(change.courseId) : "Course"
                    } · ${change.room ?? ""} · ${
                      change.teacherAssignmentId
                        ? teacherName(change.teacherAssignmentId)
                        : ""
                    }`;
                  }
                  return (
                    <li
                      key={change.id}
                      className="border-border flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold">{target}</p>
                        <p className="text-muted-foreground text-xs">
                          {detail}
                        </p>
                      </div>
                      {!archived ? (
                        <Button
                          type="button"
                          size="xs"
                          variant="destructive"
                          onClick={() => removeChange(change.id)}
                          disabled={action.pending}
                        >
                          Remove
                        </Button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
