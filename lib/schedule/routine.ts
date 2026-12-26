import { groupsOverlap, scheduledGroup } from "./groups";
import {
  addDays,
  classTestTimeRange,
  DAY_OFFSETS,
  SCHOOL_DAYS,
  dayNameForDate,
  daysBetween,
  formatShortDate,
  formatTime12,
  isSchoolDay,
  periodEndTime,
  periodRangesOverlap,
  periodStartTime,
  timeRangeToPeriods,
  weekStartFor,
} from "./dates";
import type {
  CalendarChangeView,
  RoutineGridEntry,
  ScheduleDayName,
  SemesterData,
  TeachingWeekSummary,
  WeeklyMeetingView,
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
  teaching = teachingWeekStarts(data),
): RoutineGridEntry[] {
  const ordinal = teaching.indexOf(weekStart) + 1;
  // Explicit calendar changes can still occur outside the repeating timetable.
  return collectEntries(
    weekStart,
    ordinal ? data : { ...data, weeklyMeetings: [] },
    ordinal,
  );
}

/** Weekly classes that were called off or moved away, unless something else is there now. */
export function cancelledEntries(
  weekStart: string,
  data: SemesterData,
  entries: RoutineGridEntry[],
  teaching = teachingWeekStarts(data),
): RoutineGridEntry[] {
  return collectEntries(
    weekStart,
    data,
    teaching.indexOf(weekStart) + 1,
    true,
  ).filter(
    (off) =>
      !entries.some(
        (entry) =>
          entry.date === off.date &&
          groupsOverlap(entry.labGroup, off.labGroup) &&
          periodRangesOverlap(
            entry.firstPeriod,
            entry.periodCount,
            off.firstPeriod,
            off.periodCount,
          ),
      ),
  );
}

/** When an entry starts and ends. */
export function entryTimes(
  entry: Pick<
    RoutineGridEntry,
    "firstPeriod" | "periodCount" | "startTime" | "endTime"
  >,
) {
  return {
    start: entry.startTime ?? periodStartTime(entry.firstPeriod),
    end: entry.endTime ?? periodEndTime(entry.firstPeriod, entry.periodCount),
  };
}

/** "Mon 8:00 AM", with its date when that is not in the week shown. */
function moment(date: string, weekStart: string, firstPeriod?: number | null) {
  const day = dayNameForDate(date);
  const time = firstPeriod ? formatTime12(periodStartTime(firstPeriod)) : "";
  return weekStartFor(date) === weekStart
    ? `${day} ${time}`.trim()
    : `${day} ${formatShortDate(date)}` + (time && ", " + time);
}

/** The day of a class that was added in the calendar. */
const changeDate = (change: CalendarChangeView) =>
  change.targetDate ??
  (change.weekStartDate && change.day
    ? addDays(change.weekStartDate, DAY_OFFSETS[change.day])
    : null);

/** Whether a change leaves a class as it is every week, so nothing has changed. */
export function sameAsWeekly(
  weekly: RoutineGridEntry,
  change: CalendarChangeView,
) {
  return (
    weekly.date === changeDate(change) &&
    weekly.courseId === change.courseId &&
    weekly.firstPeriod === change.firstPeriod &&
    weekly.periodCount === change.periodCount &&
    weekly.room === change.room &&
    (weekly.labGroup ?? null) === (change.labGroup ?? null) &&
    weekly.teacherAssignmentId === change.teacherAssignmentId &&
    (weekly.secondTeacherAssignmentId ?? null) ===
      (change.secondTeacherAssignmentId ?? null)
  );
}

/** What a class that was changed for one day has that the weekly one has not. */
function difference(
  change: CalendarChangeView,
  weekly: WeeklyMeetingView | undefined,
  weekStart: string,
) {
  if (!weekly || !change.originalDate) return "Extra class";
  const { originalDate } = change;
  const moved =
    originalDate !== changeDate(change) ||
    weekly.firstPeriod !== change.firstPeriod;
  const parts = [
    moved &&
      "moved from " +
        moment(
          originalDate,
          weekStart,
          // The timetable may have changed since, and its old time with it.
          dayNameForDate(originalDate) === weekly.day
            ? weekly.firstPeriod
            : null,
        ),
    weekly.room !== change.room && "new room",
    change.teacherAssignmentId !== weekly.teacherAssignmentId &&
      change.teacherAssignmentId !== weekly.secondTeacherAssignmentId &&
      "another teacher",
  ].filter((part) => part !== false);
  const text = parts.join(", ") || "changed for this day";
  return text[0].toUpperCase() + text.slice(1);
}

