"use client";

import ConfirmAction from "@/components/shared/confirm-action";
import CalendarEntryLink from "./calendar-entry-link";
import CancelTest from "./cancel-test";

import { useState } from "react";
import Link from "next/link";

import Choice from "@/components/shared/choice";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  changeVacationAction,
  deleteWeeklyMeetingAction,
  addCalendarChangeAction,
  deleteCalendarChangeAction,
  saveClassTestAction,
  deleteClassTestAction,
  saveWeeklyMeetingAction,
} from "@/lib/schedule/actions";
import {
  DAY_OFFSETS,
  weekStartFor,
  addDays,
  dayNameForDate,
  isDateString,
  isSchoolDay,
  SCHOOL_DAYS,
  PERIOD_START_MINUTES,
  timeRangeToPeriods,
  timeToMinutes,
  minutesToTime,
  periodEndTime,
  periodStartTime,
  validatePeriodSpan,
  formatDateLabel,
  formatDateRange,
} from "@/lib/schedule/dates";
import {
  alternatingLab,
  groupForWeek,
  labLabels,
  splitLab,
} from "@/lib/schedule/groups";
import {
  classClashes,
  plannedBetween,
  testClashes,
} from "@/lib/schedule/clashes";
import { listed } from "@/lib/schedule/names";
import { holdsFinal } from "@/lib/schedule/routine";
import { semesterDays } from "@/lib/schedule/semester-rules";
import {
  LAB_STARTS,
  LAB_PERIODS,
  remainingLabGroup,
  weeklySlotAvailable,
} from "@/lib/schedule/timetable";
import ClashNote from "./clash-note";
import { typeNames } from "./course-fields";
import MeetingTeacherPicker from "./meeting-teacher-picker";
import LabGroupPicker from "./lab-group-picker";
import TestSyllabus, {
  teacherSelection,
  type TestSelection,
} from "./test-syllabus";

import type {
  LabGroup,
  RoutineGridEntry,
  ScheduleDayName,
  SemesterData,
  Vacation,
} from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

const PERIOD_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

