import "server-only";
import { eq } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { curriculum } from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { pickSemester } from "@/lib/schedule/page-data";
import { getSemesterOptions } from "@/lib/schedule/queries";
import { questionCourses } from "./data";

/**
 * The semester whose questions a student practises, such as "2-2". Between two
 * semesters it is still the last one. Nothing when their series has none yet.
 */
export async function practiceLevel(access: ScheduleAccess) {
  const options = await getSemesterOptions(access.ownSeries, false);
  return pickSemester(options, undefined)?.level ?? null;
}

/**
 * Courses whose questions this person may open: those of their own semester,
 * and any they look after, so they can still answer reports there.
 */
export async function openCourses(access: ScheduleAccess) {
  const level = await practiceLevel(access);
  const [own, managed] = await Promise.all([
    level === null
      ? []
      : getScheduleDb()
          .select({ code: curriculum.code })
          .from(curriculum)
          .where(eq(curriculum.level, level)),
    questionCourses(access),
  ]);
  return new Set([...own, ...managed].map((course) => course.code));
}
