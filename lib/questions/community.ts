"use server";
import { and, count, eq, gte, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import {
  curriculum,
  questionFixes,
  questionReports,
  questions,
  questionSaves,
  questionTries,
} from "@/db/schema";
import { heldQuestions, refuseHeld } from "@/lib/championship/held";
import { HELD } from "@/lib/championship/rules";
import { ActionError, runAction } from "@/lib/schedule/run-action";
import {
  changeQuestion,
  columns,
  holdQuestion,
  managed,
  readQuestion,
  rollOf,
  sayDuplicate,
  STALE,
  type Tx,
} from "./change";
import { topicsOf } from "./data";
import { drawQuestion } from "./formulas";
import { isRight, MOST_READ, notANumber, readNumber } from "./marking";
import { solutionOf, type Solution } from "./practice";
import { openCourses } from "./semester";
import type { ScheduleAccess } from "@/lib/schedule/access";

const DAY = 86_400_000;
const MOST_OPEN_REPORTS = 10;
const MOST_FIXES_A_DAY = 20;

const read = <T>(schema: z.ZodType<T>, input: unknown) => {
  const result = schema.safeParse(input);
  if (!result.success) throw new ActionError(result.error.issues[0].message);
  return result.data;
};
const questionId = z.uuid("That question was not found.");

/** Only a question of their own semester, or of a course they look after. */
async function findQuestion(access: ScheduleAccess, id: string) {
  const [question] = await getScheduleDb()
    .select()
    .from(questions)
    .where(eq(questions.id, read(questionId, id)));
  if (!question) throw new ActionError("That question was not found.");
  if (!(await openCourses(access)).has(question.courseCode))
    throw new ActionError("That question is not from your semester.");
  if (question.state === "retired")
    throw new ActionError("This question was taken out of the bank.");
  return question;
}

const remember = (roll: string, questionId: string, right: boolean) =>
  getScheduleDb()
    .insert(questionTries)
    .values({ roll, questionId, right })
    .onConflictDoUpdate({
      target: [questionTries.roll, questionTries.questionId],
      set: { right, triedAt: sql`now()` },
    });

/** Marks an answer and opens the solution. A written one has no mark yet. */
export async function tryQuestion(input: {
  id: string;
  answer: string | null;
}) {
  return runAction(async (access) => {
    const question = await findQuestion(access, input.id);
    const answer = read(
      z.string().max(60, "That answer is too long.").nullable(),
      input.answer,
    );
    if (
      question.kind === "number" &&
      readNumber(answer ?? "", question.unit) === null
    )
      throw new ActionError(notANumber(question.unit));
    if (question.kind === "choice" && !/^[0-3]$/.test(answer ?? ""))
      throw new ActionError("Pick one of the four.");
    await refuseHeld(question.id);
    const right = isRight(question, answer);
    if (right !== null) await remember(rollOf(access), question.id, right);
    return { right, ...solutionOf(question) };
  });
}

/** How a written answer went, by the student's own word. */
export async function rateQuestion(input: { id: string; right: boolean }) {
  return runAction(async (access) => {
    const question = await findQuestion(access, input.id);
    if (question.kind !== "written")
      throw new ActionError("This question is marked for you.");
    await remember(rollOf(access), question.id, input.right === true);
    return undefined;
  });
}

/** Opens solutions for someone who only reads. That is not an attempt. */
export async function openSolutions(ids: string[]) {
  return runAction(async (access) => {
    const wanted = read(z.array(questionId).min(1).max(MOST_READ), ids);
    const rows = await getScheduleDb()
      .select()
      .from(questions)
      .where(inArray(questions.id, wanted));
    const open = await openCourses(access);
    const held = await heldQuestions(wanted);
    if (held.size === wanted.length) throw new ActionError(HELD);
    return rows
      .filter(
        (row) =>
          row.state !== "retired" &&
          open.has(row.courseCode) &&
          !held.has(row.id),
      )
      .map((row): [string, Solution] => [row.id, solutionOf(row)]);
  });
}

/** Keeps a question to come back to, or takes it off that list. */
export async function saveQuestion(input: { id: string; saved: boolean }) {
  return runAction(async (access) => {
    const { id } = await findQuestion(access, input.id);
    const saved = input.saved === true;
    await getScheduleDb()
      .insert(questionSaves)
      .values({ questionId: id, roll: rollOf(access), saved })
      .onConflictDoUpdate({
        target: [questionSaves.roll, questionSaves.questionId],
        set: { saved, changedAt: sql`now()` },
      });
    return undefined;
  });
}

const report = z.object({
  id: questionId,
  reason: z.enum(
    ["answer", "question", "figure", "topic", "other"],
    "Choose what is wrong.",
  ),
  note: z
    .string()
    .trim()
    .min(5, "Say what is wrong, in a few words.")
    .max(500, "Keep it under 500 letters."),
});

export async function reportQuestion(input: z.input<typeof report>) {
  return runAction(async (access) => {
    const { id, reason, note } = read(report, input);
    const roll = rollOf(access);
    await findQuestion(access, id);
    const [{ open }] = await getScheduleDb()
      .select({ open: count() })
      .from(questionReports)
      .where(
        and(eq(questionReports.roll, roll), eq(questionReports.state, "open")),
      );
    if (open >= MOST_OPEN_REPORTS)
      throw new ActionError(
        `You have ${open} reports waiting. Send more once some are answered.`,
      );
    const added = await getScheduleDb()
      .insert(questionReports)
      .values({ questionId: id, roll, reason, note })
      .onConflictDoNothing()
      .returning({ id: questionReports.id });
    if (!added.length)
      throw new ActionError("You have already reported this question.");
    return undefined;
  });
}

/** Two people have to look: the one who reports and the one who answers. */
async function openToFix(tx: Tx, id: string, roll: string) {
  const reports = await tx
    .select({ roll: questionReports.roll })
    .from(questionReports)
    .where(
      and(
        eq(questionReports.questionId, id),
        eq(questionReports.state, "open"),
      ),
    );
  if (reports.some((report) => report.roll !== roll)) return;
  throw new ActionError(
    reports.length
      ? "Someone else has to look at what you reported."
      : "Nobody is waiting for a fix here any more.",
    !reports.length,
  );
}

/** The plain texts of a reported question, for someone who will fix it. */
export async function openFix(id: string) {
  return runAction(async (access) => {
    const question = await findQuestion(access, id);
    await refuseHeld(id);
    const db = getScheduleDb();
    await db.transaction((tx) => openToFix(tx, id, rollOf(access)));
    const [course] = await db
      .select({ syllabus: curriculum.syllabus })
      .from(curriculum)
      .where(eq(curriculum.code, question.courseCode));
    return {
      version: question.version,
      topicKey: question.topicKey,
      kind: question.kind,
      body: question.body,
      choices: question.choices,
      answerIndex: question.answerIndex,
      answerValue: question.answerValue,
      tolerancePercent: question.tolerancePercent,
      unit: question.unit,
      explanation: question.explanation,
      figures: question.figures,
      drawn: drawQuestion(question),
      topics: topicsOf(course),
    };
  });
}
export type FixTexts = NonNullable<Awaited<ReturnType<typeof openFix>>["data"]>;

export async function fixQuestion(input: {
  id: string;
  version: number;
  topicKey: string | null;
  question: unknown;
  figures: unknown;
  note: string;
}) {
  return runAction(async (access) => {
    const id = read(questionId, input.id);
    const roll = rollOf(access);
    await findQuestion(access, id);
    const { question, figures } = await readQuestion(input);
    const note = read(
      z
        .string()
        .trim()
        .min(5, "Say what you changed, in a few words.")
        .max(500, "Keep the note under 500 letters."),
      input.note,
    );
    await getScheduleDb()
      .transaction(async (tx) => {
        const current = await holdQuestion(tx, id);
        if (current.version !== input.version)
          throw new ActionError(STALE, true);
        await openToFix(tx, id, roll);
        const [{ today }] = await tx
          .select({ today: count() })
          .from(questionFixes)
          .where(
            and(
              eq(questionFixes.roll, roll),
              gte(questionFixes.createdAt, new Date(Date.now() - DAY)),
            ),
          );
        if (today >= MOST_FIXES_A_DAY)
          throw new ActionError(
            "You have fixed a lot today. Thank you! Come back tomorrow.",
          );
        const topicKey = input.topicKey || null;
        if (topicKey && topicKey !== current.topicKey) {
          const [course] = await tx
            .select({ syllabus: curriculum.syllabus })
            .from(curriculum)
            .where(eq(curriculum.code, current.courseCode));
          if (!topicsOf(course).some((topic) => topic.key === topicKey))
            throw new ActionError("Choose a topic of this course.");
        }
        // Where it was asked is not theirs to change.
        await changeQuestion(
          tx,
          roll,
          current,
          {
            ...columns(question),
            askedIn: current.askedIn,
            topicKey,
            figures,
          },
          { note, answers: "all" },
        );
      })
      .catch(sayDuplicate);
    return undefined;
  });
}

/** The question was right after all. The report is answered, and pays nothing. */
export async function keepQuestion(input: { id: string; reply: string }) {
  return runAction(async (access) => {
    const id = read(questionId, input.id);
    const roll = rollOf(access);
    const reply = read(
      z
        .string()
        .trim()
        .min(10, "Say why it is right, so the other student can follow.")
        .max(500, "Keep it under 500 letters."),
      input.reply,
    );
    await findQuestion(access, id);
    await getScheduleDb().transaction(async (tx) => {
      await holdQuestion(tx, id);
      await openToFix(tx, id, roll);
      await tx
        .update(questionReports)
        .set({ state: "kept", closedBy: roll, closedAt: new Date(), reply })
        .where(
          and(
            eq(questionReports.questionId, id),
            eq(questionReports.state, "open"),
            sql`${questionReports.roll} <> ${roll}`,
          ),
        );
    });
    return undefined;
  });
}

/** Puts a question back as it was. Whoever looks after the course can. */
export async function undoFix(id: string) {
  return runAction(async (access) => {
    const fixId = read(z.uuid("That fix was not found."), id);
    await getScheduleDb().transaction(async (tx) => {
      const [found] = await tx
        .select({ questionId: questionFixes.questionId })
        .from(questionFixes)
        .where(eq(questionFixes.id, fixId));
      if (!found) throw new ActionError("That fix was not found.");
      const current = await holdQuestion(tx, found.questionId);
      if (!(await managed(access, current.courseCode, tx)))
        throw new ActionError("You can’t manage questions of this course.");
      const [fix] = await tx
        .select()
        .from(questionFixes)
        .where(eq(questionFixes.id, fixId));
      if (fix.undoneAt || fix.version !== current.version)
        throw new ActionError("This question has changed since.", true);
      await tx
        .update(questions)
        .set({
          ...fix.before,
          updatedAt: new Date(),
          version: current.version + 1,
        })
        .where(eq(questions.id, current.id));
      await tx
        .update(questionFixes)
        .set({ undoneAt: new Date(), undoneBy: rollOf(access) })
        .where(eq(questionFixes.id, fixId));
      // The mistake is still there, unless the student wrote again since.
      await tx.execute(sql`
        update question_reports r
        set state = 'open', fix_id = null, closed_by = null, closed_at = null
        where r.fix_id = ${fixId} and not exists (
          select 1 from question_reports o
          where o.question_id = r.question_id and o.roll = r.roll and o.state = 'open'
        )`);
    });
    return undefined;
  });
}

/** How a question would look, without saving it. */
export async function previewQuestion(input: {
  question: unknown;
  figures: unknown;
}) {
  return runAction(async () => {
    const { question, figures } = await readQuestion(input);
    return drawQuestion({ choices: null, ...question, figures });
  });
}
