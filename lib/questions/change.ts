import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  questionFigures,
  questionFixes,
  questionReports,
  questions,
  type Figure,
  type QuestionContent,
} from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { ActionError, errorCode } from "@/lib/schedule/run-action";
import { questionCourses } from "./data";
import { figuresIn, formulaIssue } from "./formulas";
import { figureList, questionInput, type QuestionInput } from "./schema";

export type Tx = Parameters<
  Parameters<ReturnType<typeof getScheduleDb>["transaction"]>[0]
>[0];
type Question = typeof questions.$inferSelect;

export const STALE =
  "Someone else changed this question. Reload the page and try again.";
export const DUPLICATE = "This question is already in the bank.";

export const rollOf = (access: ScheduleAccess) => access.studentId.slice(8);

/** The course, if this person looks after its questions. */
export async function managed(access: ScheduleAccess, code: string, tx?: Tx) {
  return (await questionCourses(access, tx)).find((c) => c.code === code);
}

/** Reads a question and holds it until the transaction ends. */
export async function holdQuestion(tx: Tx, id: string) {
  const [question] = await tx
    .select()
    .from(questions)
    .where(eq(questions.id, id))
    .for("update");
  if (!question) throw new ActionError("That question was not found.");
  return question;
}

const texts = (question: QuestionInput) => [
  question.body,
  question.explanation,
  ...(question.kind === "choice" ? question.choices : []),
];

export const readable = (question: QuestionInput) =>
  texts(question).map(formulaIssue).find(Boolean);

/** Every answer column, so changing the kind leaves nothing behind. */
export function columns(question: QuestionInput) {
  const none = {
    choices: null,
    answerIndex: null,
    answerValue: null,
    tolerancePercent: null,
    unit: null,
  };
  return { ...none, ...question };
}

/** Checks what a person wrote, and the pictures it shows. */
export async function readQuestion(input: {
  question: unknown;
  figures?: unknown;
}) {
  const read = questionInput.safeParse(input.question);
  if (!read.success) throw new ActionError(read.error.issues[0].message);
  const issue = readable(read.data);
  if (issue) throw new ActionError(issue);
  const sent = figureList.safeParse(input.figures ?? []);
  if (!sent.success) throw new ActionError(sent.error.issues[0].message);
  const names = new Set(texts(read.data).flatMap(figuresIn));
  const figures = [...names].map((name) => {
    const figure = sent.data.find((f) => f.name === name);
    if (!figure)
      throw new ActionError(`There is no picture called {{${name}}}.`);
    return figure;
  });
  await checkFigures(figures);
  return { question: read.data, figures };
}

async function checkFigures(figures: Figure[]) {
  if (!figures.length) return;
  const ids = [...new Set(figures.map((f) => f.id))];
  const found = await getScheduleDb()
    .select({ id: questionFigures.id })
    .from(questionFigures)
    .where(inArray(questionFigures.id, ids));
  if (found.length !== ids.length)
    throw new ActionError("A picture is missing. Add it again.");
}

export function contentOf(row: QuestionContent): QuestionContent {
  return {
    topicKey: row.topicKey,
    kind: row.kind,
    body: row.body,
    choices: row.choices,
    answerIndex: row.answerIndex,
    answerValue: row.answerValue,
    tolerancePercent: row.tolerancePercent,
    unit: row.unit,
    explanation: row.explanation,
    figures: row.figures,
  };
}

/** The database can hand back the keys of a figure in another order. */
function print(content: QuestionContent) {
  const { figures, ...rest } = contentOf(content);
  return JSON.stringify([rest, figures.map((f) => [f.name, f.id, f.alt])]);
}

/** Changes a question, keeps what it was, and answers the reports about it. */
export async function changeQuestion(
  tx: Tx,
  roll: string,
  current: Question,
  next: QuestionContent & { askedIn?: number[] },
  note: string | null,
) {
  const before = contentOf(current);
  const years =
    next.askedIn && next.askedIn.join() !== current.askedIn.join()
      ? next.askedIn
      : undefined;
  if (print(before) === print(next) && !years)
    throw new ActionError("Nothing has changed yet.");
  const reports = await tx
    .select({ id: questionReports.id, roll: questionReports.roll })
    .from(questionReports)
    .where(
      and(
        eq(questionReports.questionId, current.id),
        eq(questionReports.state, "open"),
      ),
    );
  const version = current.version + 1;
  await tx
    .update(questions)
    .set({
      ...contentOf(next),
      ...(years && { askedIn: years }),
      // A changed question needs another look.
      state: "draft",
      checkedBy: null,
      checkedAt: null,
      updatedAt: new Date(),
      version,
    })
    .where(eq(questions.id, current.id));
  const [fix] = await tx
    .insert(questionFixes)
    .values({
      questionId: current.id,
      roll,
      version,
      before,
      note,
      earns: reports.some((report) => report.roll !== roll),
    })
    .returning({ id: questionFixes.id });
  if (reports.length)
    await tx
      .update(questionReports)
      .set({
        state: "fixed",
        fixId: fix.id,
        closedBy: roll,
        closedAt: new Date(),
      })
      .where(
        inArray(
          questionReports.id,
          reports.map((report) => report.id),
        ),
      );
}

/** Says so when the same question is already in the course. */
export function sayDuplicate(error: unknown): never {
  if (errorCode(error) === "23505") throw new ActionError(DUPLICATE);
  throw error;
}
