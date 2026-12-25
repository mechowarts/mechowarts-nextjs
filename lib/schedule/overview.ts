import { semesterClasses } from "./attendance";
import { groupsOverlap } from "./groups";
import { calendarFinals, teachingWeekStarts } from "./calendar";
import { buildWeekEntries } from "./routine";
import {
  addDays,
  classTestTimeRange,
  weekStartFor,
  periodEndTime,
  periodStartTime,
} from "./dates";
import { namedTeachers, type ShownTeacher } from "./teachers";
import type { RoutineGridEntry, SemesterData } from "./types";

export type AgendaItem = {
  id: string;
  code: string;
  title: string;
  kind: string;
  /** 24-hour times. The end is empty when nobody set one. */
  time: string;
  end: string;
  room: string;
  teachers: ShownTeacher[];
};

type Assessment = AgendaItem & { date: string };

// Long enough to look past a weekend and a one-week vacation.
const LOOK_AHEAD_DAYS = 14;

const routineKinds = { class: "Class", lab: "Lab", test: "Class test" };

/** The class tests a student may see. */
export function visibleTests(data: SemesterData) {
  if (!data.semester.routinePublishedAt) return [];
  return data.classTests.filter(
    (test) => data.semester.testsPublishedAt || test.published,
  );
}

export function overview(
  data: SemesterData | null,
  roll: string,
  today: string,
) {
  const group = Number(roll.slice(-3)) <= 30 ? "first" : "second";
  const visible = data?.semester.routinePublishedAt
    ? { ...data, classTests: visibleTests(data) }
    : null;
  const classes = (visible ? semesterClasses(visible) : []).filter((e) =>
    groupsOverlap(group, e.labGroup),
  );

  const course = (id: string) => data?.courses.find((c) => c.id === id);
  const assessments: Assessment[] = (
    data ? calendarFinals(data, false) : []
  ).map((e) => ({
    id: e.id,
    date: e.examDate,
    time: e.startTime,
    end: e.endTime,
    code: course(e.courseId)?.code ?? "",
    title: course(e.courseId)?.title ?? "",
    kind: "Semester exam",
    room: e.room ?? "",
    teachers: course(e.courseId)?.teachers ?? [],
  }));
  const viva = visible?.semester.labFinals?.viva;
  if (viva)
    assessments.push({
      id: "viva",
      date: viva.date,
      time: viva[group],
      end: "",
      code: "All labs",
      title: "Viva",
      kind: "Viva",
      room: viva.room,
      teachers: [],
    });
  for (const t of visible?.classTests ?? [])
    if (t.state === "confirmed" && t.confirmedDate) {
      const range = classTestTimeRange(t);
      assessments.push({
        id: "test:" + t.id,
        date: t.confirmedDate,
        time: range?.startTime ?? periodStartTime(1),
        end: range?.endTime ?? "",
        code: course(t.courseId)?.code ?? "",
        title: course(t.courseId)?.title ?? "",
        kind: routineKinds.test,
        room: t.room ?? "",
        teachers:
          course(t.courseId)?.teachers.filter(
            (teacher) => teacher.id === t.teacherAssignmentId,
          ) ?? [],
      });
    }
  for (const e of classes)
    if (e.labFinal) assessments.push({ ...routineItem(e), date: e.date });

  const teaching = visible ? teachingWeekStarts(visible) : [];
  const weeks = new Map<string, RoutineGridEntry[]>();
  function week(start: string) {
    let entries = weeks.get(start);
    if (!entries) {
      entries = visible ? buildWeekEntries(start, visible, teaching) : [];
      weeks.set(start, entries);
    }
    return entries;
  }
  function agendaFor(date: string): AgendaItem[] {
    const routine = week(weekStartFor(date))
      .filter((e) => e.date === date && groupsOverlap(group, e.labGroup))
      .map(routineItem);
    const listed = new Set(routine.map((e) => e.id));
    return [
      ...routine,
      ...assessments.filter((e) => e.date === date && !listed.has(e.id)),
    ].sort((a, b) => a.time.localeCompare(b.time));
  }
  let next: { date: string; items: AgendaItem[] } | null = null;
  for (let i = 1; i <= LOOK_AHEAD_DAYS && !next; i++) {
    const date = addDays(today, i);
    const items = agendaFor(date);
    if (items.length) next = { date, items };
  }

  return { group, agenda: agendaFor(today), next, classes };

  function routineItem(e: RoutineGridEntry): AgendaItem {
    return {
      id: e.key,
      code: e.courseCode,
      title: e.courseTitle,
      kind: e.labFinal ? "Lab final" : routineKinds[e.kind],
      time: periodStartTime(e.firstPeriod),
      end: periodEndTime(e.firstPeriod, e.periodCount),
      room: e.room,
      teachers: namedTeachers(e.teacherName, course(e.courseId)?.teachers),
    };
  }
}
