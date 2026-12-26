"use client";

import { useRef, useState, useSyncExternalStore, type DragEvent } from "react";
import { CalendarPlus, ClipboardList, GraduationCap, Send } from "lucide-react";
import Choice from "@/components/shared/choice";
import { ToolbarActions } from "@/components/shared/toolbar";
import {
  classTestIssue,
  chronologicalTests,
  missingTests,
  savedTest,
} from "@/lib/schedule/class-tests";
import { routineEntryStyle } from "./routine-entry-style";
import { CourseSlot, EmptySlot } from "./empty-slot";
import TeacherAvatar from "./teacher-avatar";
import ClassTestPicker, { type TestChoice } from "./class-test-picker";
import { Button } from "@/components/ui/button";
import {
  publishSectionAction,
  saveClassTestAction,
  saveFinalExamAction,
} from "@/lib/schedule/actions";
import {
  EXAM_TABLE_DAYS,
  cellDate,
  classTestPlacement,
  classTestShortTime,
  classTestWeeks,
  finalExamPlacement,
  finalExamWeeks,
  finalShortTime,
  type ExamTableDay,
  type ExamWeekColumn,
} from "@/lib/schedule/exam-table";
import {
  addDays,
  formatShortDate,
  isDateString,
  dayNameForDate,
  isSchoolDay,
  todayInDhaka,
  weekStartFor,
} from "@/lib/schedule/dates";
import type {
  ClassTestView,
  FinalExamView,
  ScheduleDayName,
  SemesterData,
} from "@/lib/schedule/types";
import { shortName } from "@/lib/schedule/teachers";
import { cn } from "@/lib/utils";
import ActionError from "./action-error";
import EmptyBoard from "./empty-board";
import ClassTestEditorSheet from "./class-test-editor-sheet";
import FinalEditorSheet from "./final-editor-sheet";
import { useScheduleAction } from "./use-schedule-action";
type DragItem =
  | { kind: "test"; test: ClassTestView }
  | { kind: "final"; exam: FinalExamView };

type EditorState =
  | {
      kind: "test";
      editing?: ClassTestView;
      week?: number;
      day?: ScheduleDayName;
    }
  | {
      kind: "final";
      editing?: FinalExamView;
      date?: string;
      courseId?: string;
    };

/** What an editor should know about a board that is not finished. */
function BoardHint({ empty, missing }: { empty: boolean; missing: string[] }) {
  if (empty)
    return (
      <p role="status" className="text-muted-foreground px-4.5 py-3 text-sm">
        Nothing is planned yet. Press an empty square to add the first one.
      </p>
    );
  if (!missing.length) return null;
  return (
    <details className="border-line border-b px-4.5 py-3 text-sm">
      <summary className="cursor-pointer">
        Fewer than two tests ({missing.length})
      </summary>
      <p className="text-muted-foreground mt-1 max-w-prose">
        {missing.join(", ")}
      </p>
    </details>
  );
}

function revealWeek(node: HTMLTableCellElement | null) {
  node?.scrollIntoView?.({ inline: "end", block: "nearest" });
}

function cellKey(week: string, day: ExamTableDay) {
  return week + "|" + day;
}

const PREFERENCE_EVENT = "mechowarts:preference-change";

function readSavedPreference(key: string) {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribePreference(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onChange);
  window.addEventListener(PREFERENCE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PREFERENCE_EVENT, onChange);
  };
}

function savePreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage may be unavailable in private browsing; selection still works.
  }
  window.dispatchEvent(new Event(PREFERENCE_EVENT));
}

function useStoredPreference(key: string) {
  return useSyncExternalStore(
    subscribePreference,
    () => readSavedPreference(key) ?? "",
    () => "",
  );
}

function weekHasEntries<T extends { week: string }>(
  columns: T[],
  weeksWithEntries: Set<string>,
) {
  return columns.filter((column) => weeksWithEntries.has(column.week));
}

