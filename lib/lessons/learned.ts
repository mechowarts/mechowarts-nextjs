import "server-only";
import { and, eq } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { courses, semesters } from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { getLearnedTopics } from "@/lib/schedule/queries";
import { splitSyllabus } from "@/lib/schedule/syllabus";
import { lookForBadges, writeTopicStudy } from "@/lib/schedule/topic-study";
import { loadSteps } from "./data";
import type { RecordedLesson } from "./lessons";
import { finishedLesson, lessonsLeft, topicsLearned } from "./topics";

type Learned = {
  /** Names of topics that are new. */
  learned: string[];
  /** Without a new one, what the nearest topic still needs. */
  left?: { topic: string; lessons: number };
};

/**
 * Marks the topics of a finished lesson as learned, in the student's own copy
 * of the course.
 */
export async function learnTopics(
  access: ScheduleAccess,
  lesson: RecordedLesson,
): Promise<Learned> {
  const steps = await loadSteps(access);
  if (!finishedLesson(steps, lesson)) return { learned: [] };
  const db = getScheduleDb();
  const [course] = await db
    .select({ id: courses.id, syllabus: courses.syllabus })
    .from(courses)
    .innerJoin(semesters, eq(semesters.id, courses.semesterId))
    .where(
      and(
        eq(courses.code, lesson.course),
        eq(semesters.seriesCode, access.ownSeries),
        eq(semesters.state, "active"),
      ),
    )
    .limit(1);
  if (!course) return { learned: [] };
  const known = (await getLearnedTopics([course.id], access.studentId)).get(
    course.id,
  );
  const chapters = splitSyllabus(course.syllabus);
  const topics = topicsLearned(lesson, chapters, steps).filter(
    ({ key }) => !known?.has(key),
  );
  if (!topics.length)
    return { learned: [], left: lessonsLeft(lesson, chapters, steps, known) };
  await db.transaction((tx) =>
    writeTopicStudy(
      tx,
      access.studentId,
      course.id,
      topics.map(({ key }) => key),
      "Learned",
    ),
  );
  lookForBadges(access);
  return { learned: topics.map(({ text }) => text.replace(/\.$/, "")) };
}
