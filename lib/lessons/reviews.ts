import "server-only";
import { and, countDistinct, eq, max, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { lessonReviews, lessonSteps } from "@/db/schema";
import { addDays, todayInDhaka } from "@/lib/schedule/dates";
import { lessons, STEPS } from "./lessons";

/** What a round pays. The view `xp_daily` agrees with it. */
const REVIEW_XP = 5;
/** Days until each round: after finishing the lesson, then after the last one. */
const WAITS = [3, 10, 30];

/** A finished lesson. Its days are those of Dhaka. */
export type Finished = {
  lesson: string;
  /** The day of its last step. */
  on: string;
  /** The last round that was done, and its day. */
  round: number | null;
  last: string | null;
};

/** The next round and its day. There is none after the last. */
export function nextRound({ on, round, last }: Omit<Finished, "lesson">) {
  const done = round ?? 0;
  return done < WAITS.length
    ? { round: done + 1, due: addDays(last ?? on, WAITS[done]) }
    : undefined;
}

/**
 * What is due today, the longest waiting first. A lesson is in it once, however
 * long it waited, because the next round only counts from the day of this one.
 */
export function dueOn(today: string, finished: Finished[]) {
  const known = new Map(finished.map((one) => [one.lesson, one]));
  return lessons
    .flatMap((lesson) => {
      const one = known.get(lesson.id);
      const next = one && nextRound(one);
      return next && next.due <= today ? [{ lesson, ...next }] : [];
    })
    .toSorted((a, b) => a.due.localeCompare(b.due));
}

/** The lessons a student has finished, or one of them. */
const loadFinished = (roll: string, lesson?: string): Promise<Finished[]> =>
  getScheduleDb()
    .select({
      lesson: lessonSteps.lesson,
      on: sql<string>`max(${lessonSteps.earnedOn})`,
      round: max(lessonReviews.round),
      last: max(lessonReviews.doneOn),
    })
    .from(lessonSteps)
    .leftJoin(
      lessonReviews,
      and(
        eq(lessonReviews.roll, lessonSteps.roll),
        eq(lessonReviews.lesson, lessonSteps.lesson),
      ),
    )
    .where(
      and(
        eq(lessonSteps.roll, roll),
        lesson ? eq(lessonSteps.lesson, lesson) : undefined,
      ),
    )
    .groupBy(lessonSteps.lesson)
    .having(eq(countDistinct(lessonSteps.step), STEPS.length));

/** The lessons to go over again, and the day each of them became due. */
export const dueLessons = async (roll: string, now = new Date()) =>
  dueOn(todayInDhaka(now), await loadFinished(roll));

/**
 * Saves the round that is due. Says what it paid and the day of the next one,
 * or nothing when the lesson is not due.
 */
export async function saveReview(
  roll: string,
  lesson: string,
  now = new Date(),
) {
  const today = todayInDhaka(now);
  const [finished] = await loadFinished(roll, lesson);
  const next = finished && nextRound(finished);
  // Saved a moment ago: the button was pressed twice, or the answer got lost.
  if (finished?.last === today) return { xp: 0, back: next?.due };
  if (!next || next.due > today) return;
  const { round } = next;
  const added = await getScheduleDb()
    .insert(lessonReviews)
    .values({ roll, lesson, round, doneOn: today })
    .onConflictDoNothing()
    .returning({ round: lessonReviews.round });
  return {
    xp: added.length ? REVIEW_XP : 0,
    back: nextRound({ ...finished, round, last: today })?.due,
  };
}
