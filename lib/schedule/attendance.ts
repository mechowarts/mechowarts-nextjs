import { periodEndTime, utcMilliseconds } from "./dates";
import { teachingWeekStarts, buildWeekEntries } from "./routine";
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

export function occurrenceId(entry: RoutineGridEntry) {
  return entry.attendanceId ?? entry.key + "/" + entry.date;
}

export function finishedBy(
  entry: Pick<RoutineGridEntry, "date" | "firstPeriod" | "periodCount">,
  now = new Date(),
) {
  return (
    utcMilliseconds(
      entry.date,
      periodEndTime(entry.firstPeriod, entry.periodCount),
    ) <= now.getTime()
  );
}
export type Session = {
  id: string;
  date: string;
  present?: boolean;
  finished?: boolean;
};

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