// Counting teaching weeks must not itself depend on teacher rotations.
function collectEntries(
  weekStart: string,
  data: SemesterData,
  ordinal: number,
  /** Only the weekly classes that are off or moved away, instead of the others. */
  calledOff = false,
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
    const removed = changes.find(
      (c) =>
        c.action === "remove" &&
        c.weeklyMeetingId === meeting.id &&
        (c.weekStartDate === weekStart ||
          (c.targetDate && weekStartFor(c.targetDate) === weekStart)),
    );
    const moved = changes.find(
      (c) =>
        c.replacesMeetingId === meeting.id &&
        c.originalDate &&
        weekStartFor(c.originalDate) === weekStart,
    );
    if (!!(moved ?? removed) !== calledOff) continue;
    const to = moved && changeDate(moved);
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
        ...(calledOff && { cancelled: (moved ?? removed)?.id }),
        ...(to && { movedTo: moment(to, weekStart, moved.firstPeriod) }),
        weeklyMeetingId: meeting.id,
        labGroup: scheduledGroup(
          lookups.courseById.get(meeting.courseId),
          meeting.labGroup,
          ordinal,
        ),
      });
    }
  }

  if (calledOff) return entries;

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
      entry.changed = difference(
        change,
        data.weeklyMeetings.find((m) => m.id === change.replacesMeetingId),
        weekStart,
      );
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
    const times = classTestTimeRange(test);
    const course = courseById.get(test.courseId);
    if (!times || !course) continue;
    // A test in the break or after P9 has no period and replaces no class.
    const range = testPeriodRange(test) ?? { firstPeriod: 0, periodCount: 0 };

    entries = entries.filter((entry) => {
      if (entry.date !== test.confirmedDate || !range.periodCount) return true;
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
      ...range,
      ...(times.usesCustom && {
        startTime: times.startTime,
        endTime: times.endTime,
      }),
      topics: test.topics,
      slideCount: test.slideCount ?? null,
    });
  }

  return entries;
}

export function buildWeekEntries(
  weekStart: string,
  data: SemesterData,
  teaching = teachingWeekStarts(data),
) {
  const base = buildRoutineBaseEntries(weekStart, data, teaching);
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

export function teachingWeekStarts(data: SemesterData) {
  const start = weekStartFor(data.semester.firstTeachingDate);
  const weeks: string[] = [];
  for (
    let i = 0;
    i < 260 && weeks.length < data.semester.targetTeachingWeeks;
    i++
  ) {
    const week = addDays(start, i * 7);
    if (
      data.weeklyMeetings.length
        ? collectEntries(week, data, 0).length > 0
        : availableDays(data, week).length > 0
    )
      weeks.push(week);
  }
  return weeks;
}

export function availableDays(data: SemesterData, week: string) {
  return SCHOOL_DAYS.map((day) => addDays(week, DAY_OFFSETS[day])).filter(
    (date) =>
      date >= data.semester.firstTeachingDate &&
      !data.semester.vacations?.some((v) => v.start <= date && date <= v.end),
  );
}

export function weekHasTeachingClass(weekStart: string, data: SemesterData) {
  return teachingWeekStarts(data).includes(weekStart);
}

export function getTeachingWeekSummary(
  data: SemesterData,
  selectedWeekStart: string,
): TeachingWeekSummary {
  const first = weekStartFor(data.semester.firstTeachingDate);
  const target = data.semester.targetTeachingWeeks;
  const weeks = teachingWeekStarts(data);
  const ordinal = weeks.indexOf(selectedWeekStart) + 1;
  const end = addDays(first, target * 7);
  return {
    weekIndex: Math.floor(daysBetween(first, selectedWeekStart) / 7) + 1,
    isTeachingWeek: ordinal > 0,
    teachingWeekOrdinal: ordinal,
    teachingWeeksCounted: weeks.filter((week) => week < end).length,
    targetTeachingWeeks: target,
  };
}
