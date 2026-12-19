import {
  addDays,
  DAY_OFFSETS,
  SCHOOL_DAYS,
  dayNameForDate,
  isSchoolDay,
  daysBetween,
  formatDateOnly,
  parseDateOnly,
  weekStartFor,
} from "./dates";
import {
  buildRoutineBaseEntries,
  getTeachingWeekSummary,
  weekHasTeachingClass,
} from "./routine";
import type { SemesterData, ScheduleDayName } from "./types";

export type CalendarView = "day" | "week" | "month" | "semester";
export function moveMonth(date: string, offset: number) {
  const first = parseDateOnly(date.slice(0, 7) + "-01");
  first.setUTCMonth(first.getUTCMonth() + offset);
  return formatDateOnly(first);
}
export function weekLabel(data: SemesterData, start: string) {
  const summary = getTeachingWeekSummary(data, start);
  if (summary.weekIndex < 1) return "Before semester";
  if (summary.isTeachingWeek) return "Week " + summary.teachingWeekOrdinal;
  return inactiveWeekLabel(data, start);
}
function inactiveWeekLabel(data: SemesterData, start: string) {
  if (
    data.semester.vacations?.some(
      (v) => v.start <= addDays(start, 4) && v.end >= start,
    )
  )
    return "Vacation";
  return "No classes";
}
export function overviewWeeks(
  data: SemesterData,
  view: CalendarView,
  date: string,
) {
  if (view === "day" || view === "week") return [];
  const month = view === "month";
  const start = weekStartFor(
    month ? moveMonth(date, 0) : data.semester.firstTeachingDate,
  );
  const target = data.semester.targetTeachingWeeks;
  const limit = month
    ? Math.ceil(daysBetween(start, moveMonth(date, 1)) / 7)
    : data.weeklyMeetings.length
      ? 260
      : target;
  const weeks = [];
  let ordinal = 0;
  for (let i = 0; i < limit; i++) {
    const week = addDays(start, i * 7);
    const label = month
      ? weekLabel(data, week)
      : weekHasTeachingClass(week, data)
        ? "Week " + ++ordinal
        : inactiveWeekLabel(data, week);
    weeks.push({ week, label });
    if (!month && ordinal === target) break;
  }
  return weeks;
}

export type CalendarFilters = {
  weekends: boolean;
  kind: string;
  course: string;
  teacher: string;
};
export function calendarDate(date: string, offset: number, weekends: boolean) {
  let next = addDays(date, offset);
  while (!weekends && !isSchoolDay(dayNameForDate(next)))
    next = addDays(next, offset < 0 ? -1 : 1);
  return next;
}
export function matchesFilters(
  e: import("./types").RoutineGridEntry,
  filters: CalendarFilters,
) {
  return (
    (!filters.kind || e.kind === filters.kind) &&
    (!filters.course || e.courseId === filters.course) &&
    (!filters.teacher || e.teacherName.split(" / ").includes(filters.teacher))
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
        ? weekHasTeachingClass(week, data)
        : availableDays(data, week).length > 0
    )
      weeks.push(week);
  }
  return weeks;
}

function availableDays(data: SemesterData, week: string) {
  return SCHOOL_DAYS.map((day) => addDays(week, DAY_OFFSETS[day])).filter(
    (date) =>
      date >= data.semester.firstTeachingDate &&
      !data.semester.vacations?.some((v) => v.start <= date && date <= v.end),
  );
}

export function classTestSlot(
  data: SemesterData,
  week: string | undefined,
  courseId: string,
  day: ScheduleDayName | null,
  teacherId?: string,
) {
  if (!week) return null;
  const days = availableDays(data, week);
  const requested = day ? addDays(week, DAY_OFFSETS[day]) : null;
  if (requested && !days.includes(requested)) return null;
  const teacher = data.courses
    .find((c) => c.id === courseId)
    ?.teachers.find((t) => t.id === teacherId);
  const matches = buildRoutineBaseEntries(week, data)
    .filter(
      (e) =>
        e.courseId === courseId &&
        days.includes(e.date) &&
        (!requested || e.date === requested),
    )
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.firstPeriod - b.firstPeriod,
    );
  const meeting =
    (teacher &&
      matches.find((e) =>
        e.teacherName.split(" / ").includes(teacher.teacherName),
      )) ||
    matches[0];
  const date = requested ?? meeting?.date ?? days[0];
  return date ? { date, meeting } : null;
}
