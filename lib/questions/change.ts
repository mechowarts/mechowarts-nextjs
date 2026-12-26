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
import { refuseHeld } from "@/lib/championship/held";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { ActionError, errorCode } from "@/lib/schedule/run-action";
import { questionCourses } from "./data";
import { figuresIn, formulaIssue } from "./formulas";
import { examsOf } from "./marking";
import { figureList, questionInput, type QuestionInput } from "./schema";

export type Tx = Parameters<
  Parameters<ReturnType<typeof getScheduleDb>["transaction"]>[0]
>[0];
type Question = typeof questions.$inferSelect;

export const CHANGED = "Somebody changed this question meanwhile.";
export const STALE =
  CHANGED +
  " What you typed is still here. Load the latest, check it and save again.";
export const DUPLICATE = "This question is already in the bank.";

export const rollOf = (access: ScheduleAccess) => access.studentId.slice(8);

/** The course, if this person looks after its questions. */
export async function managed(access: ScheduleAccess, code: string, tx?: Tx) {
  return (await questionCourses(access, tx)).find((c) => c.code === code);
}

/**
 * Reads a question and holds it until the transaction ends. Not while it is in
 * a championship: nobody changes it or sees its answer then.
 */
export async function holdQuestion(tx: Tx, id: string) {
  const [question] = await tx
    .select()
    .from(questions)
    .where(eq(questions.id, id))
    .for("update");
  if (!question) throw new ActionError("That question was not found.");
  await refuseHeld(id, tx);
  return question;
}

const texts = (question: QuestionInput) => [
  question.body,
  question.explanation,
  ...(question.kind === "choice" ? question.choices : []),
];

export const readable = (question: QuestionInput) =>
  texts(question).map(formulaIssue).find(Boolean);

/** The names of the pictures its texts show. */
export const picturesIn = (question: QuestionInput) => [
  ...new Set(texts(question).flatMap(figuresIn)),
];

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
  const figures = picturesIn(read.data).map((name) => {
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
    askedIn: row.askedIn,
    papers: row.papers,
    marks: row.marks,
  };
}

/**
 * The database can hand back the keys of an object in another order, and the
 * form shows the exams newest first.
 */
function print(content: QuestionContent) {
  const { figures, papers, ...rest } = contentOf(content);
  return JSON.stringify([
    rest,
    figures.map((f) => [f.name, f.id, f.alt]),
    papers && examsOf({ papers }).map((p) => [p.year, p.exam, p.part]),
  ]);
}

/**
 * Changes a question and keeps what it was. Only the reports in `answers` are
 * closed, so nobody answers one they never saw.
 */
export async function changeQuestion(
  tx: Tx,
  roll: string,
  current: Question,
  next: QuestionContent,
  { note = null, answers }: { note?: string | null; answers: string[] | "all" },
) {
  const before = contentOf(current);
  const after = contentOf({ ...before, ...next });
  if (print(before) === print(after))
    throw new ActionError("Nothing has changed yet.");
  const open = await tx
    .select({ id: questionReports.id, roll: questionReports.roll })
    .from(questionReports)
    .where(
      and(
        eq(questionReports.questionId, current.id),
        eq(questionReports.state, "open"),
      ),
    );
  const reports =
    answers === "all"
      ? open
      : open.filter((report) => answers.includes(report.id));
  const version = current.version + 1;
  await tx
    .update(questions)
    .set({
      ...after,
      // A changed question needs another look, but a retired one stays out.
      state: current.state === "retired" ? "retired" : "draft",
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
