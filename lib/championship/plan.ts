import "server-only";
import { and, eq, inArray, max, ne, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  championshipEntries,
  championshipQuestions,
  championships,
  curriculum,
  questions,
} from "@/db/schema";
import { topicsOf } from "@/lib/questions/data";
import {
  addDays,
  dayNameForDate,
  minutesToTime,
  todayInDhaka,
} from "@/lib/schedule/dates";
import type { AgendaItem } from "@/lib/schedule/overview";
import {
  getClassProgress,
  getSemesterOptions,
  loadSemesterData,
  semesterCourseIds,
} from "@/lib/schedule/queries";
import { ActionError } from "@/lib/schedule/run-action";
import type { SemesterData, SemesterOption } from "@/lib/schedule/types";
import { coversOf, drawPaper, examTargets, type Target } from "./draw";
import { CHAMPIONSHIP, dayOff, SMALLEST_PAPER, timesOf } from "./rules";

/** The championship of one Friday, once somebody has started it. */
export async function findChampionship(series: string, day: string) {
  const [row] = await getScheduleDb()
    .select()
    .from(championships)
    .where(
      and(eq(championships.seriesCode, series), eq(championships.day, day)),
    );
  return row;
}

export const activeSemester = async (series: string) =>
  (await getSemesterOptions(series, false)).find(
    ({ state }) => state === "active",
  );

/** The next exams, or what was taught, or everything of the semester. */
async function targetsFor(data: SemesterData, friday: string) {
  const exams = examTargets(data, friday);
  if (exams.length) return exams;
  const theories = data.courses.filter(({ type }) => type === "theory");
  const taught = (
    await getClassProgress(semesterCourseIds(data.semester.id))
  ).filter(({ status }) => status === "Taught");
  const about = theories.flatMap(({ id, code }): Target[] => {
    const topics = taught
      .filter(({ courseId }) => courseId === id)
      .map(({ topicKey }) => topicKey);
    return topics.length ? [{ course: code, topics }] : [];
  });
  return about.length
    ? about
    : theories.map(({ code }): Target => ({ course: code, topics: [] }));
}

/** Draws a paper from the questions as they are now, without keeping it. */
export async function planPaper(data: SemesterData, friday: string) {
  const targets = await targetsFor(data, friday);
  const codes = [...new Set(targets.map(({ course }) => course))];
  if (!codes.length) return { paper: [], covers: [] };
  const db = getScheduleDb();
  const [rows, used, courses] = await Promise.all([
    db
      .select({
        id: questions.id,
        course: questions.courseCode,
        topicKey: questions.topicKey,
        state: questions.state,
      })
      .from(questions)
      .where(
        and(
          inArray(questions.courseCode, codes),
          ne(questions.state, "retired"),
          ne(questions.kind, "written"),
        ),
      ),
    db
      .select({
        id: championshipQuestions.questionId,
        day: max(championships.day),
      })
      .from(championshipQuestions)
      .innerJoin(
        championships,
        eq(championships.id, championshipQuestions.championshipId),
      )
      .where(eq(championships.seriesCode, data.semester.seriesCode))
      .groupBy(championshipQuestions.questionId),
    db
      .select({ syllabus: curriculum.syllabus })
      .from(curriculum)
      .where(inArray(curriculum.code, codes)),
  ]);
  const names = new Map(
    courses.flatMap((course) =>
      topicsOf(course).map(({ key, text }) => [key, text.replace(/\.$/, "")]),
    ),
  );
  const usedOn = new Map(used.map(({ id, day }) => [id, day]));
  const pool = rows.map(({ state, ...row }) => ({
    ...row,
    checked: state === "checked",
    usedOn: usedOn.get(row.id) ?? null,
  }));
  const paper = drawPaper(targets, pool);
  return { paper, covers: coversOf(targets, pool, paper, names) };
}

export const semesterFor = (semester: SemesterOption) =>
  loadSemesterData(semester, null, true, true);

/**
 * Writes the paper when the first student starts, and gives its id. Two who
 * start together wait for each other and get the same one.
 */
export async function writePaper(series: string, friday: string) {
  const semester = await activeSemester(series);
  if (!semester) throw new ActionError("Your semester has not started yet.");
  const off = dayOff(semester, friday);
  if (off)
    throw new ActionError("There is no championship this Friday. " + off);
  const { paper, covers } = await planPaper(
    await semesterFor(semester),
    friday,
  );
  if (paper.length < SMALLEST_PAPER)
    throw new ActionError("There are too few questions for a championship.");
  const { opensAt, closesAt } = timesOf(friday);
  return getScheduleDb().transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${"championship:" + series}))`,
    );
    const [written] = await tx
      .insert(championships)
      .values({
        seriesCode: series,
        level: semester.level,
        day: friday,
        opensAt: new Date(opensAt),
        closesAt: new Date(closesAt),
        covers,
      })
      .onConflictDoNothing()
      .returning({ id: championships.id });
    if (!written) {
      const [first] = await tx
        .select({ id: championships.id })
        .from(championships)
        .where(
          and(
            eq(championships.seriesCode, series),
            eq(championships.day, friday),
          ),
        );
      return first.id;
    }
    await tx.insert(championshipQuestions).values(
      paper.map(({ id }, i) => ({
        championshipId: written.id,
        position: i + 1,
        questionId: id,
      })),
    );
    return written.id;
  });
}

/** The next Friday without a holiday, looking up to half a year ahead. */
export function fridayAfter(semester: SemesterOption, friday: string) {
  for (let i = 1; i <= 26; i++) {
    const next = addDays(friday, i * 7);
    if (!dayOff(semester, next)) return next;
  }
  return null;
}

/**
 * The championship as a plain event on Today, on the Friday it takes place. For
 * a student who has handed in, or whose time ran out, it ended then.
 */
export async function championshipToday(
  data: SemesterData | null,
  roll: string,
  now: Date,
): Promise<AgendaItem | null> {
  const today = todayInDhaka(now);
  if (!data || dayNameForDate(today) !== "Fri") return null;
  const written = await findChampionship(data.semester.seriesCode, today);
  if (!written) {
    if (dayOff(data.semester, today)) return null;
    const { paper } = await planPaper(data, today);
    if (paper.length < SMALLEST_PAPER) return null;
  }
  const [entry] = written
    ? await getScheduleDb()
        .select({
          endsAt: championshipEntries.endsAt,
          submittedAt: championshipEntries.submittedAt,
        })
        .from(championshipEntries)
        .where(
          and(
            eq(championshipEntries.championshipId, written.id),
            eq(championshipEntries.roll, roll),
          ),
        )
    : [];
  const ended = entry && (entry.submittedAt ?? entry.endsAt);
  return {
    id: "championship",
    code: "Online",
    title: "Weekly championship",
    kind: "test",
    time: "20:00",
    end:
      ended && ended <= now
        ? minutesToTime(
            20 * 60 +
              Math.floor((ended.getTime() - timesOf(today).opensAt) / 60_000),
          )
        : "22:00",
    room: "",
    teachers: [],
    href: CHAMPIONSHIP,
  };
}