export default function ExamTableView({
  data,
  board,
  today = todayInDhaka(),
  onView,
  seesAll,
  onMarks,
  note,
}: {
  data: SemesterData;
  board?: "test" | "final";
  today?: string;
  /** Opens an entry to read it. Without this the board can be edited. */
  onView?: (kind: "test" | "final", id: string) => void;
  /** They see what is not published too. */
  seesAll?: boolean;
  /** Opens an entry for the marks of somebody who also edits it. */
  onMarks?: (kind: "test" | "final", id: string) => void;
  /** A few words under an entry, such as "In 2 days" or a mark. */
  note?: (kind: "test" | "final", id: string) => string;
}) {
  const finalsBoard = board === "final";
  const finalLabel = "Semester exam";
  const heading = "Class tests";
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [drag, setDrag] = useState<DragItem | null>(null);
  const [over, setOver] = useState<string>();
  const [addedWeeks, setAddedWeeks] = useState<string[]>([]);
  const action = useScheduleAction(String(data.semester.version));
  const testBoard = !finalsBoard;
  const [startWeek, setStartWeek] = useState<string>();
  const grid = useRef<HTMLDivElement>(null);
  /** The week that somebody chose is the first one they see. */
  const toStart = () => {
    if (grid.current) grid.current.scrollLeft = 0;
  };
  const examStartKey = `mechowarts:schedule:start-week:final:${data.semester.id}`;
  const examStart = useStoredPreference(examStartKey);
  function publishTests() {
    const issue = classTestIssue(data);
    if (issue) return action.setError({ message: issue });
    void action.run(() =>
      publishSectionAction({
        semesterId: data.semester.id,
        seriesCode: data.semester.seriesCode,
        section: "tests",
        expectedVersion: data.semester.version,
      }),
    );
  }

  function scheduleTest({ entry, teacher }: TestChoice, week: number) {
    void action.run(() =>
      saveClassTestAction({
        semesterId: data.semester.id,
        seriesCode: data.semester.seriesCode,
        expectedVersion: data.semester.version,
        courseId: entry.courseId,
        teacherAssignmentId: teacher.id,
        plannedWeek: week,
        plannedDay: entry.day,
        state: "confirmed",
        confirmedDate: entry.date,
        timeMode: "period",
        periodStart: entry.firstPeriod,
        periodCount: entry.periodCount,
        room: entry.room,
        customStartTime: null,
        customEndTime: null,
        cancellationNotice: null,
      }),
    );
  }

  const courses = new Map(data.courses.map((course) => [course.id, course]));
  const teachers = new Map<string, string>();
  for (const course of data.courses) {
    for (const teacher of course.teachers) {
      teachers.set(teacher.id, teacher.teacherName);
    }
  }

  const tests = chronologicalTests(data).filter(
    (test) => courses.get(test.courseId)?.type === "theory",
  );
  const allWeeks = classTestWeeks({
    ...data,
    classTests: tests,
  });
  const teachingWeeks = allWeeks.filter((column) => column.number !== null);
  const theoryCourses = data.courses.filter(
    (course) => course.type === "theory",
  );
  const assessments = data.finalExams.filter(
    (exam) => courses.get(exam.courseId)?.type === "theory",
  );
  const lastTeachingWeek = teachingWeeks.at(-1)?.week;
  const savedWeek =
    lastTeachingWeek &&
    isDateString(examStart) &&
    examStart <= addDays(lastTeachingWeek, 7 * 260)
      ? weekStartFor(examStart)
      : undefined;
  const finalColumns = finalExamWeeks(
    { ...data, finalExams: assessments },
    addedWeeks.at(-1) ?? savedWeek,
  );
  const placedFinalWeeks = new Set(
    assessments.map((exam) => weekStartFor(exam.examDate)),
  );
  const afterClasses = finalColumns.filter(
    (column) =>
      column.week > (lastTeachingWeek ?? "") ||
      placedFinalWeeks.has(column.week),
  );
  const firstExamWeek = finalsBoard
    ? (afterClasses.find((column) => column.week === examStart) ??
      afterClasses[0])
    : undefined;
  const examWeeksFromStart =
    finalsBoard && firstExamWeek
      ? afterClasses.filter((column) => column.week >= firstExamWeek.week)
      : finalColumns;
  const remainingCourses = theoryCourses.filter(
    (course) => !data.finalExams.some((exam) => exam.courseId === course.id),
  );
  const testsByCell = new Map<string, ClassTestView[]>();
  const unscheduledTests: ClassTestView[] = [];
  const sortedTests = tests.sort(
    (left, right) =>
      (left.state === "cancelled" ? 1 : 0) -
        (right.state === "cancelled" ? 1 : 0) ||
      (courses.get(left.courseId)?.code ?? "").localeCompare(
        courses.get(right.courseId)?.code ?? "",
      ) ||
      left.slotNumber - right.slotNumber ||
      (teachers.get(left.teacherAssignmentId) ?? "").localeCompare(
        teachers.get(right.teacherAssignmentId) ?? "",
      ),
  );
  for (const test of sortedTests) {
    const placement = classTestPlacement(test, allWeeks);
    if (!placement) {
      unscheduledTests.push(test);
      continue;
    }
    const key = cellKey(placement.week, placement.day);
    const group = testsByCell.get(key) ?? [];
    group.push(test);
    testsByCell.set(key, group);
  }
  const placedTestWeeks = new Set(
    [...testsByCell.keys()].map((key) => key.split("|")[0]),
  );
  const missing = missingTests({ ...data, classTests: tests });
  const allTestsPlaced =
    tests.length > 0 && unscheduledTests.length === 0 && !missing.length;
  const possibleWeeks = allTestsPlaced
    ? weekHasEntries(allWeeks, placedTestWeeks)
    : allWeeks;
  // It opens at this week, and shows everything again when the tests are over.
  const thisWeek = weekStartFor(today);
  const firstWeek =
    possibleWeeks.find((column) => column.week === startWeek) ??
    possibleWeeks.find((column) => column.week >= thisWeek) ??
    possibleWeeks[0];
  const testWeeks =
    board && firstWeek
      ? possibleWeeks.filter((column) => column.week >= firstWeek.week)
      : possibleWeeks;
  const finalsByCell = new Map<string, FinalExamView[]>();
  const sortedFinals = assessments.sort(
    (left, right) =>
      left.examDate.localeCompare(right.examDate) ||
      left.startTime.localeCompare(right.startTime) ||
      (courses.get(left.courseId)?.code ?? "").localeCompare(
        courses.get(right.courseId)?.code ?? "",
      ),
  );
  const allFinalsPlaced =
    assessments.length > 0 &&
    theoryCourses.length > 0 &&
    theoryCourses.every((course) =>
      assessments.some((exam) => exam.courseId === course.id),
    );
  const examWeeks = allFinalsPlaced
    ? weekHasEntries(
        examWeeksFromStart,
        new Set([
          ...placedFinalWeeks,
          ...addedWeeks,
          ...(savedWeek ? [savedWeek] : []),
        ]),
      )
    : examWeeksFromStart;
  for (const exam of sortedFinals) {
    const placement = finalExamPlacement(exam);
    const key = cellKey(placement.week, placement.day);
    const group = finalsByCell.get(key) ?? [];
    group.push(exam);
    finalsByCell.set(key, group);
  }

  // Exams can fall outside the teaching week. Show those days when they are
  // used, so nothing scheduled goes missing from the grid.
  const usedDays = new Set(
    [...(finalsBoard ? finalsByCell : testsByCell).keys()].map(
      (key) => key.split("|")[1],
    ),
  );
  const days = EXAM_TABLE_DAYS.filter(
    (item) => isSchoolDay(item.day) || usedDays.has(item.day),
  );

  function canDrop(item: DragItem, column: ExamWeekColumn, day: ExamTableDay) {
    const key = cellKey(column.week, day);
    if (item.kind === "final") return !finalsByCell.has(key);
    if (testsByCell.get(key)?.some((test) => test.state !== "cancelled"))
      return false;
    if (item.test.state === "cancelled" || !isSchoolDay(day)) return false;
    if (item.test.state === "planned") return column.number !== null;
    return true;
  }

  function dropOn(column: ExamWeekColumn, day: ExamTableDay) {
    const item = drag;
    if (!item || action.pending || !canDrop(item, column, day)) return;
    setDrag(null);
    setOver(undefined);
    const targetDate = cellDate(column.week, day);
    if (item.kind === "final") {
      const { exam } = item;
      if (
        weekStartFor(exam.examDate) === column.week &&
        dayNameForDate(exam.examDate) === day
      ) {
        return;
      }
      void action.run(() =>
        saveFinalExamAction({
          id: exam.id,
          semesterId: data.semester.id,
          seriesCode: data.semester.seriesCode,
          courseId: exam.courseId,
          examDate: targetDate,
          startTime: exam.startTime,
          endTime: exam.endTime,
          room: exam.room,
          expectedVersion: data.semester.version,
        }),
      );
      return;
    }
    const { test } = item;
    if (test.state === "cancelled") return;
    if (test.state === "planned") {
      if (column.number === null || !isSchoolDay(day)) return;
      if (test.plannedWeek === column.number && test.plannedDay === day) return;
    } else if (test.confirmedDate === targetDate) {
      return;
    }
    void action.run(() =>
      saveClassTestAction({
        ...savedTest(test),
        semesterId: data.semester.id,
        seriesCode: data.semester.seriesCode,
        plannedWeek: column.number ?? test.plannedWeek ?? null,
        plannedDay: isSchoolDay(day) ? day : null,
        state: "confirmed",
        confirmedDate: targetDate,
        cancellationNotice: null,
        expectedVersion: data.semester.version,
      }),
    );
  }

  function dragTarget(
    itemKind: DragItem["kind"],
    column: ExamWeekColumn,
    day: ExamTableDay,
  ) {
    if (!drag || !canDrop(drag, column, day)) return {};
    const key = itemKind + ":" + cellKey(column.week, day);
    return {
      "data-over": over === key || undefined,
      onDragOver(event: DragEvent<HTMLTableCellElement>) {
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
        setOver(key);
      },
      onDragLeave() {
        setOver((current) => (current === key ? undefined : current));
      },
      onDrop(event: DragEvent<HTMLTableCellElement>) {
        event.preventDefault();
        dropOn(column, day);
      },
    };
  }

  function startDrag(event: DragEvent<HTMLButtonElement>, item: DragItem) {
    if (action.pending) {
      event.preventDefault();
      return;
    }
    if (!event.dataTransfer) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData(
      "text/plain",
      item.kind === "test" ? item.test.id : item.exam.id,
    );
    setDrag(item);
  }

  function renderTestChip(test: ClassTestView) {
    const course = courses.get(test.courseId);
    const code = course?.code ?? "Course";
    const cancelled = test.state === "cancelled";
    const assigned = course?.teachers.find(
      (t) => t.id === test.teacherAssignmentId,
    );
    const teacher = assigned?.teacherName ?? "Teacher not set";
    const title = [
      code,
      course?.title,
      cancelled ? "Cancelled" : "Class test " + test.slotNumber,
      teacher,
      classTestShortTime(test),
      test.room,
      test.cancellationNotice,
      test.topics,
    ]
      .filter(Boolean)
      .join(" · ");
    const draggable = !onView && !cancelled && !action.pending;
    return (
      <button
        key={test.id}
        type="button"
        data-guide="test"
        draggable={draggable}
        title={title}
        onClick={() =>
          onView
            ? onView("test", test.id)
            : setEditor({ kind: "test", editing: test })
        }
        onDragStart={(event) => startDrag(event, { kind: "test", test })}
        onDragEnd={() => {
          setDrag(null);
          setOver(undefined);
        }}
        className={cn(
          routineEntryStyle,
          cancelled
            ? "border-line bg-card text-muted-foreground"
            : "border-warning bg-warning-surface",
          draggable && "cursor-grab active:cursor-grabbing",
        )}
      >
        <span className="flex w-full items-center gap-1">
          <span
            className={cn(
              "min-w-0 flex-1 truncate font-semibold",
              cancelled && "line-through",
            )}
          >
            {code}
          </span>
          <span className="shrink-0 text-sm font-semibold">
            {cancelled ? "Cancelled" : "CT " + test.slotNumber}
          </span>
        </span>
        <span className="text-muted-foreground flex max-w-full items-center gap-1 text-sm">
          <TeacherAvatar size="xs" name={teacher} photo={assigned?.photo} />
          <span className="truncate">
            {assigned ? shortName(assigned) : teacher} ·{" "}
            {classTestShortTime(test)}
          </span>
        </span>
        {noteLine("test", test.id)}
      </button>
    );
  }

  function marksOf(kind: "test" | "final", id: string) {
    return () => {
      setEditor(null);
      onMarks?.(kind, id);
    };
  }

  function noteLine(kind: "test" | "final", id: string) {
    const text = note?.(kind, id);
    return (
      text && (
        <span className="max-w-full truncate text-sm font-medium">{text}</span>
      )
    );
  }

  function renderFinalChip(exam: FinalExamView) {
    const course = courses.get(exam.courseId);
    const code = course?.code ?? "Course";
    const title = [
      code,
      course?.title,
      finalLabel,
      finalShortTime(exam),
      exam.room,
    ]
      .filter(Boolean)
      .join(" · ");
    const draggable = !onView && !action.pending;
    return (
      <button
        key={exam.id}
        type="button"
        data-guide="final"
        draggable={draggable}
        title={title}
        onClick={() =>
          onView
            ? onView("final", exam.id)
            : setEditor({ kind: "final", editing: exam })
        }
        onDragStart={(event) => startDrag(event, { kind: "final", exam })}
        onDragEnd={() => {
          setDrag(null);
          setOver(undefined);
        }}
        className={cn(
          routineEntryStyle,
          "border-primary bg-secondary",
          draggable && "cursor-grab active:cursor-grabbing",
        )}
      >
        <span className="flex w-full items-center gap-1">
          <span className="min-w-0 flex-1 truncate font-semibold">{code}</span>
          <span className="shrink-0 text-sm font-semibold">Exam</span>
        </span>
        <span className="text-muted-foreground block max-w-full truncate text-sm">
          {finalShortTime(exam)}
          {exam.room ? " · " + exam.room : ""}
        </span>
        {noteLine("final", exam.id)}
      </button>
    );
  }

  if (onView && board && !(finalsBoard ? assessments : tests).length)
    return (
      <EmptyBoard board={board} semester={data.semester} seesAll={seesAll} />
    );

  return (
    <div
      className={cn(
        board
          ? "[&_thead]:bg-card flex min-h-0 flex-1 flex-col [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-20"
          : "space-y-4",
      )}
    >
      {finalsBoard && firstExamWeek && (
        <ToolbarActions>
          <Choice
            label="Starting week"
            value={firstExamWeek.week}
            options={afterClasses.map((column) => [
              column.week,
              "From " + column.label + " · " + column.range,
            ])}
            className="max-sm:max-w-50"
            onChange={(value) => {
              savePreference(examStartKey, value);
              toStart();
            }}
          />
          {!onView && (
            <Button
              variant="outline"
              onClick={() => {
                const lastVisible = examWeeks.at(-1);
                const next = lastVisible
                  ? addDays(lastVisible.week, 7)
                  : firstExamWeek.week;
                setAddedWeeks((previous) => [...previous, next]);
              }}
            >
              <CalendarPlus aria-hidden />
              Show next week
            </Button>
          )}
        </ToolbarActions>
      )}
      {testBoard && (
        <ToolbarActions>
          {board && possibleWeeks.length > 1 && (
            <Choice
              label="Starting week"
              value={firstWeek.week}
              options={possibleWeeks.map((column) => [
                column.week,
                "From " +
                  (column.number === null ? column.range : column.label),
              ])}
              onChange={(value) => {
                setStartWeek(value);
                toStart();
              }}
            />
          )}
          {!onView && !data.semester.testsPublishedAt && (
            <Button
              type="button"
              disabled={action.pending}
              onClick={publishTests}
            >
              <Send aria-hidden />
              Publish class tests
            </Button>
          )}
        </ToolbarActions>
      )}
      {!board && (
        <p className="text-muted-foreground text-sm">
          Select a cell to add an assessment, or drag a chip to another cell to
          reschedule it.
        </p>
      )}
      <ActionError error={action.error} />
      {!onView && board && (
        <BoardHint
          empty={!(finalsBoard ? assessments : tests).length}
          missing={testBoard ? missing : []}
        />
      )}

      {!finalsBoard && (
        <section
          aria-label={heading + " table"}
          className={board ? "flex min-h-0 flex-1 flex-col gap-2" : "space-y-2"}
        >
          {!board && (
            <h2 className="flex items-center gap-2 text-base font-semibold sm:text-lg">
              <ClipboardList
                className="text-primary size-4 shrink-0"
                aria-hidden="true"
              />
              {heading}
              <span className="bg-secondary text-secondary-foreground rounded-md px-1.5 py-0.5 text-sm tabular-nums">
                {tests.length}
              </span>
            </h2>
          )}
          {unscheduledTests.length > 0 && (
            <div className="rounded-xl border border-dashed p-3">
              <p className="text-muted-foreground mb-2 text-sm font-semibold">
                Unscheduled{!onView && " · drag onto a week and day"}
              </p>
              <div className="flex max-w-md flex-col gap-1 sm:max-w-sm">
                {unscheduledTests.map(renderTestChip)}
              </div>
            </div>
          )}
          <div
            ref={grid}
            className={cn(
              "bg-card overflow-auto",
              board ? "min-h-0 flex-1" : "rounded-xl border",
            )}
          >
            <table
              className={cn(
                "w-full min-w-max border-separate border-spacing-0 text-left text-sm",
                board && "h-full",
              )}
            >
              <caption className="sr-only">
                {heading} by day and teaching week
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="bg-card border-border text-muted-foreground sticky left-0 z-20 w-16 min-w-16 border-r border-b px-2 py-2 text-sm font-semibold"
                  >
                    Day
                  </th>
                  {testWeeks.map((column) => (
                    <th
                      key={column.week}
                      scope="col"
                      className="bg-card border-border min-w-36 border-r border-b px-2 py-2 align-top font-semibold last:border-r-0"
                    >
                      <span className="block truncate">{column.label}</span>
                      <span className="text-muted-foreground block text-sm font-normal">
                        {column.range}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map(({ day, label }) => {
                  const schoolDay = isSchoolDay(day);
                  return (
                    <tr key={day} className="[&:last-child>*]:border-b-0">
                      <th
                        scope="row"
                        className={cn(
                          "bg-card border-border sticky left-0 z-10 border-r border-b px-2 py-2 align-top font-semibold",
                          !schoolDay && "text-muted-foreground",
                        )}
                      >
                        <span title={label}>{day}</span>
                        {!schoolDay && (
                          <span className="block text-sm font-normal">
                            No classes
                          </span>
                        )}
                      </th>
                      {testWeeks.map((column) => {
                        const key = cellKey(column.week, day);
                        const items = testsByCell.get(key) ?? [];
                        const canAdd =
                          !onView &&
                          column.number !== null &&
                          schoolDay &&
                          items.every((test) => test.state === "cancelled");
                        const dragProps = dragTarget("test", column, day);
                        const overNow = over === "test:" + key;
                        return (
                          <td
                            key={key}
                            data-week={column.week}
                            data-day={day}
                            {...dragProps}
                            className={cn(
                              "border-border relative h-px min-w-36 border-r border-b p-0 align-top transition-colors last:border-r-0",
                              overNow &&
                                "bg-selected ring-primary ring-2 ring-inset",
                            )}
                          >
                            <div className="flex h-full flex-col">
                              {items.map(renderTestChip)}
                              {canAdd && (
                                <ClassTestPicker
                                  data={data}
                                  week={column.week}
                                  day={day as ScheduleDayName}
                                  label={
                                    "Add class test " +
                                    label +
                                    " " +
                                    column.label
                                  }
                                  below={!!items.length}
                                  disabled={action.pending}
                                  onChoose={(choice) =>
                                    scheduleTest(choice, column.number!)
                                  }
                                />
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(!board || finalsBoard) && (
        <section
          aria-label={finalLabel + "s table"}
          className={board ? "flex min-h-0 flex-1 flex-col gap-2" : "space-y-2"}
        >
          {!board && (
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <GraduationCap className="size-4" />
              Semester exams
            </h2>
          )}
          <div
            ref={finalsBoard ? grid : undefined}
            className={cn(
              "bg-card overflow-auto",
              board ? "min-h-0 flex-1" : "rounded-xl border",
            )}
          >
            <table
              className={cn(
                "w-full min-w-max border-separate border-spacing-0 text-left text-sm",
                board && "h-full",
              )}
            >
              <caption className="sr-only">
                {finalLabel}s by day and week.
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="bg-card border-border text-muted-foreground sticky left-0 z-20 w-16 min-w-16 border-r border-b px-2 py-2 text-sm font-semibold"
                  >
                    Day
                  </th>
                  {examWeeks.map((column) => (
                    <th
                      key={column.week}
                      scope="col"
                      ref={
                        addedWeeks.at(-1) === column.week
                          ? revealWeek
                          : undefined
                      }
                      className="bg-card border-border min-w-36 border-r border-b px-2 py-2 align-top font-semibold last:border-r-0"
                    >
                      <span className="block truncate">{column.label}</span>
                      <span className="text-muted-foreground block text-sm font-normal">
                        {column.range}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map(({ day, label }) => (
                  <tr key={day} className="[&:last-child>*]:border-b-0">
                    <th
                      scope="row"
                      className="bg-card border-border sticky left-0 z-10 border-r border-b px-2 py-2 align-top font-semibold"
                    >
                      <span title={label}>{day}</span>
                    </th>
                    {examWeeks.map((column) => {
                      const key = cellKey(column.week, day);
                      const items = finalsByCell.get(key) ?? [];
                      const targetDate = cellDate(column.week, day);
                      const dragProps = dragTarget("final", column, day);
                      const overNow = over === "final:" + key;
                      return (
                        <td
                          key={key}
                          data-week={column.week}
                          data-day={day}
                          {...dragProps}
                          className={cn(
                            "border-border relative h-px min-w-36 border-r border-b p-0 align-top transition-colors last:border-r-0",
                            overNow &&
                              "bg-selected ring-primary ring-2 ring-inset",
                          )}
                        >
                          <div className="flex h-full flex-col">
                            {items.map(renderFinalChip)}
                            {!onView &&
                              !items.length &&
                              (allFinalsPlaced ? (
                                <EmptySlot
                                  label={
                                    "Move semester exam to " +
                                    label +
                                    " " +
                                    column.label
                                  }
                                  disabled={action.pending}
                                >
                                  {(close) =>
                                    sortedFinals.map((exam) => (
                                      <Button
                                        key={exam.id}
                                        type="button"
                                        variant="ghost"
                                        className="justify-start"
                                        onClick={() => {
                                          close();
                                          setEditor({
                                            kind: "final",
                                            editing: exam,
                                            date: targetDate,
                                          });
                                        }}
                                      >
                                        Move {courses.get(exam.courseId)?.code}{" "}
                                        from {formatShortDate(exam.examDate)}
                                      </Button>
                                    ))
                                  }
                                </EmptySlot>
                              ) : (
                                <CourseSlot
                                  courses={remainingCourses}
                                  label={
                                    "Add " +
                                    finalLabel.toLowerCase() +
                                    " " +
                                    label +
                                    " " +
                                    column.label
                                  }
                                  disabled={action.pending}
                                  onChoose={(course) =>
                                    setEditor({
                                      kind: "final",
                                      date: targetDate,
                                      courseId: course.id,
                                    })
                                  }
                                />
                              ))}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {editor?.kind === "test" && (
        <ClassTestEditorSheet
          key={
            editor.editing
              ? "edit-" + editor.editing.id
              : "add-" + editor.week + "-" + editor.day
          }
          data={data}
          editing={editor.editing}
          initialWeek={editor.week}
          initialDay={editor.day}
          close={() => setEditor(null)}
          onMarks={
            onMarks && editor.editing && marksOf("test", editor.editing.id)
          }
        />
      )}
      {editor?.kind === "final" && (
        <FinalEditorSheet
          key={
            editor.editing ? "edit-" + editor.editing.id : "add-" + editor.date
          }
          data={data}
          editing={editor.editing}
          initialDate={editor.date}
          initialCourseId={editor.courseId}
          close={() => setEditor(null)}
          onMarks={
            onMarks && editor.editing && marksOf("final", editor.editing.id)
          }
        />
      )}
    </div>
  );
}