type Template = "class" | "lab" | "test";
type Props = {
  data: SemesterData;
  initial: {
    vacation?: Vacation;
    originalStart?: string;
    entry?: RoutineGridEntry;
    day?: ScheduleDayName;
    firstPeriod?: number;
    courseId?: string;
    /** The half of the class that is free then. */
    labGroup?: "first" | "second";
    /** What was pressed, when that is no longer what has the focus. */
    from?: HTMLElement | null;
  };
  weeklyOnly?: boolean;
  weekStart: string;
  close: () => void;
};
export default function RoutineEntryDialog(props: Props) {
  const entry = props.initial.entry;
  const [from] = useState(
    () => props.initial.from ?? (document.activeElement as HTMLElement | null),
  );
  const [template, setTemplate] = useState<Template | "vacation">(
    props.initial.vacation
      ? "vacation"
      : (entry?.kind ??
          (props.data.courses.find((c) => c.id === props.initial.courseId)
            ?.type === "lab"
            ? "lab"
            : "class")),
  );
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) props.close();
      }}
    >
      <DialogContent
        className="sm:max-w-xl"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          from?.focus();
        }}
      >
        <DialogHeader className="pr-9">
          <DialogTitle>
            {props.weeklyOnly && entry
              ? entry.courseCode + " settings"
              : props.initial.vacation
                ? "Edit vacation"
                : entry
                  ? "Edit " +
                    (template === "test"
                      ? "class test"
                      : template === "lab"
                        ? "sessional"
                        : template)
                  : "Add entry"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {template === "vacation"
              ? "Weekly classes pause through the end date. Confirmed tests and one-time sessions stay scheduled."
              : props.weeklyOnly
                ? "This weekly schedule applies throughout the semester."
                : template === "test"
                  ? "Confirm a class test for this week. Students see it once class tests are published."
                  : "Changes apply only to this occurrence. The weekly timetable stays the same."}
          </DialogDescription>
          {props.weeklyOnly && entry && (
            <CalendarEntryLink data={props.data} entry={entry} />
          )}
        </DialogHeader>
        {!entry && !props.initial.courseId && !props.initial.vacation && (
          <div
            className={
              props.weeklyOnly
                ? "border-line grid grid-cols-2 gap-1 rounded-lg border p-1"
                : "border-line grid grid-cols-2 gap-1 rounded-lg border p-1 sm:grid-cols-4"
            }
          >
            {(props.weeklyOnly
              ? (["class", "lab"] as const)
              : (["class", "test", "lab", "vacation"] as const)
            ).map((t) => (
              <Button
                key={t}
                size="sm"
                aria-pressed={template === t}
                variant={template === t ? "default" : "ghost"}
                onClick={() => setTemplate(t)}
              >
                {t === "class"
                  ? "Class"
                  : t === "test"
                    ? "Class test"
                    : t === "lab"
                      ? typeNames.lab
                      : "Vacation"}
              </Button>
            ))}
          </div>
        )}
        {template === "vacation" ? (
          <VacationFields {...props} />
        ) : (
          <EntryFields {...props} key={template} template={template} />
        )}
      </DialogContent>
    </Dialog>
  );
}
function EntryFields({
  data,
  initial,
  weekStart,
  weeklyOnly,
  close,
  template,
}: Props & { template: Template }) {
  const { semester } = data;
  const entry = initial.entry;
  const meeting = data.weeklyMeetings.find(
    (m) => m.id === entry?.weeklyMeetingId,
  );
  const change = data.calendarChanges.find(
    (c) => "change:" + c.id === entry?.key,
  );
  const test = data.classTests.find((t) => "test:" + t.id === entry?.key);
  const exam = template === "test";
  const others = data.weeklyMeetings.filter((m) => m.id !== meeting?.id);
  const courses = data.courses.filter((c) => {
    if (exam && test) return c.id === test.courseId;
    if (c.type !== (template === "lab" ? "lab" : "theory")) return false;
    return (
      !weeklyOnly ||
      c.id === meeting?.courseId ||
      weeklySlotAvailable(c, others)
    );
  });
  function requiredGroup(course: (typeof courses)[number] | undefined) {
    return weeklyOnly && course
      ? remainingLabGroup(
          course,
          others.filter((m) => m.courseId === course.id),
        )
      : null;
  }
  const firstCourse =
    courses.find((c) => c.id === (entry?.courseId ?? initial.courseId)) ??
    courses[0];
  const [courseId, setCourseId] = useState(firstCourse?.id ?? "");
  const [teacherId, setTeacherId] = useState(
    entry?.teacherAssignmentId ??
      meeting?.teacherAssignmentId ??
      change?.teacherAssignmentId ??
      test?.teacherAssignmentId ??
      firstCourse?.teachers[0]?.id ??
      "",
  );
  const firstDay =
    initial.day ??
    SCHOOL_DAYS.find(
      (d) => addDays(weekStart, DAY_OFFSETS[d]) >= semester.firstTeachingDate,
    ) ??
    "Sat";
  const [weekday, setWeekday] = useState<ScheduleDayName>(firstDay);
  const [targetDate, setTargetDate] = useState(
    addDays(weekStart, DAY_OFFSETS[firstDay]),
  );
  const dayName = weeklyOnly
    ? weekday
    : isDateString(targetDate)
      ? dayNameForDate(targetDate)
      : "";
  const day = isSchoolDay(dayName) ? dayName : null;
  const [{ min: firstDate, max: lastDate }] = useState(() =>
    semesterDays(data),
  );
  const weeklyLab = weeklyOnly && template === "lab";
  const [firstPeriod, setFirstPeriod] = useState(
    weeklyLab && !LAB_STARTS.includes(initial.firstPeriod ?? 1)
      ? ""
      : String(initial.firstPeriod ?? 1),
  );
  const [periodCount, setPeriodCount] = useState(
    String(
      weeklyLab
        ? LAB_PERIODS
        : (entry?.periodCount ??
            (template === "lab" &&
            validatePeriodSpan(initial.firstPeriod ?? 1, 3)
              ? 3
              : 1)),
    ),
  );
  const [second, setSecond] = useState(
    weeklyOnly
      ? (meeting?.secondTeacherAssignmentId ?? "")
      : (entry?.secondTeacherAssignmentId ??
          change?.secondTeacherAssignmentId ??
          ""),
  );
  const [switchWeek, setSwitchWeek] = useState(
    String(meeting?.switchWeek ?? ""),
  );
  const [labSwitch, setLabSwitch] = useState(
    String(firstCourse?.labSwitchAfterWeek ?? ""),
  );
  const [labGroup, setLabGroup] = useState<LabGroup | null>(
    requiredGroup(firstCourse) ??
      (entry
        ? (entry.labGroup ?? null)
        : (initial.labGroup ??
          (weeklyOnly && alternatingLab(firstCourse) ? "second" : "pending"))),
  );
  const [room, setRoom] = useState(entry?.room ?? "");

  const [selection, setSelection] = useState<TestSelection>({
    topicKeys: test?.topicKeys ?? [],
    slideIds: test?.slideIds ?? [],
  });
  const [plan, setPlan] = useState("");
  const originalPeriod =
    test?.customStartTime && test.customEndTime
      ? timeRangeToPeriods(test.customStartTime, test.customEndTime)
          ?.firstPeriod
      : undefined;
  const shift =
    originalPeriod && initial.firstPeriod
      ? PERIOD_START_MINUTES[initial.firstPeriod] -
        PERIOD_START_MINUTES[originalPeriod]
      : 0;
  const shiftedTime = (time?: string | null) =>
    time && shift ? minutesToTime(timeToMinutes(time) + shift) : (time ?? "");
  const [start, setStart] = useState(shiftedTime(test?.customStartTime));
  const [end, setEnd] = useState(shiftedTime(test?.customEndTime));
  const custom = !!test?.customStartTime;
  const plans = data.classTests.filter(
    (t) => t.courseId === courseId && t.state === "planned",
  );
  const original = test ?? plans.find((t) => t.id === plan);
  const action = useScheduleAction(
    JSON.stringify([
      courseId,
      teacherId,
      second,
      switchWeek,
      labSwitch,
      labGroup,
      weekday,
      targetDate,
      firstPeriod,
      periodCount,
      room,
      start,
      end,
      selection,
    ]),
  );
  const selectedCourse = courses.find((c) => c.id === courseId);
  const teachers = selectedCourse?.teachers ?? [];
  const teacherLabel = (id: string) =>
    teachers.find((t) => t.id === id)?.teacherName;
  const countOptions = PERIOD_OPTIONS.filter((n) =>
    validatePeriodSpan(Number(firstPeriod), n),
  );
  const slot = day && {
    teachers: [teacherId, second].flatMap((id) => teacherLabel(id) ?? []),
    room,
    day,
    date: weeklyOnly ? null : targetDate,
    start: custom ? start : periodStartTime(Number(firstPeriod)),
    end: custom ? end : periodEndTime(Number(firstPeriod), Number(periodCount)),
  };
  const clashes =
    !firstPeriod || !slot
      ? []
      : exam
        ? testClashes(data, slot, courseId)
        : classClashes(data, slot, meeting?.id ?? entry?.key);
  const base = {
    semesterId: semester.id,
    seriesCode: semester.seriesCode,
    expectedVersion: semester.version,
  };
  const save = () => {
    if (!day) return;
    const values = {
      ...base,
      courseId,
      teacherAssignmentId: teacherId,
      day,
      firstPeriod: Number(firstPeriod),
      periodCount: Number(periodCount),
      labGroup: template === "lab" ? labGroup : null,
      room,
    };
    return action.run(
      () =>
        exam
          ? saveClassTestAction({
              ...values,
              id: original?.id,
              state: "confirmed",
              confirmedDate: targetDate,
              plannedDay: original?.plannedDay ?? null,
              plannedWeek: original?.plannedWeek ?? null,
              timeMode: custom ? "custom" : "period",
              periodStart: custom ? null : Number(firstPeriod),
              periodCount: custom ? null : Number(periodCount),
              customStartTime: start || null,
              customEndTime: end || null,
              ...teacherSelection(
                teachers.find((t) => t.id === teacherId),
                selection,
              ),
              cancellationNotice: null,
            })
          : !weeklyOnly
            ? addCalendarChangeAction({
                ...values,
                scope: "date",
                targetDate,
                action: "add",
                replaceId: change?.id,
                weeklyMeetingId: meeting?.id,
                originalDate: meeting
                  ? (entry?.originalDate ?? entry?.date)
                  : undefined,
                secondTeacherAssignmentId: second || null,
              })
            : saveWeeklyMeetingAction({
                ...values,
                id: meeting?.id,
                labSwitchAfterWeek:
                  splitLab(selectedCourse) && labGroup && labSwitch
                    ? Number(labSwitch)
                    : null,
                secondTeacherAssignmentId: second || null,
                switchWeek:
                  second && switchWeek && template === "class"
                    ? Number(switchWeek)
                    : null,
              }),
      close,
    );
  };
  const movedFrom = !weeklyOnly && change?.replacesMeetingId;
  /** A class of one day, not of every week. */
  const once = !weeklyOnly && !!(meeting || change);
  /** A class that is in the weekly timetable stays there, crossed out. */
  const cancels = once && !!(meeting || movedFrom);
  const finals = (data.semester.labFinals?.finals ?? []).filter((final) =>
    weeklyOnly
      ? meeting && final.slot.split(":")[1] === meeting.id
      : entry && holdsFinal(entry, final),
  );
  const remove = () => {
    if (!weeklyOnly && meeting && entry) {
      return action.run(
        () =>
          addCalendarChangeAction({
            ...base,
            scope: "week",
            action: "remove",
            weekStartDate: weekStartFor(entry.originalDate ?? entry.date),
            weeklyMeetingId: meeting.id,
          }),
        close,
      );
    }
    if (change)
      return action.run(
        () =>
          deleteCalendarChangeAction({ ...base, id: change.id, cancel: true }),
        close,
      );
    const fn = meeting ? deleteWeeklyMeetingAction : deleteClassTestAction;
    const id = meeting?.id ?? test?.id;
    if (id) return action.run(() => fn({ ...base, id }), close);
  };
  const setUp = `/dashboard/admin/semesters?series=${semester.seriesCode}&semester=${semester.id}`;
  return (
    <div className="space-y-4">
      {exam && !test && plans.length > 0 && (
        <Choice
          className="w-full"
          label="Class test"
          value={plan}
          options={[
            ["", "New class test"],
            ...plans.map(
              (t) =>
                [
                  t.id,
                  "CT " +
                    t.slotNumber +
                    " · " +
                    teacherLabel(t.teacherAssignmentId) +
                    " · Week " +
                    (t.plannedWeek ?? "not set"),
                ] as const,
            ),
          ]}
          onChange={(id) => {
            const t = plans.find((t) => t.id === id);
            setPlan(id);
            setSelection({
              topicKeys: t?.topicKeys ?? [],
              slideIds: t?.slideIds ?? [],
            });
            if (t) {
              setTeacherId(t.teacherAssignmentId);
              setRoom(t.room ?? "");
            }
          }}
        />
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="meeting-course">Course</Label>
          <Select
            value={courseId || undefined}
            onValueChange={(value) => {
              setCourseId(value);
              setSelection({ slideIds: [], topicKeys: [] });
              setPlan("");
              setSecond("");
              setSwitchWeek("");
              const course = courses.find((item) => item.id === value);
              setLabSwitch(String(course?.labSwitchAfterWeek ?? ""));
              setLabGroup(
                requiredGroup(course) ??
                  initial.labGroup ??
                  (weeklyOnly && alternatingLab(course) ? "second" : "pending"),
              );
              setTeacherId(course?.teachers[0]?.id ?? "");
            }}
            disabled={!!test || courses.length === 0}
          >
            <SelectTrigger id="meeting-course" className="w-full">
              <SelectValue placeholder="Choose course" />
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
          <Label htmlFor="meeting-teacher">Teacher</Label>
          <MeetingTeacherPicker
            id="meeting-teacher"
            teachers={teachers}
            value={teacherId}
            onChange={(v) => {
              if (exam) setSelection({ slideIds: [], topicKeys: [] });
              if (v === second) setSecond(teacherId);
              setTeacherId(v);
            }}
          />
        </div>
        {!exam && teachers.length > 1 && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="meeting-second">Second teacher</Label>
            <MeetingTeacherPicker
              id="meeting-second"
              optional
              teachers={teachers.filter((t) => t.id !== teacherId)}
              value={second}
              onChange={(v) => {
                setSecond(v);
                setSwitchWeek("");
              }}
            />
          </div>
        )}
        {selectedCourse?.type === "lab" && (
          <div className="flex flex-col gap-1">
            <LabGroupPicker
              label={
                weeklyOnly && alternatingLab(selectedCourse)
                  ? "Lab group on even weeks"
                  : "Lab group"
              }
              id="meeting-group"
              disabled={!!requiredGroup(selectedCourse)}
              value={labGroup}
              onChange={setLabGroup}
            />
            {weeklyOnly &&
              alternatingLab(selectedCourse) &&
              labGroup &&
              labGroup !== "pending" && (
                <p className="text-muted-foreground text-sm">
                  {labLabels[groupForWeek(labGroup, 1)!]} on odd teaching weeks.
                </p>
              )}
          </div>
        )}
        {weeklyOnly &&
          splitLab(selectedCourse) &&
          labGroup &&
          labGroup !== "pending" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lab-switch">Swap after teaching week</Label>
              <Input
                id="lab-switch"
                type="number"
                min={1}
                max={semester.targetTeachingWeeks - 1}
                value={labSwitch}
                onChange={(event) => setLabSwitch(event.target.value)}
              />
              <p className="text-muted-foreground text-sm">
                Then the two halves change places.
              </p>
            </div>
          )}
        {weeklyOnly && second && selectedCourse?.type === "theory" && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="switch-week">Switch in teaching week</Label>
            <Input
              id="switch-week"
              type="number"
              min={2}
              max={semester.targetTeachingWeeks}
              placeholder="Show both teachers"
              value={switchWeek}
              onChange={(e) => setSwitchWeek(e.target.value)}
            />
            <p className="text-muted-foreground text-sm">
              {switchWeek
                ? teacherLabel(second) +
                  " takes over from week " +
                  switchWeek +
                  "."
                : "Leave blank to list both teachers."}
            </p>
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="meeting-day">Day</Label>
          {weeklyOnly ? (
            <Select
              value={weekday}
              onValueChange={(value) => setWeekday(value as ScheduleDayName)}
            >
              <SelectTrigger id="meeting-day" className="w-full">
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
          ) : (
            <>
              <Input
                id="meeting-day"
                type="date"
                min={firstDate}
                max={lastDate}
                value={targetDate}
                onChange={(event) => setTargetDate(event.target.value)}
                aria-describedby="meeting-day-note"
              />
              <p
                id="meeting-day-note"
                className="text-muted-foreground text-sm"
                role="status"
              >
                {day
                  ? (exam ? "" : "Only on ") + formatDateLabel(targetDate)
                  : dayName
                    ? "There are no classes on Thursday and Friday."
                    : "Choose a day."}
              </p>
            </>
          )}
        </div>
        {custom ? (
          <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
            <Input
              type="time"
              aria-label="Start time"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
            <Input
              type="time"
              aria-label="End time"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
          </div>
        ) : (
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
              >
                <SelectTrigger id="meeting-first-period" className="w-full">
                  <SelectValue placeholder="Choose period" />
                </SelectTrigger>
                <SelectContent>
                  {(weeklyLab ? LAB_STARTS : PERIOD_OPTIONS).map((period) => (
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
                disabled={weeklyLab}
                value={periodCount}
                onValueChange={setPeriodCount}
              >
                <SelectTrigger id="meeting-period-count" className="w-full">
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
        )}
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="meeting-room">Room</Label>
          <Input
            id="meeting-room"
            value={room}
            onChange={(event) => setRoom(event.target.value)}
            placeholder="L-201 or Lab-3"
          />
        </div>
      </div>

      <ClashNote notes={clashes} />
      {exam && (
        <TestSyllabus
          key={teacherId}
          course={selectedCourse}
          teacher={teachers.find((t) => t.id === teacherId)}
          value={selection}
          onChange={setSelection}
        />
      )}
      {!teachers.length && (
        <p>
          {selectedCourse
            ? selectedCourse.code + " has no teacher yet."
            : data.courses.some(
                  (c) => c.type === (template === "lab" ? "lab" : "theory"),
                )
              ? "All of these courses are in the timetable already."
              : "This semester has no such course yet."}{" "}
          <Link href={setUp} className="text-action underline">
            {selectedCourse ? "Add a teacher" : "Open the courses"}
          </Link>
        </p>
      )}
      <ActionError error={action.error} />
      <div className="bg-popover sticky -bottom-6 z-10 -mb-6 flex flex-wrap justify-end gap-2 border-t pt-3 pb-6">
        {test && (
          <CancelTest
            test={test}
            quiz={selectedCourse?.type === "lab"}
            semester={semester}
            action={action}
            close={close}
          />
        )}
        {entry && !test?.marked && (
          <ConfirmAction
            title={
              cancels
                ? finals.length
                  ? "Cancel this lab final?"
                  : "Cancel this class?"
                : once
                  ? "Remove this class?"
                  : exam
                    ? "Delete this class test?"
                    : "Delete this class?"
            }
            description={
              (finals.length
                ? `The lab final of ${listed(finals.map(({ group }) => "the " + labLabels[group]))} is in this class. It has no date then, until you choose another week. `
                : "") +
              (cancels
                ? "It stays on the calendar, crossed out, and does not count for attendance. You can bring it back."
                : weeklyOnly
                  ? "It is removed from every week of the semester."
                  : "It disappears from everyone’s calendar.")
            }
            confirm={cancels ? "Cancel this class" : once ? "Remove" : "Delete"}
            keep="Keep it"
            onConfirm={remove}
          >
            <Button
              variant="ghost"
              className="text-danger"
              disabled={action.pending}
            >
              {cancels
                ? "Cancel this class"
                : once
                  ? "Remove this class"
                  : "Delete"}
            </Button>
          </ConfirmAction>
        )}
        {movedFrom && change && (
          <Button
            variant="outline"
            disabled={action.pending}
            onClick={() =>
              action.run(
                () => deleteCalendarChangeAction({ ...base, id: change.id }),
                close,
              )
            }
          >
            {entry?.changed?.startsWith("Moved")
              ? "Move it back"
              : "Undo the change"}
          </Button>
        )}
        <Button
          disabled={
            action.pending || !courseId || !teacherId || !firstPeriod || !day
          }
          onClick={save}
        >
          {entry ? "Save entry" : exam ? "Confirm test" : "Add entry"}
        </Button>
      </div>
    </div>
  );
}

function VacationFields({ data, initial, weekStart, close }: Props) {
  const { semester } = data;
  const [editing, setEditing] = useState(initial.vacation);
  const date = addDays(weekStart, DAY_OFFSETS[initial.day ?? "Sat"]);
  const [typed, setTyped] = useState<{
    name?: string;
    start?: string;
    end?: string;
  }>({});
  const action = useScheduleAction(JSON.stringify([editing, typed]));
  const { start, end } = { start: date, end: date, ...editing, ...typed };
  const planned = plannedBetween(data, start, end);
  const base = {
    semesterId: semester.id,
    seriesCode: semester.seriesCode,
    expectedVersion: semester.version,
  };
  return (
    <form
      key={editing?.start ?? "new"}
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        void action.run(
          () =>
            changeVacationAction({
              ...base,
              originalStart: initial.originalStart ?? editing?.start,
              name: String(form.get("name")),
              start: String(form.get("start")),
              end: String(form.get("end")),
            }),
          close,
        );
      }}
    >
      <Label htmlFor="vacation-name">Vacation name</Label>
      <Input
        required
        maxLength={80}
        id="vacation-name"
        name="name"
        onChange={(e) => setTyped({ ...typed, name: e.target.value })}
        defaultValue={editing?.name}
        placeholder="Semester break"
      />
      <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
        {["start", "end"].map((field) => (
          <div key={field}>
            <Label htmlFor={field}>
              {field === "start" ? "First day" : "Last day"}
            </Label>
            <Input
              required
              name={field}
              id={field}
              type="date"
              onChange={(e) => setTyped({ ...typed, [field]: e.target.value })}
              defaultValue={
                editing
                  ? field === "start"
                    ? editing.start
                    : editing.end
                  : date
              }
            />
          </div>
        ))}
      </div>
      <ClashNote
        notes={
          planned.length
            ? [
                `These days also have ${listed(planned)}. A vacation does not move them.`,
              ]
            : []
        }
      />
      <ActionError error={action.error} />
      <Button disabled={action.pending}>
        {action.pending
          ? "Saving…"
          : editing
            ? "Save vacation"
            : "Add vacation"}
      </Button>
      {editing && !initial.vacation && (
        <Button
          type="button"
          variant="outline"
          disabled={action.pending}
          onClick={() => {
            setEditing(undefined);
            setTyped({});
          }}
        >
          Cancel edit
        </Button>
      )}
      {!initial.vacation &&
        semester.vacations?.map((v) => (
          <div
            className="flex flex-wrap justify-end gap-2 text-sm"
            key={v.start}
          >
            <span className="min-w-0 flex-1 break-words max-sm:basis-full">
              {v.name} · {formatDateRange(v.start, v.end)}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={action.pending}
              onClick={() => {
                setEditing(v);
                setTyped({});
              }}
            >
              Edit
            </Button>
            <ConfirmAction
              title={"Remove " + v.name + "?"}
              description="Classes on these days show on the calendar again."
              confirm="Remove"
              onConfirm={() =>
                void action.run(
                  () => changeVacationAction({ ...base, ...v, remove: true }),
                  close,
                )
              }
            >
              <Button
                size="sm"
                type="button"
                variant="outline"
                disabled={action.pending}
              >
                Remove
              </Button>
            </ConfirmAction>
          </div>
        ))}
    </form>
  );
}
