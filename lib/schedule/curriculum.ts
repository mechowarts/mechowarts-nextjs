import "server-only";
import { asc, eq } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { curriculum } from "@/db/schema";
import { topicsOf } from "@/lib/questions/data";
import { ActionError } from "./run-action";

/** Every course of the degree, to choose one from. */
export const listCourses = () =>
  getScheduleDb()
    .select({
      code: curriculum.code,
      title: curriculum.title,
      level: curriculum.level,
    })
    .from(curriculum)
    .orderBy(asc(curriculum.level), asc(curriculum.code));
export type CourseOption = Awaited<ReturnType<typeof listCourses>>[number];

/** The names of a course's topics, from its syllabus. */
export async function topicNames(code: string) {
  const [course] = await getScheduleDb()
    .select({ syllabus: curriculum.syllabus })
    .from(curriculum)
    .where(eq(curriculum.code, code));
  if (!course) throw new ActionError("Choose a course.");
  return topicsOf(course).map((topic) => topic.text);
}
