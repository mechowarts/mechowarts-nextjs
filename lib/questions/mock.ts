"use server";
import { and, eq, gt, inArray, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import {
  mockTests,
  questions,
  questionTries,
  type MockItem,
} from "@/db/schema";
import { heldQuestions } from "@/lib/championship/held";
import { clock } from "@/lib/clock";
import { ActionError, runAction } from "@/lib/schedule/run-action";
import { rollOf, type Tx } from "./change";
import { examName, isRight } from "./marking";
import { courseQuestions, inPaper, paperId, papersOf } from "./practice";

/** Minutes for each mark, as in a semester final: 180 for 72. */
const A_MARK = 2.5;
const USUAL_MARKS = 4;
/** An answer already on its way when the time runs out still counts. */
const GRACE = 5000;

const start = z.discriminatedUnion("kind", [
  z.object({
    kind: z.enum(["quick", "written"]),
    course: z.string(),
    count: z.int().min(1).max(30),
    topics: z.array(z.string()).max(100),
  }),
  z.object({ kind: z.literal("paper"), course: z.string(), paper: z.string() }),
]);
export type MockChoice = z.input<typeof start>;

const shuffle = <T>(all: T[]) =>
  all
    .map((value) => ({ value, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ value }) => value);

export async function startMock(input: MockChoice) {
  return runAction(async (access) => {
    const read = start.safeParse(input);
    if (!read.success) throw new ActionError("Choose what to be tested on.");
    const choice = read.data;
    const roll = rollOf(access);
    const { title, topics, rows } = await courseQuestions(
      access,
      choice.course,
    );
    let chosen: string[];
    let name: string;
    if (choice.kind === "paper") {
      const paper = papersOf(rows).find((p) => paperId(p) === choice.paper);
      if (!paper) throw new ActionError("Choose a paper.");
      name = `${examName(paper.exam)} ${paper.year}`;
      chosen = inPaper(rows, choice.paper).map((row) => row.id);
    } else {
      const quick = choice.kind === "quick";
      const keys = topics
        .filter((topic) => choice.topics.includes(topic.text))
        .map((topic) => topic.key);
      const pool = rows.filter(
        (row) =>
          quick === (row.kind !== "written") &&
          (!choice.topics.length ||
            (row.topicKey !== null && keys.includes(row.topicKey))),
      );
      if (!pool.length)
        throw new ActionError(
          "There are no such questions on these topics. Choose more topics.",
        );
      // New ones first, then the ones that went wrong.
      const order = (right: boolean | null) =>
        right === null ? 0 : right ? 2 : 1;
      chosen = shuffle(pool)
        .sort((a, b) => order(a.right) - order(b.right))
        .slice(0, choice.count)
        .map((row) => row.id);
      name = quick ? "Quick test" : "Written test";
    }
    const id = await getScheduleDb().transaction(async (tx) => {
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtext(${"mock:" + roll}))`,
      );
      const [running] = await tx
        .select({ id: mockTests.id })
        .from(mockTests)
        .where(
          and(
            eq(mockTests.roll, roll),
            isNull(mockTests.finishedAt),
            gt(mockTests.endsAt, clock()),
          ),
        );
      if (running)
        throw new ActionError(
          "You are already taking a test. Finish it first, under My tests.",
        );
      const found = await tx
        .select({
          id: questions.id,
          kind: questions.kind,
          marks: questions.marks,
        })
        .from(questions)
        .where(inArray(questions.id, chosen));
      const items = chosen.flatMap((id): MockItem[] => {
        const row = found.find((question) => question.id === id);
        if (!row) return [];
        const outOf = choice.kind === "quick" ? 1 : (row.marks ?? USUAL_MARKS);
        return [{ id, outOf, answer: null, got: null }];
      });
      const marks = items.reduce((sum, item) => sum + item.outOf, 0);
      const minutes =
        choice.kind === "quick"
          ? Math.ceil(items.length * 1.5)
          : Math.min(180, Math.ceil(marks * A_MARK));
      const now = clock();
      const [mock] = await tx
        .insert(mockTests)
        .values({
          roll,
          courseCode: choice.course,
          title: name,
          items,
          startedAt: now,
          endsAt: new Date(now.getTime() + minutes * 60_000),
        })
        .returning({ id: mockTests.id });
      return mock.id;
    });
    return { id, course: title };
  });
}

async function holdMock(tx: Tx, roll: string, id: string) {
  const [mock] = z.uuid().safeParse(id).success
    ? await tx
        .select()
        .from(mockTests)
        .where(and(eq(mockTests.id, id), eq(mockTests.roll, roll)))
        .for("update")
    : [];
  if (!mock) throw new ActionError("That test was not found.");
  return mock;
}

const given = z
  .array(z.tuple([z.int().min(1), z.string().trim().max(60)]))
  .max(200);
type Given = z.input<typeof given>;

/** The test with these answers in it. An empty one takes an answer back. */
function withAnswers(mock: typeof mockTests.$inferSelect, answers: Given) {
  const read = given.safeParse(answers);
  if (!read.success) throw new ActionError("That answer is too long.");
  if (!read.data.length) return mock.items;
  if (clock().getTime() > mock.endsAt.getTime() + GRACE)
    throw new ActionError("The time is up.", true);
  const sent = new Map(read.data);
  return mock.items.map((item, i) =>
    sent.has(i + 1) ? { ...item, answer: sent.get(i + 1) || null } : item,
  );
}

/** Keeps answers as soon as they are given, and says what is saved now. */
export async function saveMockAnswers(input: { id: string; answers: Given }) {
  return runAction((access) =>
    getScheduleDb().transaction(async (tx) => {
      const mock = await holdMock(tx, rollOf(access), input.id);
      if (mock.finishedAt)
        throw new ActionError("You have finished this test already.", true);
      const items = withAnswers(mock, input.answers);
      if (items !== mock.items)
        await tx
          .update(mockTests)
          .set({ items })
          .where(eq(mockTests.id, mock.id));
      return {
        now: clock().getTime(),
        answers: items.flatMap(({ answer }, i): [number, string][] =>
          answer === null ? [] : [[i + 1, answer]],
        ),
      };
    }),
  );
}

/**
 * Marks what the computer can, with the answers that were still on their way.
 * Doing it twice changes nothing.
 */
export async function finishMock(id: string, rest: Given = []) {
  return runAction(async (access) => {
    const roll = rollOf(access);
    await getScheduleDb().transaction(async (tx) => {
      const mock = await holdMock(tx, roll, id);
      if (mock.finishedAt) return;
      const answered = withAnswers(mock, rest);
      const keys = await tx
        .select({
          id: questions.id,
          kind: questions.kind,
          answerIndex: questions.answerIndex,
          answerValue: questions.answerValue,
          tolerancePercent: questions.tolerancePercent,
          unit: questions.unit,
        })
        .from(questions)
        .where(
          inArray(
            questions.id,
            answered.map((item) => item.id),
          ),
        );
      const items = answered.map((item) => {
        const key = keys.find((key) => key.id === item.id);
        const right = key ? isRight(key, item.answer) : null;
        return right === null ? item : { ...item, got: right ? item.outOf : 0 };
      });
      await tx
        .update(mockTests)
        .set({ items, finishedAt: clock() })
        .where(eq(mockTests.id, id));
      // Only what was answered counts as tried. A question of a championship
      // that is open doesn't: "To try again" would say how it went.
      const held = await heldQuestions(
        items.map((item) => item.id),
        tx,
      );
      const tried = items.filter(
        (item) =>
          item.got !== null && item.answer !== null && !held.has(item.id),
      );
      if (tried.length)
        await tx
          .insert(questionTries)
          .values(
            tried.map((item) => ({
              roll,
              questionId: item.id,
              right: !!item.got,
            })),
          )
          .onConflictDoUpdate({
            target: [questionTries.roll, questionTries.questionId],
            set: { right: sql`excluded.right`, triedAt: sql`now()` },
          });
    });
    return undefined;
  });
}

/** The marks a student gives their own written answer. */
export async function markOwnAnswer(input: {
  id: string;
  question: string;
  got: number;
}) {
  return runAction(async (access) => {
    const roll = rollOf(access);
    await getScheduleDb().transaction(async (tx) => {
      const mock = await holdMock(tx, roll, input.id);
      const item = mock.items.find((item) => item.id === input.question);
      if (!mock.finishedAt || !item)
        throw new ActionError("Finish the test first.");
      const { got } = input;
      if (!(got >= 0 && got <= item.outOf && Number.isInteger(got * 2)))
        throw new ActionError(`Give from 0 to ${item.outOf}, in halves.`);
      const [question] = await tx
        .select({ kind: questions.kind })
        .from(questions)
        .where(eq(questions.id, item.id));
      if (question?.kind !== "written")
        throw new ActionError("This question is marked for you.");
      await tx
        .update(mockTests)
        .set({
          items: mock.items.map((other) =>
            other === item ? { ...other, got } : other,
          ),
        })
        .where(eq(mockTests.id, mock.id));
      const right = got >= item.outOf / 2;
      await tx
        .insert(questionTries)
        .values({ roll, questionId: item.id, right })
        .onConflictDoUpdate({
          target: [questionTries.roll, questionTries.questionId],
          set: { right, triedAt: sql`now()` },
        });
    });
    return undefined;
  });
}
