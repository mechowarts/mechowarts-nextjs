import { alternatingLab, scheduledGroup } from "./groups";
import {
  addDays,
  classTestTimeRange,
  DAY_OFFSETS,
  dayNameForDate,
  daysBetween,
  isSchoolDay,
  periodRangesOverlap,
  timeRangeToPeriods,
  weekStartFor,
} from "./dates";
import type {
  RoutineGridEntry,
  ScheduleDayName,
  SemesterData,
  TeachingWeekSummary,
} from "./types";

function buildLookups(data: SemesterData) {
  const courseById = new Map(data.courses.map((c) => [c.id, c]));
  const teacherById = new Map<string, string>();
  for (const course of data.courses) {
    for (const teacher of course.teachers) {
      teacherById.set(teacher.id, teacher.teacherName);
    }
  }
  return { courseById, teacherById };
}

function routineClassEntry(
  { courseById, teacherById }: ReturnType<typeof buildLookups>,
  courseId: string,
  teacherAssignmentId: string,
  day: ScheduleDayName,
  date: string,
  firstPeriod: number,
  periodCount: number,
  room: string,
  source: "weekly" | "calendar",
  key: string,
): RoutineGridEntry | null {
  const course = courseById.get(courseId);
  if (!course) return null;
  return {
    key,
    kind: course.type === "lab" ? "lab" : "class",
    source,
    courseId,
    courseCode: course.code,
    courseTitle: course.title,
    teacherAssignmentId,
    teacherName: teacherById.get(teacherAssignmentId) ?? "Teacher not set",
    room,
    day,
    date,
    firstPeriod,
    periodCount,
  };
}

export function weeklyTemplateEntries(data: SemesterData) {
  const lookups = buildLookups(data);
  const start = data.semester.firstTeachingDate;
  const week = weekStartFor(start);
  return data.weeklyMeetings.flatMap((meeting) => {
    const date = addDays(week, DAY_OFFSETS[meeting.day]);
    const entry = routineClassEntry(
      lookups,
      meeting.courseId,
      meeting.teacherAssignmentId,
      meeting.day,
      date < start ? addDays(date, 7) : date,
      meeting.firstPeriod,
      meeting.periodCount,
      meeting.room,
      "weekly",
      "weekly:" + meeting.id,
    );
    if (!entry) return [];
    const second =
      meeting.secondTeacherAssignmentId &&
      lookups.teacherById.get(meeting.secondTeacherAssignmentId);
    return [
      {
        ...entry,
        weeklyMeetingId: meeting.id,
        secondTeacherAssignmentId: meeting.secondTeacherAssignmentId,
        labGroup: meeting.labGroup,
        teacherName: second
          ? [entry.teacherName, second].join(" / ")
          : entry.teacherName,
      },
    ];
  });
}

export function buildRoutineBaseEntries(
  weekStart: string,
  data: SemesterData,
): RoutineGridEntry[] {
  const hasSwitch =
    data.weeklyMeetings.some((m) => m.switchWeek) ||
    data.courses.some((c) => alternatingLab(c) || c.labSwitchAfterWeek);
  const ordinal = hasSwitch
    ? getTeachingWeekSummary(data, weekStart).teachingWeekOrdinal
    : 0;
  return collectEntries(weekStart, data, ordinal);
}

// Counting teaching weeks must not itself depend on teacher rotations.
function collectEntries(
  weekStart: string,
  data: SemesterData,
  ordinal: number,
) {
  const lookups = buildLookups(data);
  const entries: RoutineGridEntry[] = [];
  const changes = data.calendarChanges;

  for (const meeting of data.weeklyMeetings) {
    const date = addDays(weekStart, DAY_OFFSETS[meeting.day]);
    if (
      date < data.semester.firstTeachingDate ||
      data.semester.vacations?.some((v) => v.start <= date && date <= v.end)
    )
      continue;
    const removedForWeek = changes.some(
      (c) =>
        c.action === "remove" &&
        c.weeklyMeetingId === meeting.id &&
        c.weekStartDate === weekStart,
    );
    const removedForDate = changes.some(
      (c) =>
        c.action === "remove" &&
        c.weeklyMeetingId === meeting.id &&
        c.targetDate &&
        weekStartFor(c.targetDate) === weekStart,
    );
    const replaced = changes.some(
      (c) =>
        c.replacesMeetingId === meeting.id &&
        c.originalDate &&
        weekStartFor(c.originalDate) === weekStart,
    );
    if (removedForWeek || removedForDate || replaced) continue;
    const second = meeting.secondTeacherAssignmentId;
    const switched =
      second && meeting.switchWeek && ordinal >= meeting.switchWeek;
    const entry = routineClassEntry(
      lookups,
      meeting.courseId,
      switched ? second : meeting.teacherAssignmentId,
      meeting.day,
      date,
      meeting.firstPeriod,
      meeting.periodCount,
      meeting.room,
      "weekly",
      `weekly:${meeting.id}:${date}`,
    );
    if (entry) {
      if (second && !meeting.switchWeek) {
        entry.secondTeacherAssignmentId = second;
        entry.teacherName += " / " + lookups.teacherById.get(second);
      }
      entries.push({
        ...entry,
        weeklyMeetingId: meeting.id,
        labGroup: scheduledGroup(
          lookups.courseById.get(meeting.courseId),
          meeting.labGroup,
          ordinal,
        ),
      });
    }
  }

  const weekEnd = addDays(weekStart, 6);
  for (const change of changes) {
    if (change.action !== "add") continue;
    if (
      !change.courseId ||
      !change.teacherAssignmentId ||
      change.firstPeriod === null ||
      change.periodCount === null ||
      !change.room
    ) {
      continue;
    }

    let date: string | null = null;
    let day: ScheduleDayName | null = null;

    if (change.weekStartDate) {
      if (change.weekStartDate !== weekStart || !change.day) continue;
      day = change.day;
      date = addDays(weekStart, DAY_OFFSETS[day]);
    } else if (change.targetDate) {
      if (change.targetDate < weekStart || change.targetDate > weekEnd)
        continue;
      const derivedDay = dayNameForDate(change.targetDate);
      if (!isSchoolDay(derivedDay)) continue;
      day = derivedDay;
      date = change.targetDate;
    }

    if (!date || !day) continue;
    const entry = routineClassEntry(
      lookups,
      change.courseId,
      change.teacherAssignmentId,
      day,
      date,
      change.firstPeriod,
      change.periodCount,
      change.room,
      "calendar",
      `change:${change.id}`,
    );
    if (entry) {
      if (change.secondTeacherAssignmentId) {
        entry.secondTeacherAssignmentId = change.secondTeacherAssignmentId;
        entry.teacherName +=
          " / " + lookups.teacherById.get(change.secondTeacherAssignmentId);
      }
      if (change.originalDate && change.replacesMeetingId) {
        entry.attendanceId = `weekly:${change.replacesMeetingId}:${change.originalDate}/${change.originalDate}`;
      } else if (change.originalDate) {
        entry.attendanceId = entry.key + "/" + change.originalDate;
      }
      entries.push({ ...entry, labGroup: change.labGroup });
    }
  }

  return entries;
}

