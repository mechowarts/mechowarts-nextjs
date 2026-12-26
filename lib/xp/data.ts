import "server-only";
import { eq, inArray, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { topicXp, xpDaily } from "@/db/schema";
import { todayInDhaka, weekStartFor } from "@/lib/schedule/dates";
import { levelOf, levelProgress } from "./levels";

const sum = sql<number>`sum(${xpDaily.amount})`.mapWith(Number);

/** Everything about one student's XP. Only for that student. */
export async function loadXp(roll: string, now = new Date()) {
  const start = weekStartFor(todayInDhaka(now));
  const rows = await getScheduleDb()
    .select({
      source: xpDaily.source,
      total: sum,
      week: sql<number>`coalesce(${sum} filter (where ${xpDaily.day} >= ${start}), 0)`.mapWith(
        Number,
      ),
    })
    .from(xpDaily)
    .where(eq(xpDaily.roll, roll))
    .groupBy(xpDaily.source);
  const week = {
    focus: 0,
    steady: 0,
    topic: 0,
    lesson: 0,
    championship: 0,
    cgpa: 0,
    report: 0,
    fix: 0,
  };
  let total = 0;
  for (const row of rows) {
    week[row.source] = row.week;
    total += row.total;
  }
  return { total, week, ...levelProgress(total) };
}

/** The level of each student, and nothing about how they earned it. */
export async function loadLevels(rolls: string[]) {
  if (!rolls.length) return new Map<string, number>();
  const rows = await getScheduleDb()
    .select({ roll: xpDaily.roll, total: sum })
    .from(xpDaily)
    .where(inArray(xpDaily.roll, rolls))
    .groupBy(xpDaily.roll);
  return new Map(rows.map(({ roll, total }) => [roll, levelOf(total)]));
}

type Tx = Pick<ReturnType<typeof getScheduleDb>, "insert">;
/** A topic pays once. Learning it again later adds nothing. */
export async function earnTopicXp(
  tx: Tx,
  studentId: string,
  courseId: string,
  keys: string[],
) {
  const roll = studentId.replace("student:", "");
  await tx
    .insert(topicXp)
    .values(keys.map((topicKey) => ({ roll, courseId, topicKey })))
    .onConflictDoNothing();
}
