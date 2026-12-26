"use server";

import { and, eq, inArray, or } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import { attendance } from "@/db/schema";
import { getScheduleAccess, noAccessReason } from "./access";
import { occurrenceId, ownClasses, startedBy } from "./attendance";
import { getSemesterOptions, loadSemesterData } from "./queries";
import type { ActionResult } from "./types";

const occurrenceSchema = z.object({
  courseId: z.uuid(),
  occurrence: z.string().min(1).max(120),
});

const schema = z.object({
  semesterId: z.uuid(),
  classes: z.array(occurrenceSchema).min(1).max(2000),
  present: z.boolean().nullable(),
});

export async function recordAttendance(
  input: Omit<z.infer<typeof schema>, "classes"> &
    z.infer<typeof occurrenceSchema>,
): Promise<ActionResult> {
  return recordAttendanceBatch({
    semesterId: input?.semesterId,
    classes: [input],
    present: input?.present,
  });
}

export async function recordAttendanceBatch(
  input: z.infer<typeof schema>,
): Promise<ActionResult> {
  const access = await getScheduleAccess();
  if (!access) return { ok: false, error: await noAccessReason() };
  const parsed = schema.safeParse(input);
  if (!access.ownSeriesConfigured || !parsed.success)
    return { ok: false, error: "Attendance is unavailable for this account." };
  const { semesterId, classes, present } = parsed.data;
  const semester = (await getSemesterOptions(access.ownSeries, false)).find(
    (option) =>
      option.id === semesterId &&
      option.routinePublishedAt &&
      option.state === "active",
  );
  if (!semester)
    return { ok: false, error: "This semester is not open for attendance." };
  const data = await loadSemesterData(semester, null, true);
  // Default present: attendance only records an explicit absence (present=false).
  // Clearing an absence reverts to present (present=null).
  // Present (true) must never be written as a row.
  if (present === true)
    return { ok: false, error: "Cannot mark a class present." };
  const available = new Map(
    ownClasses(data, access.studentId)
      .filter((entry) => startedBy(entry))
      .map((entry) => [occurrenceId(entry), entry.courseId]),
  );
  const occurrences = classes.map((item) => item.occurrence);
  if (
    new Set(occurrences).size !== classes.length ||
    classes.some((item) => available.get(item.occurrence) !== item.courseId)
  )
    return {
      ok: false,
      error:
        "Some classes are unavailable. Refresh the calendar and try again.",
    };
  const db = getScheduleDb();
  const userId = access.studentId;
  if (present === null) {
    await db.delete(attendance).where(
      and(
        eq(attendance.userId, userId),
        or(
          ...[...new Set(classes.map((item) => item.courseId))].map(
            (courseId) =>
              and(
                eq(attendance.courseId, courseId),
                inArray(
                  attendance.occurrence,
                  classes
                    .filter((item) => item.courseId === courseId)
                    .map((item) => item.occurrence),
                ),
              ),
          ),
        ),
      ),
    );
  } else {
    await db
      .insert(attendance)
      .values(classes.map((item) => ({ ...item, userId, present })))
      .onConflictDoUpdate({
        target: [attendance.userId, attendance.courseId, attendance.occurrence],
        set: { present },
      });
  }
  return { ok: true };
}
