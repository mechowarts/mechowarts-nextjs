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
  addDays,
  SCHOOL_DAYS,
  PERIOD_START_MINUTES,
  timeRangeToPeriods,
  timeToMinutes,
  minutesToTime,
  validatePeriodSpan,
} from "@/lib/schedule/dates";
import {
  alternatingLab,
  groupForWeek,
  labLabels,
  splitLab,
} from "@/lib/schedule/groups";
import MeetingTeacherPicker from "./meeting-teacher-picker";
import LabGroupPicker from "./lab-group-picker";
import SyllabusTopicsPicker from "./syllabus-topics-picker";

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
  };
  weeklyOnly?: boolean;
  weekStart: string;
  close: () => void;
};
export default function RoutineEntryDialog(props: Props) {
  const entry = props.initial.entry;
  const [template, setTemplate] = useState<Template | "vacation">(
    props.initial.vacation ? "vacation" : (entry?.kind ?? "class"),
  );
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) props.close();
      }}
    >
      <DialogContent className="overflow-y-auto sm:max-h-[90dvh] sm:max-w-xl">
        <DialogHeader className="pr-9">
          <DialogTitle>
            {props.weeklyOnly && entry
              ? entry.courseCode + " settings"
              : props.initial.vacation
                ? "Edit vacation"
                : entry
                  ? "Edit " +
                    (entry.source === "weekly" ? "weekly " : "") +
                    (template === "test" ? "class test" : template)
                  : "Add entry"}
          </DialogTitle>
          <DialogDescription>
            {template === "vacation"
              ? "Weekly classes pause through the end date. Confirmed tests and one-time sessions stay scheduled."
              : props.weeklyOnly
                ? "This weekly schedule applies throughout the semester."
                : entry?.source === "weekly"
                  ? "Saving changes this weekly entry for the entire semester."
                  : template === "test"
                    ? "Confirm a class test for this week. Saving makes this test visible to students."
                    : template === "lab"
                      ? "A weekly 0.75-credit lab alternates groups every teaching week."
                      : "Choose a weekly class or a single date."}
          </DialogDescription>
        </DialogHeader>
        {!entry && !props.initial.vacation && (
          <div
            className={
              props.weeklyOnly
                ? "bg-muted grid grid-cols-2 gap-1 rounded-lg p-1"
                : "bg-muted grid grid-cols-2 gap-1 rounded-lg p-1 sm:grid-cols-4"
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
                    ? "Exam"
                    : t === "lab"
                      ? "Lab"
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
  const courses = data.courses.filter((c) =>
    exam && test
      ? c.id === test.courseId
      : c.type === (template === "lab" ? "lab" : "theory"),
  );
  const firstCourse =
    courses.find((c) => c.id === entry?.courseId) ?? courses[0];
  const [courseId, setCourseId] = useState(firstCourse?.id ?? "");
  const [teacherId, setTeacherId] = useState(
    meeting?.teacherAssignmentId ??
      change?.teacherAssignmentId ??
      test?.teacherAssignmentId ??
      firstCourse?.teachers[0]?.id ??
      "",
  );
  const [day, setDay] = useState<ScheduleDayName>(
    initial.day ??
      SCHOOL_DAYS.find(
        (d) => addDays(weekStart, DAY_OFFSETS[d]) >= semester.firstTeachingDate,
      ) ??
      "Sat",
  );
  const [firstPeriod, setFirstPeriod] = useState(
    String(initial.firstPeriod ?? 1),
  );
  const [periodCount, setPeriodCount] = useState(
    String(
      entry?.periodCount ??
        (template === "lab" && validatePeriodSpan(initial.firstPeriod ?? 1, 3)
          ? 3
          : 1),
    ),
  );
  const [second, setSecond] = useState(
    meeting?.secondTeacherAssignmentId ?? "",
  );
  const [switchWeek, setSwitchWeek] = useState(
    String(meeting?.switchWeek ?? ""),
  );
  const [labSwitch, setLabSwitch] = useState(
    String(firstCourse?.labSwitchAfterWeek ?? ""),
  );
  const [labGroup, setLabGroup] = useState<LabGroup | null>(
    entry
      ? (meeting?.labGroup ?? entry.labGroup ?? null)
      : alternatingLab(firstCourse)
        ? "second"
        : "pending",
  );
  const [room, setRoom] = useState(entry?.room ?? "");
  const [once, setOnce] = useState(!!change);
  const [topicKeys, setTopicKeys] = useState<string[]>(test?.topicKeys ?? []);
  const [slideCountInput, setSlideCountInput] = useState(
    test?.slideCount != null ? String(test.slideCount) : "",
  );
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
  const action = useScheduleAction();
  const selectedCourse = courses.find((c) => c.id === courseId);
  const teachers = selectedCourse?.teachers ?? [];
  const teacherLabel = (id: string) =>
    teachers.find((t) => t.id === id)?.teacherName;
  const countOptions = PERIOD_OPTIONS.filter((n) =>
    validatePeriodSpan(Number(firstPeriod), n),
  );
  const targetDate = addDays(weekStart, DAY_OFFSETS[day]);
  const base = {
    semesterId: semester.id,
    seriesCode: semester.seriesCode,
    expectedVersion: semester.version,
  };
  const save = () => {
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
              topicKeys,
              slideCount: slideCountInput ? Number(slideCountInput) : null,
              cancellationNotice: null,
            })
          : once
            ? addCalendarChangeAction({
                ...values,
                scope: "date",
                targetDate,
                action: "add",
                replaceId: change?.id,
              })
            : saveWeeklyMeetingAction({
                ...values,
                id: meeting?.id,
                labSwitchAfterWeek:
                  splitLab(selectedCourse) && labSwitch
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
  const remove = () => {
    if (
      !window.confirm(
        meeting
          ? "Delete this weekly entry for the whole semester?"
          : "Delete this entry?",
      )
    )
      return;
    const fn = meeting
      ? deleteWeeklyMeetingAction
      : test
        ? deleteClassTestAction
        : deleteCalendarChangeAction;
    const id = meeting?.id ?? test?.id ?? change?.id;
    if (id) return action.run(() => fn({ ...base, id }), close);
  };
  return (
    <div className="space-y-4">
      {!weeklyOnly && !entry && !exam && (
        <select
          className="bg-card w-full rounded-md border p-2"
          aria-label="Repeat"
          value={once ? "once" : "weekly"}
          onChange={(e) => setOnce(e.target.value === "once")}
        >
          <option value="weekly">Every {day}</option>
          <option value="once">Only on {targetDate}</option>
        </select>
      )}
      {exam && (
        <div className="space-y-2">
          <p>{targetDate}</p>
          {!test && plans.length > 0 && (
            <select
              className="bg-card w-full rounded-md border p-2"
              aria-label="Class test"
              value={plan}
              onChange={(e) => {
                const t = plans.find((t) => t.id === e.target.value);
                setPlan(e.target.value);
                if (!t) {
                  setTopicKeys([]);
                  setSlideCountInput("");
                }
                if (t) {
                  setTeacherId(t.teacherAssignmentId);
                  setRoom(t.room ?? "");
                  setTopicKeys(t.topicKeys ?? []);
                  setSlideCountInput(
                    t.slideCount != null ? String(t.slideCount) : "",
                  );
                }
              }}
            >
              <option value="">New class test</option>
              {plans.map((t) => (
                <option key={t.id} value={t.id}>
                  CT {t.slotNumber} · {teacherLabel(t.teacherAssignmentId)} ·
                  Week {t.plannedWeek ?? "TBD"}
                </option>
              ))}
            </select>
          )}
          <div className="space-y-2">
            <p className="text-sm font-medium">Syllabus topics</p>
            <SyllabusTopicsPicker
              chapters={selectedCourse?.chapters ?? []}
              value={topicKeys}
              onChange={setTopicKeys}
            />
            <div className="space-y-1.5">
              <Label htmlFor="test-slide-count">Lecture slides to study</Label>
              <Input
                id="test-slide-count"
                type="number"
                min={0}
                max={999}
                value={slideCountInput}
                onChange={(e) => setSlideCountInput(e.target.value)}
                placeholder="Optional"
              />
            </div>
          </div>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="meeting-course">Course</Label>
          <Select
            value={courseId || undefined}
            onValueChange={(value) => {
              setCourseId(value);
              setTopicKeys([]);
              setSlideCountInput("");
              setPlan("");
              setSecond("");
              setSwitchWeek("");
              const course = courses.find((item) => item.id === value);
              setLabSwitch(String(course?.labSwitchAfterWeek ?? ""));
              setLabGroup(alternatingLab(course) ? "second" : "pending");
              setTeacherId(course?.teachers[0]?.id ?? "");
            }}
            disabled={!!test || courses.length === 0}
          >
            <SelectTrigger
              id="meeting-course"
              className="border-b-input w-full border-b px-2"
            >
              <SelectValue placeholder="Choose course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.code} · {course.title} ({course.type})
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
              if (v === second) setSecond(teacherId);
              setTeacherId(v);
            }}
          />
        </div>
        {!exam && !once && teachers.length > 1 && (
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
                !once && alternatingLab(selectedCourse)
                  ? "Lab group on even weeks"
                  : "Lab group"
              }
              id="meeting-group"
              value={labGroup}
              onChange={setLabGroup}
            />
            {!once &&
              alternatingLab(selectedCourse) &&
              labGroup &&
              labGroup !== "pending" && (
                <p className="text-muted-foreground text-xs">
                  {labLabels[groupForWeek(labGroup, 1)!]} on odd teaching weeks.
                </p>
              )}
          </div>
        )}
        {!once && splitLab(selectedCourse) && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lab-switch">Swap slots after teaching week</Label>
            <Input
              id="lab-switch"
              type="number"
              min={1}
              max={semester.targetTeachingWeeks - 1}
              value={labSwitch}
              onChange={(event) => setLabSwitch(event.target.value)}
            />
            <p className="text-muted-foreground text-xs">
              Applies to both groups for this course.
            </p>
          </div>
        )}
        {!once && second && selectedCourse?.type === "theory" && (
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
            <p className="text-muted-foreground text-xs">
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
          <Select
            value={day}
            onValueChange={(value) => setDay(value as ScheduleDayName)}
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
              <Select value={periodCount} onValueChange={setPeriodCount}>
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

      {!teachers.length && (
        <p className="text-muted-foreground">
          Add a matching course and teacher in Semester setup.
        </p>
      )}
      {!weeklyOnly &&
        !entry &&
        data.calendarChanges.map((c) => {
          const m = data.weeklyMeetings.find((m) => m.id === c.weeklyMeetingId);
          if (
            !m ||
            c.action !== "remove" ||
            (c.weekStartDate !== weekStart &&
              c.targetDate !== addDays(weekStart, DAY_OFFSETS[m.day]))
          )
            return null;
          return (
            <Button
              key={c.id}
              disabled={action.pending}
              variant="outline"
              onClick={() =>
                action.run(
                  () => deleteCalendarChangeAction({ ...base, id: c.id }),
                  close,
                )
              }
            >
              Restore{" "}
              {data.courses.find((course) => course.id === m.courseId)?.code} ·{" "}
              {m.day} P{m.firstPeriod}
            </Button>
          );
        })}
      <ActionError error={action.error} />
      <div className="flex flex-wrap justify-end gap-2">
        {entry && (
          <Button variant="ghost" disabled={action.pending} onClick={remove}>
            Delete
          </Button>
        )}
        {!weeklyOnly && meeting && entry && (
          <Button
            variant="outline"
            disabled={action.pending}
            onClick={() =>
              action.run(
                () =>
                  addCalendarChangeAction({
                    ...base,
                    scope: "date",
                    action: "remove",
                    targetDate: entry.date,
                    weeklyMeetingId: meeting.id,
                  }),
                close,
              )
            }
          >
            Skip {entry.date}
          </Button>
        )}
        <Button
          disabled={action.pending || !courseId || !teacherId}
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
  const action = useScheduleAction();
  const [editing, setEditing] = useState(initial.vacation);
  const date = addDays(weekStart, DAY_OFFSETS[initial.day ?? "Sat"]);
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
            action.setError(null);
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
              {v.name} · {v.start} – {v.end}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={action.pending}
              onClick={() => {
                setEditing(v);
                action.setError(null);
              }}
            >
              Edit
            </Button>
            <Button
              size="sm"
              type="button"
              variant="outline"
              disabled={action.pending}
              onClick={() => {
                if (confirm("Remove this vacation and resume classes?"))
                  void action.run(
                    () => changeVacationAction({ ...base, ...v, remove: true }),
                    close,
                  );
              }}
            >
              Remove
            </Button>
          </div>
        ))}
      <ActionError error={action.error} />
    </form>
  );
}
