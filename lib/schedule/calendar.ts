import {
  addDays,
  dayNameForDate,
  isSchoolDay,
  daysBetween,
  formatDateOnly,
  parseDateOnly,
  weekStartFor,
} from "./dates";
import { getTeachingWeekSummary, weekHasTeachingClass } from "./routine";
import type { SemesterData } from "./types";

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
