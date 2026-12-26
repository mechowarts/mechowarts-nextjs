import { groupsOverlap, labLabels, scheduledGroup } from "./groups";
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
  ClassTestView,
  LabFinal,
  LabGroup,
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
  const teacherName = (id: string) => teacherById.get(id) ?? "Teacher not set";
  return { courseById, teacherName };
}
type Lookups = ReturnType<typeof buildLookups>;

function routineClassEntry(
  { courseById, teacherName }: Lookups,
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
    teacherNames: [teacherName(teacherAssignmentId)],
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
    const second = meeting.secondTeacherAssignmentId;
    return [
      {
        ...entry,
        weeklyMeetingId: meeting.id,
        secondTeacherAssignmentId: second,
        labGroup: meeting.labGroup,
        teacherNames: second
          ? [...entry.teacherNames, lookups.teacherName(second)]
          : entry.teacherNames,
      },
    ];
  });
}

/** A weekly class in one week, as the timetable has it. */
function weeklyEntry(
  meeting: WeeklyMeetingView,
  weekStart: string,
  ordinal: number,
  lookups: Lookups,
): RoutineGridEntry | null {
  const date = addDays(weekStart, DAY_OFFSETS[meeting.day]);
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
  if (!entry) return null;
  if (second && !meeting.switchWeek) {
    entry.secondTeacherAssignmentId = second;
    entry.teacherNames.push(lookups.teacherName(second));
  }
  return {
    ...entry,
    weeklyMeetingId: meeting.id,
    labGroup: scheduledGroup(
      lookups.courseById.get(meeting.courseId),
      meeting.labGroup,
      ordinal,
    ),
  };
}

/** Where a class belongs in one week, whatever was changed about it. */
export function usualClass(
  data: SemesterData,
  meetingId: string,
  weekStart: string,
) {
  const meeting = data.weeklyMeetings.find(({ id }) => id === meetingId);
  if (!meeting) return null;
  const ordinal = teachingWeekStarts(data).indexOf(weekStart) + 1;
  return weeklyEntry(meeting, weekStart, ordinal, buildLookups(data));
}

export function buildRoutineBaseEntries(
  weekStart: string,
  data: SemesterData,
  teaching = teachingWeekStarts(data),
): RoutineGridEntry[] {
  return collectEntries(weekStart, data, teaching);
}

const samePlace = (a: RoutineGridEntry, b: RoutineGridEntry) =>
  a.date === b.date &&
  groupsOverlap(a.labGroup, b.labGroup) &&
  periodRangesOverlap(
    a.firstPeriod,
    a.periodCount,
    b.firstPeriod,
    b.periodCount,
  );

/**
 * Weekly classes that were called off or moved away, unless something else is
 * there now, and cancelled class tests.
 */
