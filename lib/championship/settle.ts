import "server-only";
import { and, asc, eq, isNull, lt, lte, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  championshipEntries,
  championshipQuestions,
  championships,
  questions,
  questionTries,
} from "@/db/schema";
import { clock } from "@/lib/clock";
import { settleLeagues } from "@/lib/leagues/data";
import type { Tx } from "@/lib/questions/change";
import { hasMark, markEntries } from "./marks";
import { GRACE } from "./rules";

/**
 * Finishes everything of a series that is over: championships first, then
 * league weeks, because Friday's XP belongs to the week that ends that night.
 * Safe to run at any time, also twice at once.
 */
export async function settleDue(series: string, now = clock()) {
  await settleChampionships(series, now);
  await settleLeagues(series, now);
}

async function settleChampionships(series: string, now: Date) {
  const db = getScheduleDb();
  const due = await db
    .select({ id: championships.id })
    .from(championships)
    .where(
      and(
        eq(championships.seriesCode, series),
        isNull(championships.settledAt),
        // The last answers may still be on their way.
        lt(championships.closesAt, new Date(now.getTime() - GRACE)),
      ),
    )
    .orderBy(asc(championships.day));
  for (const { id } of due)
    await db.transaction(async (tx) => {
      const { settledAt, closesAt } = await holdChampionship(tx, id);
      // Another visit may have marked it while this one waited.
      if (settledAt) return;
      await markChampionship(tx, id, closesAt);
      await tx
        .update(championships)
        .set({ settledAt: now })
        .where(eq(championships.id, id));
    });
}

/** Reads a championship and holds it until the transaction ends. */
export async function holdChampionship(tx: Tx, id: string) {
  const [row] = await tx
    .select({
      seriesCode: championships.seriesCode,
      closesAt: championships.closesAt,
      settledAt: championships.settledAt,
    })
    .from(championships)
    .where(eq(championships.id, id))
    .for("update");
  return row;
}

/**
 * Marks every answer, now or again after a correction. XP never goes down, and
 * a league week that is closed stays as it is.
 */
export async function markChampionship(tx: Tx, id: string, closesAt: Date) {
  const paper = await tx
    .select({
      id: questions.id,
      kind: questions.kind,
      answerIndex: questions.answerIndex,
      answerValue: questions.answerValue,
      tolerancePercent: questions.tolerancePercent,
      unit: questions.unit,
      everyoneRight: championshipQuestions.everyoneRight,
    })
    .from(championshipQuestions)
    .innerJoin(questions, eq(questions.id, championshipQuestions.questionId))
    .where(eq(championshipQuestions.championshipId, id));
  const entries = await tx
    .select({
      roll: championshipEntries.roll,
      answers: championshipEntries.answers,
    })
    .from(championshipEntries)
    .where(eq(championshipEntries.championshipId, id));
  await tx.execute(sql`
    update championship_entries e
    set marks = r.marks, place = r.place, xp = greatest(e.xp, r.xp)
    from jsonb_to_recordset(${JSON.stringify(markEntries(paper, entries))}::jsonb)
      as r(roll varchar, marks int, place int, xp int)
    where e.championship_id = ${id} and e.roll = r.roll`);
  // A version that is newer than this one means the answer may have changed.
  await tx.execute(sql`
    update championship_questions p set version = q.version
    from questions q where q.id = p.question_id and p.championship_id = ${id}`);
  // Wrong answers wait under "To try again", as after a mock test. Someone who
  // has tried the question again since keeps how that went.
  const tries = entries.flatMap(({ roll, answers }) =>
    paper
      .filter((question) => answers[question.id])
      .map((question) => ({
        roll,
        questionId: question.id,
        right: hasMark(question, answers),
        triedAt: closesAt,
      })),
  );
  if (tries.length)
    await tx
      .insert(questionTries)
      .values(tries)
      .onConflictDoUpdate({
        target: [questionTries.roll, questionTries.questionId],
        set: { right: sql`excluded.right`, triedAt: closesAt },
        setWhere: lte(questionTries.triedAt, closesAt),
      });
}
