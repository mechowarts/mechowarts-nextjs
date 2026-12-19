"use client";

import { useState, type DragEvent } from "react";
import { ClipboardList, GraduationCap, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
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
  dayNameForDate,
  isSchoolDay,
  weekStartFor,
} from "@/lib/schedule/dates";
import type {
  ClassTestView,
  FinalExamView,
  ScheduleDayName,
  SemesterData,
} from "@/lib/schedule/types";
import { cn } from "@/lib/utils";
import ActionError from "./action-error";
import ClassTestEditorSheet from "./class-test-editor-sheet";
import FinalEditorSheet from "./final-editor-sheet";
import { useScheduleAction } from "./use-schedule-action";
import { buildWeekEntries } from "@/lib/schedule/routine";
import { labLabels } from "@/lib/schedule/groups";
import Link from "next/link";
import RoutineEntryDialog from "./routine-entry-dialog";
import type { RoutineGridEntry } from "@/lib/schedule/types";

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
  | { kind: "final"; editing?: FinalExamView; date?: string };

function cellKey(week: string, day: ExamTableDay) {
  return week + "|" + day;
}

export default function ExamTableView({
  data,
  board,
  onView,
}: {
  data: SemesterData;
  board?: "classes" | "test" | "quiz" | "final";
  onView?: (kind: "test" | "final", id: string) => void;
}) {
  const [classEditor, setClassEditor] = useState<{
    week: string;
    day: ScheduleDayName;
    entry?: RoutineGridEntry;
  } | null>(null);
  const classes = board === "classes";
  const quiz = board === "quiz";
  const heading = classes
    ? "Classes & labs"
    : quiz
      ? "Lab quizzes"
      : "Class tests";
  const days = EXAM_TABLE_DAYS.filter((item) => isSchoolDay(item.day));
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [drag, setDrag] = useState<DragItem | null>(null);
  const [over, setOver] = useState<string>();
  const [extraWeeks, setExtraWeeks] = useState(4);
  const action = useScheduleAction();

  const courses = new Map(data.courses.map((course) => [course.id, course]));
  const teachers = new Map<string, string>();
  for (const course of data.courses) {
    for (const teacher of course.teachers) {
      teachers.set(teacher.id, teacher.teacherName);
    }
  }

  const tests = data.classTests.filter(
    (test) => !classes && (courses.get(test.courseId)?.type === "lab") === quiz,
  );
  const testWeeks = classTestWeeks({
    ...data,
    classTests: classes ? data.classTests : tests,
  });
  const classesByCell = new Map<string, RoutineGridEntry[]>();
  if (classes)
    for (const column of testWeeks) {
      for (const entry of buildWeekEntries(column.week, data)) {
        if (entry.kind === "test") continue;
        const key = cellKey(column.week, entry.day);
        const group = classesByCell.get(key) ?? [];
        group.push(entry);
        classesByCell.set(key, group);
      }
    }
  const examWeeks = finalExamWeeks(data, extraWeeks);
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
    const placement = classTestPlacement(test, testWeeks);
    if (!placement) {
      unscheduledTests.push(test);
      continue;
    }
    const key = cellKey(placement.week, placement.day);
    const group = testsByCell.get(key) ?? [];
    group.push(test);
    testsByCell.set(key, group);
  }
  const finalsByCell = new Map<string, FinalExamView[]>();
  const sortedFinals = [...data.finalExams].sort(
    (left, right) =>
      left.examDate.localeCompare(right.examDate) ||
      left.startTime.localeCompare(right.startTime) ||
      (courses.get(left.courseId)?.code ?? "").localeCompare(
        courses.get(right.courseId)?.code ?? "",
      ),
  );
  for (const exam of sortedFinals) {
    const placement = finalExamPlacement(exam);
    const key = cellKey(placement.week, placement.day);
    const group = finalsByCell.get(key) ?? [];
    group.push(exam);
    finalsByCell.set(key, group);
  }

  function canDrop(item: DragItem, column: ExamWeekColumn, day: ExamTableDay) {
    if (item.kind === "final") return true;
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
          syllabus: exam.syllabus,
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
        id: test.id,
        semesterId: data.semester.id,
        seriesCode: data.semester.seriesCode,
        courseId: test.courseId,
        teacherAssignmentId: test.teacherAssignmentId,
        plannedWeek: column.number ?? test.plannedWeek ?? null,
        plannedDay: isSchoolDay(day) ? day : null,
        state: test.state,
        confirmedDate: test.state === "confirmed" ? targetDate : null,
        timeMode: test.customStartTime ? "custom" : "period",
        periodStart: test.periodStart,
        periodCount: test.periodCount,
        customStartTime: test.customStartTime,
        customEndTime: test.customEndTime,
        room: test.room,
        topicKeys: test.topicKeys ?? [],
        slideCount: test.slideCount ?? null,
        cancellationNotice: test.cancellationNotice,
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
    const teacher = teachers.get(test.teacherAssignmentId) ?? "Teacher not set";
    const stateLabel =
      test.state === "planned"
        ? "Tentative"
        : test.state === "cancelled"
          ? "Cancelled"
          : "Confirmed";
    const title = [
      code,
      course?.title,
      (quiz ? "Lab quiz " : "Class test ") + test.slotNumber,
      teacher,
      classTestShortTime(test),
      test.room,
      stateLabel,
      test.cancellationNotice,
      test.topics,
    ]
      .filter(Boolean)
      .join(" · ");
    const draggable = !onView && test.state !== "cancelled" && !action.pending;
    return (
      <button
        key={test.id}
        type="button"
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
          "focus-visible:ring-ring w-full rounded-lg border px-2 py-1.5 text-left text-xs shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none",
          test.state === "cancelled"
            ? "border-destructive/40 bg-destructive/10 text-muted-foreground border-dashed"
            : test.state === "planned"
              ? "border-border bg-muted/50 text-foreground hover:border-primary/60 border-dashed"
              : "border-primary/40 bg-primary/10 text-foreground hover:border-primary border-solid",
          draggable && "cursor-grab active:cursor-grabbing",
        )}
      >
        <span className="flex items-center gap-1">
          <span className="min-w-0 flex-1 truncate font-semibold">{code}</span>
          <span
            className={cn(
              "shrink-0 rounded px-1 text-[10px] font-semibold",
              test.state === "cancelled"
                ? "bg-destructive/15 text-destructive"
                : test.state === "planned"
                  ? "bg-secondary text-secondary-foreground"
                  : "bg-primary/15 text-foreground",
            )}
          >
            {quiz ? "Quiz " : "CT"}
            {test.slotNumber}
          </span>
        </span>
        <span className="text-muted-foreground mt-0.5 block truncate text-[11px]">
          {teacher} · {classTestShortTime(test)}
        </span>
      </button>
    );
  }

  function renderFinalChip(exam: FinalExamView) {
    const course = courses.get(exam.courseId);
    const code = course?.code ?? "Course";
    const title = [
      code,
      course?.title,
      "Semester exam",
      finalShortTime(exam),
      exam.room,
      exam.syllabus,
    ]
      .filter(Boolean)
      .join(" · ");
    const draggable = !onView && !action.pending;
    return (
      <button
        key={exam.id}
        type="button"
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
          "border-primary/40 bg-primary/10 text-foreground hover:border-primary focus-visible:ring-ring w-full rounded-lg border px-2 py-1.5 text-left text-xs shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none",
          draggable && "cursor-grab active:cursor-grabbing",
        )}
      >
        <span className="flex items-center gap-1">
          <span className="min-w-0 flex-1 truncate font-semibold">{code}</span>
          <span className="bg-primary/15 text-foreground shrink-0 rounded px-1 text-[10px] font-semibold">
            Final
          </span>
        </span>
        <span className="text-muted-foreground mt-0.5 block truncate text-[11px]">
          {finalShortTime(exam)}
          {exam.room ? " · " + exam.room : ""}
        </span>
      </button>
    );
  }

  return (
    <div
      className={cn(
        "space-y-4",
        board &&
          "[&_thead]:bg-card [&_section>div.overflow-x-auto]:max-h-[calc(100dvh-8rem)] [&_table]:h-[calc(100dvh-9rem)] [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-20",
      )}
    >
      {!board && (
        <p className="text-muted-foreground text-xs sm:text-sm">
          Use the + in a cell to add an assessment, or drag a chip to another
          cell to reschedule it.
        </p>
      )}
      <ActionError error={action.error} />

      {board !== "final" && (
        <section aria-label={heading + " table"} className="space-y-2">
          <h2 className="flex items-center gap-2 text-base font-semibold sm:text-lg">
            <ClipboardList
              className="text-primary size-4 shrink-0"
              aria-hidden="true"
            />
            {heading}
            <span className="bg-secondary text-secondary-foreground rounded-md px-1.5 py-0.5 text-xs tabular-nums">
              {classes
                ? [...classesByCell.values()].flat().length
                : tests.length}
            </span>
          </h2>
          {unscheduledTests.length > 0 && (
            <div className="rounded-xl border border-dashed p-3">
              <p className="text-muted-foreground mb-2 text-xs font-semibold">
                Unscheduled{!onView && " · drag onto a week and day"}
              </p>
              <div className="flex max-w-md flex-col gap-1 sm:max-w-sm">
                {unscheduledTests.map(renderTestChip)}
              </div>
            </div>
          )}
          <div className="bg-card border-border overflow-x-auto rounded-xl border">
            <table className="w-full min-w-max border-separate border-spacing-0 text-left text-xs">
              <caption className="sr-only">
                {heading} by day and teaching week
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="bg-card border-border text-muted-foreground sticky left-0 z-20 w-16 min-w-16 border-r border-b px-2 py-2 text-[11px] font-semibold tracking-wide uppercase"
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
                      <span className="text-muted-foreground block text-[11px] font-normal">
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
                          !schoolDay && "bg-muted/60 text-muted-foreground",
                        )}
                      >
                        <span title={label}>{day}</span>
                        {!schoolDay && (
                          <span className="block text-[10px] font-normal">
                            No classes
                          </span>
                        )}
                      </th>
                      {testWeeks.map((column) => {
                        const key = cellKey(column.week, day);
                        const items = testsByCell.get(key) ?? [];
                        const canAdd =
                          !onView && column.number !== null && schoolDay;
                        const meetings = classesByCell.get(key) ?? [];
                        const dragProps = dragTarget("test", column, day);
                        const overNow = over === "test:" + key;
                        return (
                          <td
                            key={key}
                            data-week={column.week}
                            data-day={day}
                            {...dragProps}
                            className={cn(
                              "border-border hover:bg-muted/20 min-w-36 border-r border-b p-1.5 align-top transition-colors last:border-r-0",
                              !schoolDay && "bg-muted/30",
                              overNow &&
                                "bg-primary/10 ring-primary ring-2 ring-inset",
                            )}
                          >
                            <div className="flex flex-col gap-1">
                              {items.map(renderTestChip)}
                              {meetings
                                .sort(
                                  (left, right) =>
                                    left.firstPeriod - right.firstPeriod,
                                )
                                .map((entry) => {
                                  const content = (
                                    <>
                                      <strong>
                                        P{entry.firstPeriod}
                                        {entry.periodCount > 1 &&
                                          "–" +
                                            (entry.firstPeriod +
                                              entry.periodCount -
                                              1)}{" "}
                                        · {entry.courseCode}
                                      </strong>
                                      <span className="block">
                                        {entry.teacherName}
                                      </span>
                                      <span className="text-muted-foreground">
                                        {[
                                          entry.room,
                                          entry.labGroup &&
                                            labLabels[entry.labGroup],
                                        ]
                                          .filter(Boolean)
                                          .join(" · ")}
                                      </span>
                                    </>
                                  );
                                  const style = cn(
                                    "rounded-lg border p-2 text-left hover:border-primary",
                                    entry.kind === "lab"
                                      ? "bg-accent"
                                      : "bg-primary/5",
                                  );
                                  return onView ? (
                                    <Link
                                      className={style}
                                      key={entry.key}
                                      href={
                                        "/dashboard/schedule/class-routine?" +
                                        new URLSearchParams({
                                          series: data.semester.seriesCode,
                                          semester: data.semester.id,
                                          week: entry.date,
                                          view: "day",
                                          course: entry.courseId,
                                        })
                                      }
                                    >
                                      {content}
                                    </Link>
                                  ) : (
                                    <button
                                      type="button"
                                      className={style}
                                      key={entry.key}
                                      onClick={() =>
                                        setClassEditor({
                                          week: column.week,
                                          day: entry.day,
                                          entry,
                                        })
                                      }
                                    >
                                      {content}
                                    </button>
                                  );
                                })}
                              {canAdd && (
                                <button
                                  type="button"
                                  disabled={action.pending}
                                  onClick={() =>
                                    classes
                                      ? setClassEditor({
                                          week: column.week,
                                          day: day as ScheduleDayName,
                                        })
                                      : setEditor({
                                          kind: "test",
                                          week: column.number!,
                                          day: day as ScheduleDayName,
                                        })
                                  }
                                  aria-label={
                                    (classes
                                      ? "Add class "
                                      : quiz
                                        ? "Add lab quiz "
                                        : "Add class test ") +
                                    label +
                                    " " +
                                    column.label
                                  }
                                  className={cn(
                                    "text-muted-foreground hover:border-primary/60 hover:bg-primary/5 hover:text-primary focus-visible:ring-ring flex min-h-7 w-full items-center justify-center rounded-md border border-dashed transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50",
                                    items.length === 0
                                      ? "border-border/70 min-h-14"
                                      : "border-transparent",
                                  )}
                                >
                                  <Plus
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                </button>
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

      {(!board || board === "final") && (
        <section aria-label="Semester exams table" className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 text-base font-semibold sm:text-lg">
              <GraduationCap
                className="text-primary size-4 shrink-0"
                aria-hidden="true"
              />
              Semester exams
              <span className="bg-secondary text-secondary-foreground rounded-md px-1.5 py-0.5 text-xs tabular-nums">
                {data.finalExams.length}
              </span>
            </h2>
            <Button
              size="xs"
              variant="outline"
              className="ml-auto"
              onClick={() => setExtraWeeks((count) => count + 1)}
            >
              Show another week
            </Button>
          </div>
          <div className="bg-card border-border overflow-x-auto rounded-xl border">
            <table className="w-full min-w-max border-separate border-spacing-0 text-left text-xs">
              <caption className="sr-only">
                Semester exams by day and week. Each cell has an add button;
                drag a semester exam to move it.
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="bg-card border-border text-muted-foreground sticky left-0 z-20 w-16 min-w-16 border-r border-b px-2 py-2 text-[11px] font-semibold tracking-wide uppercase"
                  >
                    Day
                  </th>
                  {examWeeks.map((column) => (
                    <th
                      key={column.week}
                      scope="col"
                      className={cn(
                        "bg-card border-border min-w-36 border-r border-b px-2 py-2 align-top font-semibold last:border-r-0",
                        column.label.startsWith("Exam week") && "bg-primary/5",
                      )}
                    >
                      <span className="block truncate">{column.label}</span>
                      <span className="text-muted-foreground block text-[11px] font-normal">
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
                            "border-border hover:bg-muted/20 min-w-36 border-r border-b p-1.5 align-top transition-colors last:border-r-0",
                            column.label.startsWith("Exam week") &&
                              "bg-primary/5",
                            overNow &&
                              "bg-primary/10 ring-primary ring-2 ring-inset",
                          )}
                        >
                          <div className="flex flex-col gap-1">
                            {items.map(renderFinalChip)}
                            {!onView && (
                              <button
                                type="button"
                                disabled={action.pending}
                                onClick={() =>
                                  setEditor({ kind: "final", date: targetDate })
                                }
                                aria-label={
                                  "Add semester exam " +
                                  label +
                                  " " +
                                  column.label
                                }
                                className={cn(
                                  "text-muted-foreground hover:border-primary/60 hover:bg-primary/5 hover:text-primary focus-visible:ring-ring flex min-h-7 w-full items-center justify-center rounded-md border border-dashed transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50",
                                  items.length === 0
                                    ? "border-border/70 min-h-14"
                                    : "border-transparent",
                                )}
                              >
                                <Plus className="size-3.5" aria-hidden="true" />
                              </button>
                            )}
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

      {classEditor && (
        <RoutineEntryDialog
          weekStart={classEditor.week}
          data={data}
          initial={{
            day: classEditor.day,
            entry: classEditor.entry,
            firstPeriod: classEditor.entry?.firstPeriod,
          }}
          close={() => setClassEditor(null)}
        />
      )}
      {editor?.kind === "test" && (
        <ClassTestEditorSheet
          quiz={quiz}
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
          close={() => setEditor(null)}
        />
      )}
    </div>
  );
}
