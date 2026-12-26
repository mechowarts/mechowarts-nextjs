import "server-only";
import {
  and,
  count,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  championshipEntries,
  championshipQuestions,
  championships,
  classTests,
  courses,
  focusSessions,
  leagueWeeks,
  questions,
  semesters,
  studentBadges,
  topicXp,
  xpDaily,
} from "@/db/schema";
import { badges, type BadgeId } from "./list";
import { earnedBadges, noRecords } from "./rules";

/**
 * Gives a student the badges they have earned and don't have yet. Safe to run
 * at any time, also twice at once.
 */
export async function awardBadges(roll: string, now = new Date()) {
  const db = getScheduleDb();
  const have = await db
    .select({ badge: studentBadges.badge })
    .from(studentBadges)
    .where(eq(studentBadges.roll, roll));
  const missing = new Set<BadgeId>(
    badges
      .map(({ id }) => id)
      .filter((id) => !have.some(({ badge }) => badge === id)),
  );
  // What a student already has needs no more reading.
  const needs = (...ids: BadgeId[]) => ids.some((id) => missing.has(id));
  const [learned, theories, tests, [numbers], entries] = await Promise.all([
    needs("first-fit", "part-complete", "full-assembly", "ready-early")
      ? db
          .select({
            courseId: topicXp.courseId,
            topicKey: topicXp.topicKey,
            earnedOn: topicXp.earnedOn,
          })
          .from(topicXp)
          .where(eq(topicXp.roll, roll))
      : [],
    needs("part-complete", "full-assembly", "ready-early")
      ? theoriesOf(roll)
      : [],
    needs("ready-early") ? testsOf(roll) : [],
    needs(
      "ten-hours",
      "hundred-hours",
      "ten-steady-weeks",
      "titanium",
      "inspector",
    )
      ? numbersOf(roll, now)
      : [],
    needs("contender", "full-marks", "champion") ? entriesOf(roll) : [],
  ]);
  const earned = earnedBadges({
    ...noRecords,
    ...numbers,
    learned,
    theories,
    tests,
    entries,
  }).filter((id) => missing.has(id));
  if (earned.length)
    await db
      .insert(studentBadges)
      .values(earned.map((badge) => ({ roll, badge })))
      .onConflictDoNothing();
}

/** Every theory of the semesters this student learned something in. */
function theoriesOf(roll: string) {
  const db = getScheduleDb();
  return db
    .select({
      id: courses.id,
      semesterId: courses.semesterId,
      syllabus: courses.syllabus,
    })
    .from(courses)
    .where(
      and(
        eq(courses.type, "theory"),
        inArray(
          courses.semesterId,
          db
            .select({ id: courses.semesterId })
            .from(courses)
            .innerJoin(topicXp, eq(topicXp.courseId, courses.id))
            .where(eq(topicXp.roll, roll)),
        ),
      ),
    );
}

/** Confirmed tests a student may see, as `visibleTests` decides it. */
function testsOf(roll: string) {
  const db = getScheduleDb();
  return db
    .select({
      courseId: classTests.courseId,
      topicKeys: classTests.topicKeys,
      day: classTests.confirmedDate,
    })
    .from(classTests)
    .innerJoin(courses, eq(courses.id, classTests.courseId))
    .innerJoin(semesters, eq(semesters.id, courses.semesterId))
    .where(
      and(
        eq(classTests.state, "confirmed"),
        isNotNull(semesters.routinePublishedAt),
        or(isNotNull(semesters.testsPublishedAt), classTests.published),
        inArray(
          classTests.courseId,
          db
            .select({ id: topicXp.courseId })
            .from(topicXp)
            .where(eq(topicXp.roll, roll)),
        ),
      ),
    );
}

function numbersOf(roll: string, now: Date) {
  const db = getScheduleDb();
  return db
    .select({
      minutes: sql<number>`coalesce(sum(${focusSessions.minutes}), 0)`.mapWith(
        Number,
      ),
      // The view marks each week with four focus days once.
      steadyWeeks: db.$count(
        xpDaily,
        and(eq(xpDaily.roll, roll), eq(xpDaily.source, "steady")),
      ),
      tier: sql<number>`(${db
        .select({
          tier: sql`coalesce(max(${leagueWeeks.nextTier}), 1)`,
        })
        .from(leagueWeeks)
        .where(eq(leagueWeeks.roll, roll))})`.mapWith(Number),
      checked: db.$count(questions, eq(questions.checkedBy, roll)),
    })
    .from(focusSessions)
    .where(and(eq(focusSessions.roll, roll), lte(focusSessions.endsAt, now)));
}

/** The marked championships of a student. */
function entriesOf(roll: string) {
  const { answers, marks, place, championshipId } = championshipEntries;
  return getScheduleDb()
    .select({
      questions: count(),
      answered:
        sql<number>`count(*) filter (where ${answers} ? ${championshipQuestions.questionId}::text)`.mapWith(
          Number,
        ),
      marks,
      place,
    })
    .from(championshipEntries)
    .innerJoin(championships, eq(championships.id, championshipId))
    .innerJoin(
      championshipQuestions,
      eq(championshipQuestions.championshipId, championshipId),
    )
    .where(
      and(
        eq(championshipEntries.roll, roll),
        isNotNull(championships.settledAt),
      ),
    )
    .groupBy(championshipId, marks, place);
}

/** Every badge, with the day it was earned. Only for that student. */
export async function loadBadges(roll: string) {
  const rows = await getScheduleDb()
    .select({ badge: studentBadges.badge, at: studentBadges.earnedAt })
    .from(studentBadges)
    .where(eq(studentBadges.roll, roll));
  const dates = new Map(rows.map(({ badge, at }) => [badge, at]));
  return badges.map((badge) => ({
    ...badge,
    earnedAt: dates.get(badge.id) ?? null,
  }));
}

/** Badges a student was given after `since`, newest first. For the bell. */
export async function badgeNews(roll: string, since: Date) {
  const rows = await getScheduleDb()
    .select({ badge: studentBadges.badge, at: studentBadges.earnedAt })
    .from(studentBadges)
    .where(and(eq(studentBadges.roll, roll), gt(studentBadges.earnedAt, since)))
    .orderBy(desc(studentBadges.earnedAt));
  return rows.filter((row): row is { badge: BadgeId; at: Date } =>
    badges.some(({ id }) => id === row.badge),
  );
}