function testPeriodRange(test: SemesterData["classTests"][number]) {
  if (test.periodStart !== null && test.periodCount !== null) {
    return { firstPeriod: test.periodStart, periodCount: test.periodCount };
  }
  const range = classTestTimeRange(test);
  if (!range) return null;
  return timeRangeToPeriods(range.startTime, range.endTime);
}

export function applyTestReplacements(
  baseEntries: RoutineGridEntry[],
  weekStart: string,
  data: SemesterData,
): RoutineGridEntry[] {
  const weekEnd = addDays(weekStart, 6);
  const { courseById, teacherById } = buildLookups(data);
  let entries = [...baseEntries];

  for (const test of data.classTests) {
    if (test.state !== "confirmed" || !test.confirmedDate) continue;
    if (test.confirmedDate < weekStart || test.confirmedDate > weekEnd)
      continue;
    const day = dayNameForDate(test.confirmedDate);
    if (!isSchoolDay(day)) continue;
    const range = testPeriodRange(test);
    if (!range) continue;
    const course = courseById.get(test.courseId);
    if (!course) continue;

    entries = entries.filter((entry) => {
      if (entry.date !== test.confirmedDate) return true;
      return !periodRangesOverlap(
        entry.firstPeriod,
        entry.periodCount,
        range.firstPeriod,
        range.periodCount,
      );
    });

    entries.push({
      key: `test:${test.id}`,
      kind: "test",
      source: "test",
      courseId: test.courseId,
      courseCode: course.code,
      courseTitle: course.title,
      teacherName:
        teacherById.get(test.teacherAssignmentId) ?? "Teacher not set",
      room: test.room ?? "",
      day,
      date: test.confirmedDate,
      firstPeriod: range.firstPeriod,
      periodCount: range.periodCount,
      topics: test.topics,
      slideCount: test.slideCount ?? null,
    });
  }

  return entries;
}

export function buildWeekEntries(weekStart: string, data: SemesterData) {
  const base = buildRoutineBaseEntries(weekStart, data);
  const entries = applyTestReplacements(base, weekStart, data);
  const finals = data.semester.labFinals?.finals;
  if (!finals?.length) return entries;
  return entries.map((entry) =>
    entry.kind === "lab" &&
    finals.some(
      (f) =>
        f.courseId === entry.courseId &&
        f.slot === entry.key &&
        (!entry.labGroup || entry.labGroup === f.group),
    )
      ? { ...entry, labFinal: true }
      : entry,
  );
}

export function weekHasTeachingClass(weekStart: string, data: SemesterData) {
  return collectEntries(weekStart, data, 0).some(
    (entry) => entry.kind === "class" || entry.kind === "lab",
  );
}

export function getTeachingWeekSummary(
  data: SemesterData,
  selectedWeekStart: string,
): TeachingWeekSummary {
  const firstWeekStart = weekStartFor(data.semester.firstTeachingDate);
  const weekIndex =
    Math.floor(daysBetween(firstWeekStart, selectedWeekStart) / 7) + 1;
  const target = data.semester.targetTeachingWeeks;

  const statusCache = new Map<number, boolean>();
  const isTeaching = (index: number) => {
    if (index < 1) return false;
    const cached = statusCache.get(index);
    if (cached !== undefined) return cached;
    const value = weekHasTeachingClass(
      addDays(firstWeekStart, (index - 1) * 7),
      data,
    );
    statusCache.set(index, value);
    return value;
  };

  let teachingWeeksCounted = 0;
  for (let i = 1; i <= target; i += 1) {
    if (isTeaching(i)) teachingWeeksCounted += 1;
  }

  const selectedIsTeaching = weekIndex >= 1 && isTeaching(weekIndex);
  let teachingWeekOrdinal = 0;
  if (selectedIsTeaching && weekIndex <= 260) {
    for (let i = 1; i <= weekIndex; i += 1) {
      if (isTeaching(i)) teachingWeekOrdinal += 1;
    }
  } else if (selectedIsTeaching) {
    for (let i = 1; i <= 260; i += 1) {
      if (isTeaching(i)) teachingWeekOrdinal += 1;
    }
  }

  return {
    weekIndex,
    isTeachingWeek: selectedIsTeaching,
    teachingWeekOrdinal,
    teachingWeeksCounted,
    targetTeachingWeeks: target,
  };
}
