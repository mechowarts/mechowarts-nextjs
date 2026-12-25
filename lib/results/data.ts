import "server-only";
import { asc, eq, max } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  courses,
  curriculum,
  finalExams,
  semesterResults,
  semesters,
} from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { todayInDhaka } from "@/lib/schedule/dates";
import { levels } from "@/lib/schedule/topics";
import { finishedLevels } from "./grades";

type Db = Pick<ReturnType<typeof getScheduleDb>, "select">;

export const savedResults = (db: Db, roll: string) =>
  db
    .select({
      level: semesterResults.level,
      grades: semesterResults.grades,
      xp: semesterResults.xp,
      earnedOn: semesterResults.earnedOn,
    })
    .from(semesterResults)
    .where(eq(semesterResults.roll, roll));

/** Every course of the eight semesters, and which of them are over. */
export async function loadDegree(access: ScheduleAccess, now = new Date()) {
  const db = getScheduleDb();
  const [catalog, series] = await Promise.all([
    db
      .select({
        code: curriculum.code,
        level: curriculum.level,
        title: curriculum.title,
        credits: curriculum.credits,
        elective: curriculum.elective,
      })
      .from(curriculum)
      .orderBy(asc(curriculum.elective), asc(curriculum.code)),
    db
      .select({
        level: semesters.level,
        state: semesters.state,
        lastExam: max(finalExams.examDate),
      })
      .from(semesters)
      .leftJoin(courses, eq(courses.semesterId, semesters.id))
      .leftJoin(finalExams, eq(finalExams.courseId, courses.id))
      .where(eq(semesters.seriesCode, access.ownSeries))
      .groupBy(semesters.id),
  ]);
  const active = series.find((semester) => semester.state === "active");
  const finished = finishedLevels(
    series,
    active?.lastExam ?? null,
    todayInDhaka(now),
  );
  return {
    courses: catalog.map((c) => ({ ...c, credits: Number(c.credits) })),
    finished: levels.slice(0, finished),
    current: active?.level,
  };
}
