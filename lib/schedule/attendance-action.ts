"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import { attendance } from "@/db/schema";
import { getScheduleAccess } from "./access";
import { occurrenceId, semesterClasses } from "./attendance";
import { todayInDhaka } from "./dates";
import { getSemesterOptions, loadSemesterData } from "./queries";
import type { ActionResult } from "./types";

const schema = z.object({
  semesterId: z.uuid(),
  courseId: z.uuid(),
  occurrence: z.string().max(120),
  present: z.boolean().nullable(),
});

export async function recordAttendance(
  input: z.infer<typeof schema>,
): Promise<ActionResult> {
  const access = await getScheduleAccess();
  const parsed = schema.safeParse(input);
  if (
    !access ||
    access.isAdmin ||
    !access.ownSeriesConfigured ||
    !parsed.success
  )
    return { ok: false, error: "Attendance is unavailable for this account." };
  const { semesterId, courseId, occurrence, present } = parsed.data;
  const semester = (await getSemesterOptions(access.ownSeries, false)).find(
    (option) =>
      option.id === semesterId &&
      option.routinePublishedAt &&
      option.state === "active",
  );
  if (!semester)
    return { ok: false, error: "This semester is not open for attendance." };
  const data = await loadSemesterData(semester, null, true);
  const today = todayInDhaka();
  if (
    !semesterClasses(data).some(
      (entry) =>
        entry.courseId === courseId &&
        entry.date <= today &&
        occurrenceId(entry) === occurrence,
    )
  )
    return {
      ok: false,
      error: "This class is not available. Refresh the calendar.",
    };
  const db = getScheduleDb();
  const userId = access.userId;
  if (present === null) {
    await db
      .delete(attendance)
      .where(
        and(
          eq(attendance.userId, userId),
          eq(attendance.courseId, courseId),
          eq(attendance.occurrence, occurrence),
        ),
      );
  } else {
    await db
      .insert(attendance)
      .values({ userId, courseId, occurrence, present })
      .onConflictDoUpdate({
        target: [attendance.userId, attendance.courseId, attendance.occurrence],
        set: { present },
      });
  }
  return { ok: true };
}
