import { teachingWeekStarts } from "./calendar";
import { addDays, classTestTimeRange, DAY_OFFSETS } from "./dates";
import { buildWeekEntries } from "./routine";
import type { ClassTestView, ScheduleDayName, SemesterData } from "./types";

export const TESTS_PER_TEACHER = 2;

type Assignment = Pick<
  ClassTestView,
  "state" | "plannedDay" | "plannedWeek" | "confirmedDate"
>;

export function hasTestSlot(test: Assignment) {
  return (
    test.state !== "cancelled" &&
    !!(test.confirmedDate || (test.plannedWeek && test.plannedDay))
  );
}

export function testCounts(tests: ClassTestView[]) {
  const counts = new Map<string, number>();
  for (const test of tests) {
    if (!hasTestSlot(test)) continue;
    const id = test.teacherAssignmentId;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

export function classTestIssue(data: SemesterData) {
  const counts = testCounts(data.classTests);
  const issues: string[] = [];
  const theory = data.courses.filter((course) => course.type === "theory");
  if (!theory.length)
    return "Add theory courses and teachers before publishing class tests.";
  for (const course of theory) {
    if (!course.teachers.length) issues.push(course.code + " (no teacher)");
    for (const teacher of course.teachers) {
      const count = counts.get(teacher.id) ?? 0;
      if (count !== TESTS_PER_TEACHER)
        issues.push(
          course.code + " · " + teacher.teacherName + " (" + count + "/2)",
        );
    }
  }
  return issues.length
    ? "Schedule two class tests per teacher before publishing. " +
        issues.join(", ")
    : null;
}

// Keep the database slot stable for existing records. CT labels follow the current schedule.
export function chronologicalTests(data: SemesterData) {
  const theory = new Set(
    data.courses.filter((c) => c.type === "theory").map((c) => c.id),
  );
  const weeks = data.classTests.some((t) => !t.confirmedDate && hasTestSlot(t))
    ? teachingWeekStarts(data)
    : [];
  const scheduled = data.classTests.flatMap((test) => {
    if (!theory.has(test.courseId) || !hasTestSlot(test)) return [];
    const week = test.plannedWeek && weeks[test.plannedWeek - 1];
    const date =
      test.confirmedDate ??
      (week && test.plannedDay
        ? addDays(week, DAY_OFFSETS[test.plannedDay])
        : "9999-12-31");
    return [
      {
        test,
        when: date + " " + (classTestTimeRange(test)?.startTime ?? "23:59"),
      },
    ];
  });
  scheduled.sort(
    (a, b) =>
      a.when.localeCompare(b.when) || a.test.id.localeCompare(b.test.id),
  );
  const counts = new Map<string, number>();
  const numbers = new Map<string, number>();
  for (const { test } of scheduled) {
    const next = (counts.get(test.teacherAssignmentId) ?? 0) + 1;
    counts.set(test.teacherAssignmentId, next);
    numbers.set(test.id, next);
  }
  return data.classTests.map((test) => ({
    ...test,
    slotNumber: numbers.get(test.id) ?? test.slotNumber,
  }));
}

export function classTestChoices(
  data: SemesterData,
  week: string,
  day: ScheduleDayName,
  quiz = false,
) {
  const counts = testCounts(data.classTests);
  return buildWeekEntries(week, data)
    .filter(
      (entry) =>
        !entry.labFinal &&
        entry.day === day &&
        entry.kind === (quiz ? "lab" : "class"),
    )
    .sort((a, b) => a.firstPeriod - b.firstPeriod)
    .flatMap((entry) => {
      const course = data.courses.find((c) => c.id === entry.courseId);
      return (course?.teachers ?? [])
        .filter(
          (t) =>
            (t.id === entry.teacherAssignmentId ||
              t.id === entry.secondTeacherAssignmentId) &&
            (quiz || (counts.get(t.id) ?? 0) < TESTS_PER_TEACHER),
        )
        .map((teacher) => ({ entry, teacher }));
    });
}