export function cancelledEntries(
  weekStart: string,
  data: SemesterData,
  entries: RoutineGridEntry[],
  teaching = teachingWeekStarts(data),
): RoutineGridEntry[] {
  const off = collectEntries(weekStart, data, teaching, true).filter(
    (entry) => !entries.some((other) => samePlace(entry, other)),
  );
  for (const test of data.classTests) {
    if (test.state !== "cancelled") continue;
    const entry = testEntry(test, weekStart, buildLookups(data));
    if (!entry) continue;
    // The class is back in its place, so the test goes above the periods.
    const taken = [...entries, ...off].some((other) => samePlace(entry, other));
    const { start, end } = entryTimes(entry);
    off.push({
      ...entry,
      cancelled: test.id,
      reason: test.cancellationNotice,
      ...(taken && {
        firstPeriod: 0,
        periodCount: 0,
        startTime: start,
        endTime: end,
      }),
    });
  }
  return off;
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
function moment(date: string, weekStart: string, firstPeriod: number | null) {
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

const isHalf = (group: LabGroup | null | undefined) =>
  group === "first" || group === "second";

/** What a class that was changed for one day has that the usual one has not. */
function difference(
  change: CalendarChangeView,
  usual: RoutineGridEntry | null,
  weekStart: string,
) {
  if (!usual) return "Extra class";
  const moved =
    usual.date !== changeDate(change) ||
    usual.firstPeriod !== change.firstPeriod;
  const place = moment(usual.date, weekStart, usual.firstPeriod);
  // Another course has its own room and teacher, so they are not news.
  if (usual.courseId !== change.courseId)
    return `Instead of ${usual.courseCode}` + (moved ? ", " + place : "");
  const { labGroup: group } = change;
  const parts = [
    moved && "moved from " + place,
    usual.room !== change.room && "new room",
    change.teacherAssignmentId !== usual.teacherAssignmentId &&
      change.teacherAssignmentId !== usual.secondTeacherAssignmentId &&
      "another teacher",
    (group ?? null) !== (usual.labGroup ?? null) &&
      group !== "pending" &&
      `for ${group ? "the " + labLabels[group] : "everyone"} this time`,
  ].filter((part) => part !== false);
  const text = parts.join(", ") || "changed for this day";
  return text[0].toUpperCase() + text.slice(1);
}

function collectEntries(
  weekStart: string,
  data: SemesterData,
  /** All teaching weeks. Without them, for counting the weeks themselves. */
  teaching?: string[],
  /** Only the weekly classes that are off or moved away, instead of the others. */
  calledOff = false,
) {
  const lookups = buildLookups(data);
  const entries: RoutineGridEntry[] = [];
  const changes = data.calendarChanges;
  const ordinalOf = (week: string) => (teaching?.indexOf(week) ?? -1) + 1;
  const ordinal = ordinalOf(weekStart);
  // Outside the teaching weeks there are only the classes of one day.
  const repeats = !teaching || ordinal > 0 || calledOff;

  for (const meeting of repeats ? data.weeklyMeetings : []) {
    const entry = weeklyEntry(meeting, weekStart, ordinal, lookups);
    if (
      !entry ||
      entry.date < data.semester.firstTeachingDate ||
      data.semester.vacations?.some(
        (v) => v.start <= entry.date && entry.date <= v.end,
      )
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
    if (!calledOff) {
      entries.push(entry);
      continue;
    }
    // It has moved only for whoever still has it. For the others, the other
    // half or everybody when another course takes its place, it is off.
    const to = moved?.courseId === meeting.courseId && changeDate(moved);
    const split = !entry.labGroup && isHalf(moved?.labGroup);
    for (const group of split
      ? (["first", "second"] as const)
      : [entry.labGroup])
      entries.push({
        ...entry,
        key: split ? entry.key + "/" + group : entry.key,
        labGroup: group,
        cancelled: (moved ?? removed)?.id,
        ...(to &&
          groupsOverlap(group, moved.labGroup) && {
            movedTo: moment(to, weekStart, moved.firstPeriod),
          }),
      });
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
      const from = change.originalDate && weekStartFor(change.originalDate);
      const meeting = data.weeklyMeetings.find(
        ({ id }) => id === change.replacesMeetingId,
      );
      const usual =
        from && meeting
          ? weeklyEntry(meeting, from, ordinalOf(from), lookups)
          : null;
      entry.changed = difference(change, usual, weekStart);
      if (change.secondTeacherAssignmentId) {
        entry.secondTeacherAssignmentId = change.secondTeacherAssignmentId;
        entry.teacherNames.push(
          lookups.teacherName(change.secondTeacherAssignmentId),
        );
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

function testPeriodRange(test: ClassTestView) {
  if (test.periodStart !== null && test.periodCount !== null) {
    return { firstPeriod: test.periodStart, periodCount: test.periodCount };
  }
  const range = classTestTimeRange(test);
  if (!range) return null;
  return timeRangeToPeriods(range.startTime, range.endTime);
}

/** A class test in the week shown, once it has a day and a time. */
function testEntry(
  test: ClassTestView,
  weekStart: string,
  { courseById, teacherName }: Lookups,
): RoutineGridEntry | null {
  const date = test.confirmedDate;
  if (!date || weekStartFor(date) !== weekStart) return null;
  const day = dayNameForDate(date);
  const times = classTestTimeRange(test);
  const course = courseById.get(test.courseId);
  if (!isSchoolDay(day) || !times || !course) return null;
  return {
    key: `test:${test.id}`,
    kind: "test",
    source: "test",
    courseId: test.courseId,
    courseCode: course.code,
    courseTitle: course.title,
    teacherNames: [teacherName(test.teacherAssignmentId)],
    room: test.room ?? "",
    day,
    date,
    // A test in the break or after P9 has no period and replaces no class.
    ...(testPeriodRange(test) ?? { firstPeriod: 0, periodCount: 0 }),
    ...(times.usesCustom && {
      startTime: times.startTime,
      endTime: times.endTime,
    }),
    topics: test.topics,
    slideCount: test.slideCount ?? null,
  };
}

export function applyTestReplacements(
  baseEntries: RoutineGridEntry[],
  weekStart: string,
  data: SemesterData,
): RoutineGridEntry[] {
  const lookups = buildLookups(data);
  let entries = [...baseEntries];
  for (const test of data.classTests) {
    if (test.state !== "confirmed") continue;
    const entry = testEntry(test, weekStart, lookups);
    if (!entry) continue;
    entries = entries.filter((other) => !samePlace(entry, other));
    entries.push(entry);
  }
  return entries;
}

/** What a lab final is saved with. It stays the same when the class moves. */
export const finalSlot = (entry: RoutineGridEntry) =>
  (entry.attendanceId ?? entry.key).split("/")[0];

/** "weekly:<class>:<date>" without the day, which the timetable can change. */
function slotWeek(slot: string) {
  const [, id, date] = slot.split(":");
  return date ? id + ":" + weekStartFor(date) : slot;
}

/** Whether a lab final takes place in this class. */
export const holdsFinal = (entry: RoutineGridEntry, final: LabFinal) =>
  entry.courseId === final.courseId &&
  (!entry.labGroup || entry.labGroup === final.group) &&
  // Finals of moved classes were saved with the key of the change before.
  (entry.key === final.slot ||
    slotWeek(finalSlot(entry)) === slotWeek(final.slot));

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
    entry.kind === "lab" && finals.some((final) => holdsFinal(entry, final))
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
        ? collectEntries(week, data).length > 0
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
