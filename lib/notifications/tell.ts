import "server-only";

import { and, desc, eq, gt, ne, sql } from "drizzle-orm";
import type { getScheduleDb } from "@/db";
import { bellNews, notificationStates } from "@/db/schema";
import { todayInDhaka } from "@/lib/schedule/dates";
import type { SemesterData } from "@/lib/schedule/types";
import { newsRow, scheduleChanges } from "./schedule-news";

type Tx = Parameters<
  Parameters<ReturnType<typeof getScheduleDb>["transaction"]>[0]
>[0];

/** A change that is put right this soon was a slip. */
const SLIP_MS = 10 * 60_000;

/**
 * Writes down what a saved change means for the students of a semester. Call it
 * in the transaction of the change, with the semester before and after it.
 */
export async function tellSemester(
  tx: Tx,
  before: SemesterData,
  after: SemesterData,
  /** Who made the change. They know about it already. */
  by: string,
) {
  const today = todayInDhaka();
  for (const change of scheduleChanges(before, after)) {
    const about = (subject: string) =>
      and(
        eq(bellNews.semesterId, after.semester.id),
        eq(bellNews.subject, subject),
      );
    if (change.formerly)
      await tx
        .update(bellNews)
        .set({ subject: change.subject })
        .where(about(change.formerly));

    // Two changes in a few minutes are one, from how it was before the first.
    // Once somebody has read the first one, the second is news again.
    const [last] = await tx
      .select({
        id: bellNews.id,
        was: bellNews.was,
        seen: sql<boolean>`exists (${tx
          .select({ one: sql`1` })
          .from(notificationStates)
          .where(
            and(
              eq(notificationStates.key, sql`'news:' || ${bellNews.id}`),
              ne(notificationStates.roll, by),
            ),
          )})`,
      })
      .from(bellNews)
      .where(
        and(
          about(change.subject),
          gt(bellNews.createdAt, new Date(Date.now() - SLIP_MS)),
        ),
      )
      .orderBy(desc(bellNews.createdAt))
      .limit(1);
    const again = last && !last.seen;
    if (again) await tx.delete(bellNews).where(eq(bellNews.id, last.id));

    const row = newsRow(again ? { ...change, was: last.was } : change, today);
    if (!row) continue;
    const [{ id }] = await tx
      .insert(bellNews)
      .values({ ...row, semesterId: after.semester.id })
      .returning({ id: bellNews.id });
    await tx
      .insert(notificationStates)
      .values({ roll: by, key: "news:" + id })
      .onConflictDoNothing();
  }
}
