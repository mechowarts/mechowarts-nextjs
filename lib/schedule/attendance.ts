import { utcMilliseconds } from "./dates";
import { groupOf, groupsOverlap } from "./groups";
import { teachingWeekStarts, buildWeekEntries, entryTimes } from "./routine";
import type { RoutineGridEntry, SemesterData } from "./types";

export function semesterClasses(data: SemesterData) {
  const visible = data.semester.testsPublishedAt
    ? data
    : {
        ...data,
        classTests: data.classTests.filter((test) => test.published),
      };
  const weeks = teachingWeekStarts(visible);
  return weeks
    .flatMap((week) => buildWeekEntries(week, visible, weeks))
    .filter((entry) => entry.kind !== "test");
}

/** Every class of the semester for the half a student is in. */
export function ownClasses(data: SemesterData, roll: string) {
  if (!data.semester.routinePublishedAt) return [];
  const group = groupOf(roll);
  return semesterClasses(data).filter((entry) =>
    groupsOverlap(group, entry.labGroup),
  );
}

export function occurrenceId(entry: RoutineGridEntry) {
  return entry.attendanceId ?? entry.key + "/" + entry.date;
}

type Span = Pick<RoutineGridEntry, "date" | "firstPeriod" | "periodCount">;

export function startedBy(entry: Span, now = new Date()) {
  return utcMilliseconds(entry.date, entryTimes(entry).start) <= now.getTime();
}

export function finishedBy(entry: Span, now = new Date()) {
  return utcMilliseconds(entry.date, entryTimes(entry).end) <= now.getTime();
}
export type Session = {
  id: string;
  date: string;
  present?: boolean;
  /** Attendance can be changed from the start of a class on. */
  started?: boolean;
  /** It counts from the end of a class on. */
  finished?: boolean;
};

/** The classes of one course, and which of them the student missed. */
export function courseSessions(
  data: SemesterData,
  courseId: string,
  /** Made by `ownClasses`. */
  classes: RoutineGridEntry[],
  now = new Date(),
): Session[] {
  const marks = new Map(
    data.attendance
      ?.filter((row) => row.courseId === courseId)
      .map((row) => [row.occurrence, row.present]),
  );
  return classes
    .filter((entry) => entry.courseId === courseId)
    .map((entry) => ({
      id: occurrenceId(entry),
      date: entry.date,
      started: startedBy(entry, now),
      finished: finishedBy(entry, now),
      present: marks.get(occurrenceId(entry)),
    }));
}

/** The labs of a sessional that a student was at, and how many there are. */
export function labsAttended(
  data: SemesterData,
  courseId: string,
  classes: RoutineGridEntry[],
  now = new Date(),
) {
  const labs = courseSessions(
    data,
    courseId,
    classes.filter((entry) => !entry.labFinal),
    now,
  );
  return {
    done: labs.filter((lab) => lab.finished && lab.present !== false).length,
    total: labs.length,
  };
}

export function attendanceStats(
  sessions: Session[],
  today: string,
  target: number,
) {
  const past = sessions.filter(
    (session) => session.date <= today && session.finished !== false,
  );
  // Default present: if not explicitly absent, count as attended
  const attended = past.filter((session) => session.present !== false).length;
  // All past sessions are recorded since default is present
  const recorded = past.length;
  const future = sessions.length - past.length;
  const unmarked = 0; // no unmarked when default is present
  const needed = Math.max(
    0,
    Math.ceil((sessions.length * target) / 100) - attended,
  );
  return {
    attended,
    recorded,
    future,
    unmarked,
    needed,
    rate: recorded ? attended / recorded : null,
    canMiss: Math.max(0, future - needed),
  };
}
