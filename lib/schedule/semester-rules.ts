import {
  addDays,
  dayNameForDate,
  formatDateLabel,
  isDateString,
  isSchoolDay,
  normalizeTime,
  weekStartFor,
} from "./dates";
import { teachingWeekStarts } from "./routine";
import { timetableIssue } from "./timetable";
import { levels } from "./topics";
import type { SemesterData, SemesterOption } from "./types";

type Current = Pick<SemesterOption, "level" | "academicSession">;

/** What a new semester starts with: the level after the current one. */
export function nextSemester(seriesCode: string, current?: Current | null) {
  const year =
    Number(current?.academicSession.slice(0, 4)) || Number("20" + seriesCode);
  // Both semesters of a year belong to one session.
  const start = year + (current?.level.endsWith("-2") ? 1 : 0);
  return {
    level: current
      ? (levels[levels.indexOf(current.level) + 1] ?? current.level)
      : levels[0],
    session: `${start}-${start + 1}`,
  };
}

export function sessionIssue(session: string) {
  const years = /^(20\d\d)-(20\d\d)$/.exec(session);
  return years && Number(years[2]) === Number(years[1]) + 1
    ? null
    : "Write the session as two years that follow each other, like 2024-2025.";
}

/** The first and the last day a semester may start on. */
export function firstDayRange(today: string, current?: string | null) {
  const yearAgo = addDays(today, -366);
  return {
    min: current && current > yearAgo ? current : yearAgo,
    max: addDays(today, 366),
  };
}

export function firstDayIssue(
  date: unknown,
  today: string,
  /** The first day of the semester that is current now. */
  current?: string | null,
) {
  if (typeof date !== "string" || !isDateString(date))
    return "Choose the first day of classes.";
  const { max } = firstDayRange(today, current);
  if (current && date < current)
    return `The current semester started on ${formatDateLabel(current)}. The next one can’t start before it.`;
  if (date > max || date < firstDayRange(today).min)
    return "The first day can’t be more than a year away. Check the year.";
  if (!isSchoolDay(dayNameForDate(date)))
    return "There are no classes on Thursday and Friday. Choose another first day.";
  return null;
}

/** The curriculum has at most 3 in one course. */
export const MOST_CREDITS = 6;

/** Exams come after the classes, and they may take a while. */
const EXAM_WEEKS = 8;

/** The days on which a semester can have classes, tests and exams. */
export function semesterDays(data: SemesterData) {
  const { firstTeachingDate } = data.semester;
  const lastWeek =
    teachingWeekStarts(data).at(-1) ?? weekStartFor(firstTeachingDate);
  return {
    min: firstTeachingDate,
    max: addDays(lastWeek, 6 + EXAM_WEEKS * 7),
  };
}

export function semesterDayIssue(data: SemesterData, date: string) {
  const { min, max } = semesterDays(data);
  if (date < min)
    return `This semester starts on ${formatDateLabel(min)}. Choose that day or a later one.`;
  if (date > max)
    return `That is more than ${EXAM_WEEKS} weeks after the last week of classes. Choose a day up to ${formatDateLabel(max)}.`;
  return null;
}

export const EXAM_HOURS = { min: "07:00", max: "21:00" };

/** Nobody sits a test at night, so this is a slip of the hand. */
export function examTimeIssue(start: string, end: string) {
  const [from, to] = [normalizeTime(start), normalizeTime(end)];
  return from && to && (from < EXAM_HOURS.min || to > EXAM_HOURS.max)
    ? "Choose a time between 7 AM and 9 PM."
    : null;
}

/** How far a semester is, such as "It is in week 5 of 13." */
export function semesterProgress(data: SemesterData, today: string) {
  const { firstTeachingDate, targetTeachingWeeks: weeks } = data.semester;
  if (today < firstTeachingDate)
    return `It starts on ${formatDateLabel(firstTeachingDate)}.`;
  const starts = teachingWeekStarts(data);
  const last = starts.at(-1);
  if (last && today > addDays(last, 6)) return `Its ${weeks} weeks are over.`;
  const week = starts.filter((start) => start <= today).length;
  return `It is in week ${Math.max(1, week)} of ${weeks}.`;
}

type Step = {
  key: "courses" | "teachers" | "timetable" | "publish";
  name: string;
  done: boolean;
  /** What is missing, unless an earlier step has to come first. */
  gap?: string;
};

/** What a new semester needs, in order. */
export function semesterSteps(data: SemesterData): Step[] {
  const { courses, weeklyMeetings: classes, semester } = data;
  const waiting = courses.filter((c) => !c.teachers.length).length;
  const published = !!semester.routinePublishedAt;
  return [
    {
      key: "courses",
      name: "Add the courses",
      done: !!courses.length,
      gap: courses.length ? undefined : "It has no courses.",
    },
    {
      key: "teachers",
      name: "Give every course a teacher",
      done: !!courses.length && !waiting,
      gap: !waiting
        ? undefined
        : waiting === courses.length
          ? "None of its courses has a teacher."
          : waiting === 1
            ? "1 course has no teacher."
            : `${waiting} courses have no teacher.`,
    },
    {
      key: "timetable",
      name: "Fill the timetable",
      done: !timetableIssue(data),
      gap: !classes.length
        ? "It has no timetable."
        : timetableIssue(data)
          ? "Its timetable is not complete."
          : undefined,
    },
    {
      key: "publish",
      name: "Publish the timetable",
      done: published,
      gap:
        classes.length && !published
          ? "Its timetable is not published."
          : undefined,
    },
  ];
}

/** What a semester still needs before students can use it, in sentences. */
export const semesterGaps = (data: SemesterData) =>
  semesterSteps(data).flatMap(({ gap }) => gap ?? []);
