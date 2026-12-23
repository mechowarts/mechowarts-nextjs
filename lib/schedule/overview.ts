import {
  attendanceStats,
  finishedBy,
  occurrenceId,
  semesterClasses,
} from "./attendance";
import { groupsOverlap } from "./groups";
import { calendarFinals } from "./calendar";
import { buildWeekEntries } from "./routine";
import { weekStartFor, periodStartTime } from "./dates";
import type { SemesterData } from "./types";

export function overview(
  data: SemesterData | null,
  roll: string,
  today: string,
) {
  const group = Number(roll.slice(-3)) <= 30 ? "first" : "second";
  const visible = data?.semester.routinePublishedAt
    ? {
        ...data,
        classTests: data.classTests.filter(
          (t) => data.semester.testsPublishedAt || t.published,
        ),
      }
    : null;
  const absences = new Set(
    data?.attendance
      ?.filter((a) => !a.present)
      .map((a) => a.courseId + "/" + a.occurrence),
  );
  const sessions = (visible ? semesterClasses(visible) : [])
    .filter((e) => groupsOverlap(group, e.labGroup))
    .map((e) => ({
      id: occurrenceId(e),
      finished: finishedBy(e),
      courseId: e.courseId,
      date: e.date,
      present: !absences.has(e.courseId + "/" + occurrenceId(e)),
    }));
  const entries = visible
    ? buildWeekEntries(weekStartFor(today), visible).filter(
        (e) => e.date === today && groupsOverlap(group, e.labGroup),
      )
    : [];
  const agenda = entries.map((e) => ({
    id: e.key,
    code: e.courseCode,
    title: e.courseTitle,
    kind: e.labFinal
      ? "Lab final"
      : e.kind === "test"
        ? "Class test"
        : e.kind === "lab"
          ? "Lab"
          : "Class",
    time: periodStartTime(e.firstPeriod),
    room: e.room,
    teacher: e.teacherName,
  }));
  const exams = data ? calendarFinals(data, false) : [];
  const upcoming = exams.map((e) => ({
    id: e.id,
    date: e.examDate,
    time: e.startTime,
    code: data?.courses.find((c) => c.id === e.courseId)?.code ?? "",
    kind: "Semester exam",
    room: e.room ?? "",
  }));
  const viva = visible?.semester.labFinals?.viva;
  if (viva)
    upcoming.push({
      id: "viva",
      date: viva.date,
      time: viva[group],
      code: "All labs",
      kind: "Viva",
      room: viva.room,
    });
  for (const e of upcoming)
    if (e.date === today) agenda.push({ ...e, title: e.kind, teacher: "" });
  for (const t of visible?.classTests ?? [])
    if (t.state === "confirmed" && t.confirmedDate)
      upcoming.push({
        id: t.id,
        date: t.confirmedDate,
        time: t.customStartTime ?? periodStartTime(t.periodStart ?? 1),
        code: visible?.courses.find((c) => c.id === t.courseId)?.code ?? "",
        kind: "CT " + t.slotNumber,
        room: t.room ?? "",
      });
  for (const e of visible ? semesterClasses(visible) : [])
    if (e.labFinal && groupsOverlap(group, e.labGroup))
      upcoming.push({
        id: e.key,
        date: e.date,
        time: periodStartTime(e.firstPeriod),
        code: e.courseCode,
        kind: "Lab final",
        room: e.room,
      });
  return {
    group,
    agenda: agenda.sort((a, b) => a.time.localeCompare(b.time)),
    attendance: attendanceStats(sessions, today, 75),
    courses: (data?.courses ?? []).map((c) => ({
      ...c,
      stats: attendanceStats(
        sessions.filter((s) => s.courseId === c.id),
        today,
        75,
      ),
    })),
    upcoming: upcoming
      .filter((e) => e.date > today)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
      .slice(0, 4),
  };
}
