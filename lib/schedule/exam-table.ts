import { teachingWeekStarts } from "./calendar";
import {
  addDays,
  classTestTimeRange,
  dayNameForDate,
  formatTime12,
  formatTimeRange,
  formatWeekRange,
  isSchoolDay,
  periodLabel,
  weekStartFor,
} from "./dates";
import type {
  ClassTestView,
  FinalExamView,
  ScheduleDayName,
  SemesterData,
} from "./types";

export type ExamTableDay = ScheduleDayName | "Thu" | "Fri";

export const EXAM_TABLE_DAYS: {
  day: ExamTableDay;
  label: string;
  offset: number;
}[] = [
  { day: "Sat", label: "Saturday", offset: 0 },
  { day: "Sun", label: "Sunday", offset: 1 },
  { day: "Mon", label: "Monday", offset: 2 },
  { day: "Tue", label: "Tuesday", offset: 3 },
  { day: "Wed", label: "Wednesday", offset: 4 },
  { day: "Thu", label: "Thursday", offset: 5 },
  { day: "Fri", label: "Friday", offset: 6 },
];

export interface ExamWeekColumn {
  week: string;
  number: number | null;
  label: string;
  range: string;
}

export interface ExamCellPlacement {
  week: string;
  day: ExamTableDay;
}

function teachingColumns(data: SemesterData): ExamWeekColumn[] {
  return teachingWeekStarts(data).map((week, index) => ({
    week,
    number: index + 1,
    label: "Week " + (index + 1),
    range: formatWeekRange(week),
  }));
}

export function classTestWeeks(data: SemesterData): ExamWeekColumn[] {
  const columns = teachingColumns(data);
  const known = new Set(columns.map((column) => column.week));
  const extras = new Set<string>();
  for (const test of data.classTests) {
    if (!test.confirmedDate) continue;
    const week = weekStartFor(test.confirmedDate);
    if (!known.has(week)) extras.add(week);
  }
  for (const week of [...extras].sort()) {
    known.add(week);
    columns.push({
      week,
      number: null,
      label: "Outside teaching",
      range: formatWeekRange(week),
    });
  }
  return columns.sort((left, right) => left.week.localeCompare(right.week));
}

export function finalExamWeeks(
  data: SemesterData,
  throughWeek?: string,
): ExamWeekColumn[] {
  const teaching = teachingColumns(data);
  const teachingByWeek = new Map(
    teaching.map((column) => [column.week, column]),
  );
  const fallback = weekStartFor(data.semester.firstTeachingDate);
  const teachingLast = teaching.at(-1)?.week ?? null;
  let first = teaching[0]?.week ?? fallback;
  let last = addDays(teachingLast ?? fallback, 28);
  if (throughWeek && throughWeek > last) last = throughWeek;
  for (const exam of data.finalExams) {
    const week = weekStartFor(exam.examDate);
    if (week < first) first = week;
    if (week > last) last = week;
  }
  const columns: ExamWeekColumn[] = [];
  let examWeek = 0;
  for (let week = first; week <= last; week = addDays(week, 7)) {
    const known = teachingByWeek.get(week);
    if (known) {
      columns.push(known);
      continue;
    }
    if (teachingLast && week > teachingLast) {
      examWeek += 1;
      columns.push({
        week,
        number: null,
        label: "Week " + (teaching.length + examWeek),
        range: formatWeekRange(week),
      });
      continue;
    }
    columns.push({
      week,
      number: null,
      label: "No classes",
      range: formatWeekRange(week),
    });
  }
  return columns;
}

export function cellDate(week: string, day: ExamTableDay) {
  const offset = EXAM_TABLE_DAYS.find((item) => item.day === day)?.offset ?? 0;
  return addDays(week, offset);
}

export function classTestPlacement(
  test: ClassTestView,
  columns: ExamWeekColumn[],
): ExamCellPlacement | null {
  if (test.confirmedDate) {
    const week = weekStartFor(test.confirmedDate);
    if (columns.some((column) => column.week === week)) {
      return { week, day: dayNameForDate(test.confirmedDate) };
    }
  }
  if (test.plannedWeek && test.plannedDay && isSchoolDay(test.plannedDay)) {
    const column = columns.find((item) => item.number === test.plannedWeek);
    if (column) return { week: column.week, day: test.plannedDay };
  }
  return null;
}

export function finalExamPlacement(exam: FinalExamView): ExamCellPlacement {
  return {
    week: weekStartFor(exam.examDate),
    day: dayNameForDate(exam.examDate),
  };
}

export function classTestTimeLabel(test: ClassTestView) {
  const range = classTestTimeRange(test);
  return range
    ? formatTimeRange(range.startTime, range.endTime)
    : "Time not set";
}

export function classTestShortTime(test: ClassTestView) {
  const range = classTestTimeRange(test);
  if (!range) return "Time not set";
  if (range.usesCustom) return formatTime12(range.startTime);
  if (test.periodStart !== null && test.periodCount !== null) {
    return periodLabel(test.periodStart, test.periodCount);
  }
  return "Time not set";
}

export function finalShortTime(exam: FinalExamView) {
  return formatTime12(exam.startTime) + " – " + formatTime12(exam.endTime);
}
