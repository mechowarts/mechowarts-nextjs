import "server-only";
import { and, asc, eq, ilike, inArray, ne } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { courses, curriculum, questions, semesters } from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { splitSyllabus } from "@/lib/schedule/syllabus";

export type QuestionState = (typeof questions.$inferSelect)["state"];

/**
 * Theory courses whose questions this person may handle: all of them for the
 * administrator, or the ones their series has had. A representative can add any
 * code to a semester, so it only counts in the semester where the curriculum
 * has it, and not while that semester is a draft.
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
    .innerJoin(
      curriculum,
      and(
        eq(curriculum.code, courses.code),
        eq(curriculum.level, semesters.level),
      ),
    )
    .where(
      and(
        inArray(semesters.seriesCode, access.contentSeries),
        ne(semesters.state, "draft"),
      ),
    );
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

/** The words of a search. */
export const wordsIn = (text: string) =>
  text.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);

/** Questions that have all the words. */
export const hasWords = (words: string[]) =>
  and(
    ...words.map((word) =>
      ilike(questions.body, `%${word.replace(/[\\%_]/g, "\\$&")}%`),
    ),
  );
