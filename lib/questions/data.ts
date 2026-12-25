import "server-only";
import { and, asc, count, eq, inArray, desc } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  courses,
  curriculum,
  questions,
  questionSeen,
  semesters,
} from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { splitSyllabus } from "@/lib/schedule/syllabus";
import { drawFormulas } from "./formulas";

export type QuestionState = (typeof questions.$inferSelect)["state"];

/**
 * Theory courses whose questions this person may handle: all of them for the
 * administrator, or the ones their series has had.
 */
export async function questionCourses(
  access: ScheduleAccess,
  // Inside a transaction, pass it: a second connection could wait forever.
  db: Pick<ReturnType<typeof getScheduleDb>, "select"> = getScheduleDb(),
) {
  const fields = {
    code: curriculum.code,
    title: curriculum.title,
    level: curriculum.level,
    syllabus: curriculum.syllabus,
  };
  const theory = eq(curriculum.type, "theory");
  if (access.isAdmin)
    return db
      .select(fields)
      .from(curriculum)
      .where(theory)
      .orderBy(asc(curriculum.level), asc(curriculum.code));
  if (!access.contentSeries.length) return [];
  const taught = db
    .select({ code: courses.code })
    .from(courses)
    .innerJoin(semesters, eq(semesters.id, courses.semesterId))
    .where(inArray(semesters.seriesCode, access.contentSeries));
  return db
    .select(fields)
    .from(curriculum)
    .where(and(theory, inArray(curriculum.code, taught)))
    .orderBy(asc(curriculum.level), asc(curriculum.code));
}
export type QuestionCourse = Awaited<
  ReturnType<typeof questionCourses>
>[number];

/** Two chapters can share a topic name, so those carry their chapter too. */
export function topicsOf(course: Pick<QuestionCourse, "syllabus">) {
  const all = splitSyllabus(course.syllabus).flatMap(({ title, topics }) =>
    topics.map(({ key, text }) => ({ key, text, title })),
  );
  return all.map(({ key, text, title }) => ({
    key,
    chapter: title,
    text: all.some((topic) => topic.key !== key && topic.text === text)
      ? `${title}: ${text}`
      : text,
  }));
}

export async function countQuestions(codes: string[]) {
  if (!codes.length) return [];
  return getScheduleDb()
    .select({
      code: questions.courseCode,
      state: questions.state,
      count: count(),
    })
    .from(questions)
    .where(inArray(questions.courseCode, codes))
    .groupBy(questions.courseCode, questions.state);
}

/**
 * The questions of one course, ready to show. Answers and explanations are
 * never part of this: opening one is a separate step that is written down.
 */
export async function listQuestions(
  course: QuestionCourse,
  state: QuestionState,
  roll: string,
  most: number,
) {
  const rows = await getScheduleDb()
    .select({
      id: questions.id,
      version: questions.version,
      kind: questions.kind,
      state: questions.state,
      topicKey: questions.topicKey,
      askedIn: questions.askedIn,
      body: questions.body,
      choices: questions.choices,
      figures: questions.figures,
      seen: questionSeen.seenAt,
    })
    .from(questions)
    .leftJoin(
      questionSeen,
      and(
        eq(questionSeen.questionId, questions.id),
        eq(questionSeen.roll, roll),
      ),
    )
    .where(
      and(eq(questions.courseCode, course.code), eq(questions.state, state)),
    )
    .orderBy(desc(questions.createdAt), asc(questions.id))
    .limit(most);
  const topics = new Map(topicsOf(course).map((t) => [t.key, t.text]));
  return rows.map(({ topicKey, body, choices, figures, seen, ...row }) => ({
    ...row,
    topic: (topicKey && topics.get(topicKey)) || null,
    body: drawFormulas(body, figures),
    choices: choices?.map((choice) => drawFormulas(choice, figures)) ?? null,
    seen: !!seen,
  }));
}
export type QuestionView = Awaited<ReturnType<typeof listQuestions>>[number];
