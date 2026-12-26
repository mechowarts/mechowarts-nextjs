import "server-only";
import {
  and,
  desc,
  eq,
  gte,
  inArray,
  isNull,
  like,
  lt,
  max,
  min,
  sql,
} from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { championships, leagueWeeks, xpDaily } from "@/db/schema";
import { clock } from "@/lib/clock";
import { addDays, todayInDhaka, weekStartFor } from "@/lib/schedule/dates";
import { studentDirectory } from "@/lib/student-directory";
import { loadLevels } from "@/lib/xp/data";
import { closeWeeks, rank, standings, type Ranked } from "./rules";

/** The first week that counts. A Saturday. */
const FIRST_WEEK = "2026-12-19";
const FIRST_PLACES = 20;

type Source = (typeof xpDaily.$inferSelect)["source"];
/** Topics and lessons are left out, because students mark them themselves. */
const SERIES_SOURCES: Source[] = [
  "focus",
  "steady",
  "championship",
  "report",
  "fix",
];
/** What means the same in every year. Add shared activities here. */
const SHARED_SOURCES: Source[] = ["focus", "report", "fix"];

type Db = Pick<ReturnType<typeof getScheduleDb>, "select" | "selectDistinctOn">;
const ofSeries = (series: string) => like(xpDaily.roll, series + "%");

/**
 * Closes the finished weeks of one series. Safe to run at any time. Pages call
 * `settleDue`, which marks the championships first.
 */
export async function settleLeagues(series: string, now = clock()) {
  const thisWeek = weekStartFor(todayInDhaka(now));
  const db = getScheduleDb();
  const nextWeek = async (db: Db) => {
    const [row] = await db
      .select({ week: max(leagueWeeks.week) })
      .from(leagueWeeks)
      .where(eq(leagueWeeks.seriesCode, series));
    return row?.week ? addDays(row.week, 7) : FIRST_WEEK;
  };
  if ((await nextWeek(db)) >= thisWeek) return;
  await db.transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${"league:" + series}))`,
    );
    // Another visit may have closed them while this one waited.
    const from = await nextWeek(tx);
    // A closed week never changes, so it waits until its championship is marked.
    const [waiting] = await tx
      .select({ day: min(championships.day) })
      .from(championships)
      .where(
        and(
          eq(championships.seriesCode, series),
          isNull(championships.settledAt),
          lt(championships.day, thisWeek),
        ),
      );
    const until = waiting?.day ? weekStartFor(waiting.day) : thisWeek;
    if (from >= until) return;
    const days = await tx
      .select({
        roll: xpDaily.roll,
        day: xpDaily.day,
        amount: xpDaily.amount,
      })
      .from(xpDaily)
      .where(
        and(
          ofSeries(series),
          inArray(xpDaily.source, SERIES_SOURCES),
          gte(xpDaily.day, from),
          lt(xpDaily.day, until),
        ),
      );
    if (!days.length) return;
    const weeks = new Map<string, Map<string, number>>();
    for (const { roll, day, amount } of days) {
      const week = weekStartFor(day);
      const scores = weeks.get(week) ?? new Map<string, number>();
      weeks.set(week, scores.set(roll, (scores.get(roll) ?? 0) + amount));
    }
    await tx
      .insert(leagueWeeks)
      .values(
        closeWeeks(weeks, await currentTiers(tx, series)).map((row) => ({
          ...row,
          seriesCode: series,
        })),
      )
      .onConflictDoNothing();
  });
}

/** Where each student of a series stands. Nobody listed is in the first. */
async function currentTiers(db: Db, series: string) {
  const rows = await db
    .selectDistinctOn([leagueWeeks.roll], {
      roll: leagueWeeks.roll,
      tier: leagueWeeks.nextTier,
    })
    .from(leagueWeeks)
    .where(eq(leagueWeeks.seriesCode, series))
    .orderBy(leagueWeeks.roll, desc(leagueWeeks.week));
  return new Map(rows.map(({ roll, tier }) => [roll, tier]));
}

function thisWeeksXp(week: string, sources: Source[], series?: string) {
  const xp = sql<number>`sum(${xpDaily.amount})`.mapWith(Number);
  return getScheduleDb()
    .select({ roll: xpDaily.roll, xp })
    .from(xpDaily)
    .where(
      and(
        series ? ofSeries(series) : undefined,
        inArray(xpDaily.source, sources),
        gte(xpDaily.day, week),
      ),
    )
    .groupBy(xpDaily.roll);
}

/** Adds the name, picture and level. The roll stands in for a missing name. */
async function withPeople<T extends Ranked>(rows: T[]) {
  const [{ people }, levels] = await Promise.all([
    studentDirectory(),
    loadLevels(rows.map((row) => row.roll)),
  ]);
  const byRoll = new Map(people.map((person) => [person.roll, person]));
  return rows.map((row) => ({
    ...row,
    name: byRoll.get(row.roll)?.name ?? row.roll,
    image: byRoll.get(row.roll)?.image ?? null,
    level: levels.get(row.roll) ?? 1,
  }));
}

/**
 * The league this student is in, as it stands now. Always their own series.
 * Run `settleDue` first.
 */
export async function loadLeague(roll: string, now = clock()) {
  const series = roll.slice(0, 2);
  const week = weekStartFor(todayInDhaka(now));
  const [scores, tiers, before] = await Promise.all([
    thisWeeksXp(week, SERIES_SOURCES, series),
    currentTiers(getScheduleDb(), series),
    getScheduleDb()
      .select({
        place: leagueWeeks.place,
        tier: leagueWeeks.tier,
        nextTier: leagueWeeks.nextTier,
      })
      .from(leagueWeeks)
      .where(
        and(
          eq(leagueWeeks.roll, roll),
          eq(leagueWeeks.week, addDays(week, -7)),
        ),
      ),
  ]);
  const tier = tiers.get(roll) ?? 1;
  const { rows, upFrom, safeFrom } = standings(
    scores.filter((score) => (tiers.get(score.roll) ?? 1) === tier),
    tier,
  );
  return {
    week,
    tier,
    upFrom,
    safeFrom,
    rows: await withPeople(rows),
    /** How this student's last week ended. Nothing without XP in it. */
    last: before.at(0),
  };
}

/** The first places in the department, and this student's if it is lower. */
export async function loadDepartmentLeague(roll: string, now = clock()) {
  const week = weekStartFor(todayInDhaka(now));
  const ranked = rank(await thisWeeksXp(week, SHARED_SOURCES));
  const rows = await withPeople(
    ranked.filter((row, i) => i < FIRST_PLACES || row.roll === roll),
  );
  return {
    week,
    count: ranked.length,
    own: rows.find((row) => row.roll === roll),
    first: rows.slice(0, FIRST_PLACES),
    lower: rows.slice(FIRST_PLACES),
  };
}
