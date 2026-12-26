import { teachingWeekStarts } from "./calendar";
import {
  addDays,
  classTestTimeRange,
  DAY_OFFSETS,
  formatDateLabel,
} from "./dates";
import { buildWeekEntries } from "./routine";
import { shortName } from "./teachers";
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

/** Teachers who have fewer tests than they need, such as "MTE 2205 · FRB (1/2)". */
export function missingTests(data: SemesterData) {
  const counts = testCounts(data.classTests);
  return data.courses
    .filter((course) => course.type === "theory")
    .flatMap((course) => {
      if (!course.teachers.length) return [course.code + " (no teacher)"];
      return course.teachers
        .map((teacher) => ({ teacher, count: counts.get(teacher.id) ?? 0 }))
        .filter(({ count }) => count < TESTS_PER_TEACHER)
        .map(
          ({ teacher, count }) =>
            `${course.code} · ${shortName(teacher)} (${count}/${TESTS_PER_TEACHER})`,
        );
    });
}

/** Dates come in one by one, so one test is enough to publish them. */
export function classTestIssue(data: SemesterData) {
  const theory = new Set(
    data.courses.filter((c) => c.type === "theory").map((c) => c.id),
  );
  return data.classTests.some(
    (test) => theory.has(test.courseId) && hasTestSlot(test),
  )
    ? null
    : "Plan at least one class test before you publish them.";
}

/** What a test is saved with now, for an action that changes a part of it. */
export function savedTest(test: ClassTestView) {
  return {
    id: test.id,
    courseId: test.courseId,
    teacherAssignmentId: test.teacherAssignmentId,
    plannedWeek: test.plannedWeek,
    plannedDay: test.plannedDay ?? null,
    confirmedDate: test.confirmedDate,
    timeMode: test.customStartTime ? ("custom" as const) : ("period" as const),
    periodStart: test.periodStart,
    periodCount: test.periodCount,
    customStartTime: test.customStartTime,
    customEndTime: test.customEndTime,
    room: test.room,
    topicKeys: test.topicKeys ?? [],
    slideCount: test.slideCount ?? null,
    slideIds: test.slideIds,
  };
}

/** The day of a test: the confirmed one, or the one it is planned for. */
export function testDate(
  data: SemesterData,
  test: Pick<ClassTestView, "confirmedDate" | "plannedWeek" | "plannedDay">,
  weeks = teachingWeekStarts(data),
) {
  const week = test.plannedWeek && weeks[test.plannedWeek - 1];
  return (
    test.confirmedDate ??
    (week ? addDays(week, DAY_OFFSETS[test.plannedDay ?? "Sat"]) : null)
  );
}

/** Why nobody can have marks for a test or an exam yet, or null. */
export function marksIssue(date: string | null, today: string) {
  if (!date) return "This test has no date yet. Add your marks after it.";
  return today < date
    ? `It is on ${formatDateLabel(date)}. Add your marks after it.`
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
    const date = testDate(data, test, weeks) ?? "9999-12-31";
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
  /** Teachers with this many tests are left out. */
  most = TESTS_PER_TEACHER,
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
            (quiz || (counts.get(t.id) ?? 0) < most),
        )
        .map((teacher) => ({ entry, teacher }));
    });
}
