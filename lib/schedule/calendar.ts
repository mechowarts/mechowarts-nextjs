import {
  addDays,
  DAY_OFFSETS,
  dayNameForDate,
  isSchoolDay,
  daysBetween,
  formatDateOnly,
  parseDateOnly,
  weekStartFor,
} from "./dates";
import {
  buildRoutineBaseEntries,
  availableDays,
  teachingWeekStarts,
} from "./routine";
import type { SemesterData, ScheduleDayName } from "./types";

export { teachingWeekStarts };

export type CalendarView = "day" | "week" | "month" | "semester";
export function moveMonth(date: string, offset: number) {
  const first = parseDateOnly(date.slice(0, 7) + "-01");
  first.setUTCMonth(first.getUTCMonth() + offset);
  return formatDateOnly(first);
}
export function weekLabel(
  data: SemesterData,
  start: string,
  teaching = teachingWeekStarts(data),
) {
  if (start < weekStartFor(data.semester.firstTeachingDate))
    return "Before semester";
  const index = teaching.indexOf(start);
  if (index >= 0) return "Week " + (index + 1);
  const last = teaching.at(-1);
  if (
    last &&
    start > last &&
    data.finalExams.some((exam) => weekStartFor(exam.examDate) === start)
  )
    return "Week " + (teaching.length + daysBetween(last, start) / 7);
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
  const teaching = teachingWeekStarts(data);
  const limit = month
    ? Math.ceil(daysBetween(start, moveMonth(date, 1)) / 7)
    : daysBetween(start, teaching.at(-1) ?? start) / 7 + 1;
  const starts = new Set(
    Array.from({ length: limit }, (_, i) => addDays(start, i * 7)),
  );
  if (!month) {
    for (const exam of data.finalExams) starts.add(weekStartFor(exam.examDate));
  }
  return [...starts]
    .sort()
    .map((week) => ({ week, label: weekLabel(data, week, teaching) }));
}

export function calendarFinals(data: SemesterData, canEdit: boolean) {
  return data.finalExams.filter(
    (exam) =>
      (canEdit || data.semester.finalsPublishedAt || exam.published) &&
      data.courses.some(
        (course) => course.id === exam.courseId && course.type === "theory",
      ),
  );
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
