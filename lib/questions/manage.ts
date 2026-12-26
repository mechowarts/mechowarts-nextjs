import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  inArray,
  max,
  min,
  sql,
} from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import { curriculum, questionReports, questions } from "@/db/schema";
import { heldQuestions } from "@/lib/championship/held";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { rollOf } from "./change";
import {
  hasWords,
  questionCourses,
  topicsOf,
  wordsIn,
  type QuestionCourse,
  type QuestionState,
} from "./data";
import { drawFormulas } from "./formulas";
import { names, topicId } from "./practice";

/** The lists of a bank. A reported question is in one of the others too. */
export type BankList = QuestionState | "reported";
export type BankFilters = { topic?: string; kind?: string; text?: string };

/** The questions with an open report, and when they were first reported. */
const reported = () =>
  getScheduleDb()
    .select({
      questionId: questionReports.questionId,
      since: min(questionReports.createdAt).as("since"),
    })
    .from(questionReports)
    .where(eq(questionReports.state, "open"))
    .groupBy(questionReports.questionId)
    .as("reported");

/** How many questions each course has, and how many of them are reported. */
export async function bankSizes(codes: string[]) {
  if (!codes.length) return [];
  const open = reported();
  return getScheduleDb()
    .select({
      code: questions.courseCode,
      title: curriculum.title,
      count: count(),
      reported: count(open.questionId),
    })
    .from(questions)
    .innerJoin(curriculum, eq(curriculum.code, questions.courseCode))
    .leftJoin(open, eq(open.questionId, questions.id))
    .where(inArray(questions.courseCode, codes))
    .groupBy(questions.courseCode, curriculum.title, curriculum.level)
    .orderBy(asc(curriculum.level), asc(questions.courseCode));
}

/** Which questions of a course are in each list, with the chosen filters. */
export async function findInBank(
  course: QuestionCourse,
  { topic, kind, text = "" }: BankFilters,
) {
  const words = wordsIn(text);
  const open = reported();
  const rows = await getScheduleDb()
    .select({
      id: questions.id,
      kind: questions.kind,
      state: questions.state,
      topicKey: questions.topicKey,
      since: open.since,
      found: words.length
        ? sql<boolean>`${hasWords(words)}`
        : sql<boolean>`true`,
    })
    .from(questions)
    .leftJoin(open, eq(open.questionId, questions.id))
    .where(eq(questions.courseCode, course.code))
    .orderBy(desc(questions.createdAt), asc(questions.id));
  const topics = new Map(topicsOf(course).map((t) => [t.key, t.text]));
  /** The topic a question is under, or "other" when it is under none. */
  const under = (key: string | null) =>
    key && topics.has(key) ? topicId(key) : "other";
  const hits = rows.filter((row) => {
    const name = topics.get(row.topicKey ?? "")?.toLowerCase() ?? "";
    return (
      (!kind || row.kind === kind) &&
      (!topic || under(row.topicKey) === topic) &&
      (row.found || words.every((word) => name.includes(word)))
    );
  });
  const ids = (list: typeof hits) => list.map((row) => row.id);
  const inState = (state: QuestionState) =>
    ids(hits.filter((row) => row.state === state));
  const used = new Set(rows.map((row) => under(row.topicKey)));
  return {
    /** How many students can practise, whatever the filters are. */
    ready: rows.filter((row) => row.state !== "retired").length,
    /** The topics that have questions. */
    topics: [
      ...[...topics].map(([key, text]) => ({
        id: topicId(key),
        name: text.replace(/\.$/, ""),
      })),
      { id: "other", name: "No topic" },
    ].filter(({ id }) => used.has(id)),
    lists: {
      // Whoever has waited longest comes first.
      reported: ids(
        hits
          .filter((row) => row.since)
          .sort((a, b) => Number(a.since) - Number(b.since)),
      ),
      draft: inState("draft"),
      checked: inState("checked"),
      retired: inState("retired"),
    } satisfies Record<BankList, string[]>,
  };
}

/**
 * Questions of one course, ready to show, in the order of `ids`. Answers and
 * solutions are never part of this: opening one is a separate step that is
 * written down.
 */
export async function bankQuestions(
  access: ScheduleAccess,
  course: QuestionCourse,
  ids: string[],
) {
  if (!ids.length) return [];
  const db = getScheduleDb();
  const [rows, reports, held] = await Promise.all([
    db
      .select({
        id: questions.id,
        version: questions.version,
        kind: questions.kind,
        state: questions.state,
        topicKey: questions.topicKey,
        askedIn: questions.askedIn,
        papers: questions.papers,
        marks: questions.marks,
        body: questions.body,
        choices: questions.choices,
        figures: questions.figures,
      })
      .from(questions)
      .where(
        and(eq(questions.courseCode, course.code), inArray(questions.id, ids)),
      ),
    db
      .select({
        id: questionReports.id,
        questionId: questionReports.questionId,
        roll: questionReports.roll,
        reason: questionReports.reason,
        note: questionReports.note,
      })
      .from(questionReports)
      .where(
        and(
          inArray(questionReports.questionId, ids),
          eq(questionReports.state, "open"),
        ),
      )
      .orderBy(asc(questionReports.createdAt)),
    heldQuestions(ids),
  ]);
  const name = reports.length ? await names() : String;
  const topics = new Map(topicsOf(course).map((t) => [t.key, t.text]));
  const byId = new Map(rows.map((row) => [row.id, row]));
  return ids.flatMap((id) => {
    const row = byId.get(id);
    if (!row) return [];
    const { topicKey, body, choices, figures, ...rest } = row;
    return [
      {
        ...rest,
        topic: topics.get(topicKey ?? "")?.replace(/\.$/, "") ?? null,
        body: drawFormulas(body, figures),
        choices:
          choices?.map((choice) => drawFormulas(choice, figures)) ?? null,
        reports: reports
          .filter((report) => report.questionId === id)
          .map(({ id: report, roll, reason, note }) => ({
            id: report,
            reason,
            // It may give the answer of a running championship away.
            note: held.has(id) ? "" : note,
            by: name(roll),
            mine: roll === rollOf(access),
          })),
      },
    ];
  });
}
export type QuestionView = Awaited<ReturnType<typeof bankQuestions>>[number];

/** The course of a question, from the address of a link to it. */
export async function courseOf(id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const [question] = await getScheduleDb()
    .select({ code: questions.courseCode })
    .from(questions)
    .where(eq(questions.id, id));
  return question?.code ?? null;
}

/**
 * Open reports since a date about the courses this person looks after, one row
 * for each course. Their own reports are left out. For the bell.
 */
export async function countReports(access: ScheduleAccess, since: Date) {
  if (!access.isAdmin && !access.contentSeries.length) return [];
  const courses = await questionCourses(access);
  if (!courses.length) return [];
  const rows = await getScheduleDb()
    .select({
      code: questions.courseCode,
      count: count(),
      latest: max(questionReports.createdAt),
    })
    .from(questionReports)
    .innerJoin(questions, eq(questions.id, questionReports.questionId))
    .where(
      and(
        eq(questionReports.state, "open"),
        gt(questionReports.createdAt, since),
        sql`${questionReports.roll} <> ${rollOf(access)}`,
        inArray(
          questions.courseCode,
          courses.map((course) => course.code),
        ),
      ),
    )
    .groupBy(questions.courseCode);
  const title = new Map(courses.map((course) => [course.code, course.title]));
  return rows.map(({ code, count, latest }) => ({
    code,
    course: title.get(code)!,
    count,
    /** When the newest one came, in milliseconds. */
    at: latest?.getTime() ?? 0,
  }));
}
