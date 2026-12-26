"use server";
import { and, eq, gte, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import {
  championshipEntries,
  championshipQuestions,
  championships,
  questions,
} from "@/db/schema";
import { clock } from "@/lib/clock";
import { rollOf, type Tx } from "@/lib/questions/change";
import { canEditContent, type ScheduleAccess } from "@/lib/schedule/access";
import { ActionError, runAction } from "@/lib/schedule/run-action";
import { optionOrder, questionOrder } from "./order";
import { findChampionship, writePaper } from "./plan";
import { endOf, GRACE, nextFriday, PAPER_SIZE, timesOf } from "./rules";
import { holdChampionship, markChampionship } from "./settle";

/** Begins the one attempt. The page then loads the questions. */
export async function startChampionship() {
  return runAction(async (access) => {
    const friday = nextFriday(clock().getTime());
    const { opensAt, closesAt } = timesOf(friday);
    const isOpen = (at: number) => at >= opensAt && at < closesAt;
    if (!isOpen(clock().getTime()))
      throw new ActionError("It is open on Friday from 8 PM to 10 PM.", true);
    const id =
      (await findChampionship(access.ownSeries, friday))?.id ??
      (await writePaper(access.ownSeries, friday));
    // Writing the paper took a moment, and that is not theirs to lose.
    const now = clock();
    if (!isOpen(now.getTime()))
      throw new ActionError("It closed at 10 PM.", true);
    await getScheduleDb()
      .insert(championshipEntries)
      .values({
        championshipId: id,
        roll: rollOf(access),
        startedAt: now,
        endsAt: new Date(endOf(now.getTime(), closesAt)),
      })
      .onConflictDoNothing();
    return undefined;
  });
}

const sent = z.object({
  day: z.iso.date(),
  /** Whose answers they are. The page may be older than who is signed in. */
  roll: z.string(),
  /** By the place in their own paper. An empty answer takes it back. */
  answers: z
    .array(z.tuple([z.int().min(1).max(PAPER_SIZE), z.string().trim().max(60)]))
    .max(PAPER_SIZE),
});
export type SentAnswers = z.input<typeof sent>;

/** Keeps answers as soon as they are given, and says what is saved now. */
export async function saveAnswers(input: SentAnswers) {
  return runAction((access) => keepAnswers(access, input, false));
}

/** Hands the paper in, with the answers that were still on their way. */
export async function submitChampionship(input: SentAnswers) {
  return runAction((access) => keepAnswers(access, input, true));
}

async function keepAnswers(
  access: ScheduleAccess,
  input: SentAnswers,
  submit: boolean,
) {
  const read = sent.safeParse(input);
  if (!read.success) throw new ActionError("That answer is too long.");
  const { day, answers } = read.data;
  const roll = rollOf(access);
  if (read.data.roll !== roll)
    throw new ActionError("Somebody else is signed in now.");
  const db = getScheduleDb();
  const [entry] = await db
    .select({
      id: championshipEntries.championshipId,
      answers: championshipEntries.answers,
      submittedAt: championshipEntries.submittedAt,
    })
    .from(championshipEntries)
    .innerJoin(
      championships,
      eq(championships.id, championshipEntries.championshipId),
    )
    .where(
      and(
        eq(championshipEntries.roll, roll),
        eq(championships.seriesCode, access.ownSeries),
        eq(championships.day, day),
      ),
    );
  if (!entry) throw new ActionError("Start the championship first.", true);
  if (entry.submittedAt)
    throw new ActionError("You have handed in your answers already.", true);
  const { id } = entry;
  const paper = await readPaper(id, roll);
  const kept = toQuestions(paper, answers);
  const now = clock();
  let all = entry.answers;
  if (submit || answers.length) {
    // One statement, so answers that arrive together are all kept.
    const [saved] = await db
      .update(championshipEntries)
      .set({
        answers: sql`jsonb_strip_nulls(${championshipEntries.answers} || ${JSON.stringify(kept)}::jsonb)`,
        ...(submit && { submittedAt: now }),
      })
      .where(
        and(
          eq(championshipEntries.championshipId, id),
          eq(championshipEntries.roll, roll),
          isNull(championshipEntries.submittedAt),
          gte(championshipEntries.endsAt, new Date(now.getTime() - GRACE)),
        ),
      )
      .returning({ answers: championshipEntries.answers });
    if (!saved) throw new ActionError("The time is up.", true);
    all = saved.answers;
  }
  return { now: now.getTime(), answers: toPlaces(paper, all) };
}

/** The questions of a paper as they stand on this student's own. */
async function readPaper(championship: string, roll: string) {
  const rows = await getScheduleDb()
    .select({ id: questions.id, choices: questions.choices })
    .from(championshipQuestions)
    .innerJoin(questions, eq(questions.id, championshipQuestions.questionId))
    .where(eq(championshipQuestions.championshipId, championship));
  return questionOrder(
    championship,
    roll,
    rows.map(({ id }) => id),
  ).map((id) => {
    const { choices } = rows.find((row) => row.id === id)!;
    return {
      id,
      options: choices && optionOrder(championship, roll, id, choices),
    };
  });
}
type OwnPaper = Awaited<ReturnType<typeof readPaper>>;

/** Turns places on their paper back into questions and options. */
function toQuestions(paper: OwnPaper, answers: [n: number, answer: string][]) {
  const kept: Record<string, string | null> = {};
  for (const [n, answer] of answers) {
    const question = paper[n - 1];
    if (!question) throw new ActionError("That question is not on your paper.");
    const { id, options } = question;
    const option = options && answer ? options[Number(answer)] : undefined;
    if (options && answer && option === undefined)
      throw new ActionError("Pick one of the four.");
    kept[id] = (option === undefined ? answer : String(option)) || null;
  }
  return kept;
}

/** The other way round. The browser never sees which question it is. */
const toPlaces = (paper: OwnPaper, answers: Record<string, string>) =>
  paper.flatMap(({ id, options }, i): [n: number, answer: string][] => {
    const answer = answers[id];
    if (!answer) return [];
    return [
      [i + 1, options ? String(options.indexOf(Number(answer))) : answer],
    ];
  });

/** Marks everyone again, because an answer was corrected since. */
export async function markAgain(id: string) {
  return runAction((access) => correct(access, id));
}

/** For a question that was wrong: everyone gets its mark. */
export async function giveEveryoneTheMark(input: {
  id: string;
  question: string;
}) {
  return runAction((access) =>
    correct(access, input.id, async (tx) => {
      const given = await tx
        .update(championshipQuestions)
        .set({ everyoneRight: true })
        .where(
          and(
            eq(championshipQuestions.championshipId, input.id),
            eq(championshipQuestions.questionId, input.question),
          ),
        )
        .returning({ position: championshipQuestions.position });
      if (!given.length) throw new ActionError("That question was not found.");
    }),
  );
}

async function correct(
  access: ScheduleAccess,
  id: string,
  change?: (tx: Tx) => Promise<void>,
) {
  const NOT_FOUND = "That championship was not found.";
  if (!z.uuid().safeParse(id).success) throw new ActionError(NOT_FOUND);
  await getScheduleDb().transaction(async (tx) => {
    const found = await holdChampionship(tx, id);
    if (!found || !canEditContent(access, found.seriesCode))
      throw new ActionError(NOT_FOUND);
    if (!found.settledAt)
      throw new ActionError("It can be corrected once it is marked.");
    await change?.(tx);
    await markChampionship(tx, id, found.closesAt);
  });
  return undefined;
}
