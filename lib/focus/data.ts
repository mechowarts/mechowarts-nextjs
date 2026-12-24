import "server-only";
import {
  and,
  asc,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNull,
  like,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { cache } from "react";
import { getScheduleDb } from "@/db";
import { courses, semesters, focusSessions as sessions } from "@/db/schema";
import { addDays, weekStartFor, todayInDhaka } from "@/lib/schedule/dates";
import type { CourseIds } from "@/lib/schedule/queries";

export function tags(series: string) {
  return getScheduleDb()
    .select({ id: courses.id, code: courses.code })
    .from(courses)
    .innerJoin(semesters, eq(semesters.id, courses.semesterId))
    .where(and(eq(semesters.seriesCode, series), eq(semesters.state, "active")))
    .orderBy(asc(courses.code));
}
export function running(roll: string, now: Date) {
  return and(
    eq(sessions.roll, roll),
    or(isNull(sessions.endsAt), gt(sessions.endsAt, now)),
  );
}
// The layout and the timer page read this in the same request.
export const activeTimer = cache(
  async (
    roll: string,
  ): Promise<{ session: typeof sessions.$inferSelect | null; now: number }> => {
    const now = new Date();
    const [row] = await getScheduleDb()
      .select()
      .from(sessions)
      .where(running(roll, now))
      .limit(1);
    return { session: row ?? null, now: now.getTime() };
  },
);
const total = sql<number>`sum(${sessions.minutes})`.mapWith(Number);
export async function courseMinutes(roll: string, courseIds: CourseIds) {
  const [row] = await getScheduleDb()
    .select({ minutes: total })
    .from(sessions)
    .where(
      and(
        eq(sessions.roll, roll),
        inArray(sessions.courseId, courseIds),
        lte(sessions.endsAt, new Date()),
      ),
    );
  return row?.minutes ?? 0;
}
/** The last seven days, oldest first, and whether each had a finished session. */
export async function focusDays(roll: string, now = new Date()) {
  const today = todayInDhaka(now);
  const first = addDays(today, -6);
  const rows = await getScheduleDb()
    .select({ end: sessions.endsAt })
    .from(sessions)
    .where(
      and(
        eq(sessions.roll, roll),
        gte(sessions.endsAt, new Date(first + "T00:00:00+06:00")),
        lte(sessions.endsAt, now),
      ),
    );
  const focused = new Set(rows.map((row) => row.end && todayInDhaka(row.end)));
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(first, i);
    return { date, done: focused.has(date) };
  });
}
export async function focusStats(roll: string, now = new Date()) {
  const today = todayInDhaka(now);
  const week = weekStartFor(today);
  const start = new Date(week + "T00:00:00+06:00");
  const db = getScheduleDb();
  const [leaders, days] = await Promise.all([
    db
      .select({ roll: sessions.roll, minutes: total })
      .from(sessions)
      .where(
        and(
          like(sessions.roll, roll.slice(0, 2) + "%"),
          gte(sessions.endsAt, start),
          lte(sessions.endsAt, now),
        ),
      )
      .groupBy(sessions.roll)
      .orderBy(desc(total), sessions.roll),
    db
      .select({ minutes: sessions.minutes, end: sessions.endsAt })
      .from(sessions)
      .where(
        and(
          eq(sessions.roll, roll),
          gte(sessions.endsAt, start),
          lte(sessions.endsAt, now),
        ),
      ),
  ]);
  const daily: Record<string, number> = {};
  for (const row of days) {
    if (row.end) {
      const key = todayInDhaka(row.end);
      daily[key] = (daily[key] ?? 0) + row.minutes;
    }
  }
  return {
    leaders,
    week,
    today: daily[today] ?? 0,
    daily,
    count: days.length,
    minutes: leaders.find((p) => p.roll === roll)?.minutes ?? 0,
  };
}
