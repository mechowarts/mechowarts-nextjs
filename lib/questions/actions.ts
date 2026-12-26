"use server";
import { and, eq, inArray } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { questionReports, questions, questionSeen } from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { ActionError, runAction } from "@/lib/schedule/run-action";
import {
  CHANGED,
  changeQuestion,
  columns,
  holdQuestion,
  managed,
  picturesIn,
  readable,
  readQuestion,
  rollOf,
  sayDuplicate,
  STALE,
  type Tx,
} from "./change";
import { questionCourses, topicsOf, type QuestionState } from "./data";
import { drawQuestion } from "./formulas";
import { TAKEN_OUT } from "./marking";
import {
  examsInput,
  readRow,
  sameText,
  startOf,
  type ExamsInput,
} from "./schema";

const MOST_ROWS = 300;

/** Remembers who has looked at the answer. */
function markSeen(
  db: Pick<Tx, "insert">,
  access: ScheduleAccess,
  ids: string[],
) {
  const roll = rollOf(access);
  return db
    .insert(questionSeen)
    .values(ids.map((questionId) => ({ questionId, roll })))
    .onConflictDoNothing();
}

async function managedCourse(access: ScheduleAccess, code: string, tx?: Tx) {
  const course = await managed(access, code, tx);
  if (!course)
    throw new ActionError("You can’t manage questions of this course.");
  return course;
}

/** Reads a question of a course this person manages, and holds it. */
async function lockQuestion(tx: Tx, access: ScheduleAccess, id: string) {
  const question = await holdQuestion(tx, id);
  await managedCourse(access, question.courseCode, tx);
  return question;
}

const place = (code: string, body: string) => code + " " + sameText(body);

/** The questions of some courses, to find the same one again by its text. */
async function inBank(codes: string[]) {
  if (!codes.length) return new Map<string, string>();
  const rows = await getScheduleDb()
    .select({
      id: questions.id,
      code: questions.courseCode,
      body: questions.body,
    })
    .from(questions)
    .where(inArray(questions.courseCode, codes));
  return new Map(rows.map((q) => [place(q.code, q.body), q.id]));
}

/**
 * Adds a question, or changes one. A new one that is in the bank already is
 * not added: `twin` is the one that is there.
 */
export async function saveQuestion(input: {
  id?: string;
  version?: number;
  course: string;
  topicKey: string | null;
  question: unknown;
  exams: ExamsInput;
  figures?: unknown;
  /** The reports that this change answers. The others stay open. */
  answers?: string[];
}) {
  return runAction(async (access) => {
    const { question, figures } = await readQuestion(input);
    const exams = examsInput.safeParse(input.exams);
    if (!exams.success) throw new ActionError(exams.error.issues[0].message);
    const course = await managedCourse(access, input.course);
    const topicKey = input.topicKey || null;
    if (topicKey && !topicsOf(course).some((t) => t.key === topicKey))
      throw new ActionError("Choose a topic of this course.");
    if (!input.id) {
      const twin = (await inBank([course.code])).get(
        place(course.code, question.body),
      );
      if (twin) return { twin };
    }
    await getScheduleDb()
      .transaction(async (tx) => {
        const values = {
          ...columns(question),
          ...exams.data,
          topicKey,
          figures,
        };
        const id = input.id;
        if (!id) {
          const [row] = await tx
            .insert(questions)
            .values({
              ...values,
              courseCode: course.code,
              writtenBy: rollOf(access),
            })
            .returning({ id: questions.id });
          await markSeen(tx, access, [row.id]);
          return;
        }
        const current = await lockQuestion(tx, access, id);
        if (
          current.version !== input.version ||
          current.courseCode !== course.code
        )
          throw new ActionError(STALE, true);
        await changeQuestion(tx, rollOf(access), current, values, {
          answers: Array.isArray(input.answers) ? input.answers : [],
        });
        await markSeen(tx, access, [id]);
      })
      .catch(sayDuplicate);
    return undefined;
  });
}

export async function setQuestionState(input: {
  id: string;
  version: number;
  state: QuestionState;
}) {
  return runAction(async (access) => {
    if (!["draft", "checked", "retired"].includes(input.state))
      throw new ActionError("Choose draft, checked or retired.");
    await getScheduleDb().transaction(async (tx) => {
      const current = await lockQuestion(tx, access, input.id);
      if (current.version !== input.version)
        throw new ActionError(CHANGED, true);
      const checked = input.state === "checked";
      if (checked) {
        const [seen] = await tx
          .select({ roll: questionSeen.roll })
          .from(questionSeen)
          .where(
            and(
              eq(questionSeen.questionId, input.id),
              eq(questionSeen.roll, rollOf(access)),
            ),
          );
        if (!seen) throw new ActionError("Look at the answer first.");
      }
      await tx
        .update(questions)
        .set({
          state: input.state,
          checkedBy: checked ? rollOf(access) : null,
          checkedAt: checked ? new Date() : null,
          updatedAt: new Date(),
          version: current.version + 1,
        })
        .where(eq(questions.id, input.id));
      // Nobody can fix it any more, so whoever reported it hears that.
      if (input.state === "retired")
        await tx
          .update(questionReports)
          .set({
            state: "kept",
            reply: TAKEN_OUT,
            closedBy: rollOf(access),
            closedAt: new Date(),
          })
          .where(
            and(
              eq(questionReports.questionId, input.id),
              eq(questionReports.state, "open"),
            ),
          );
    });
    return undefined;
  });
}

/** The answer, and the plain texts for editing. Opening it is written down. */
export async function showAnswer(id: string) {
  return runAction(async (access) =>
    getScheduleDb().transaction(async (tx) => {
      const question = await lockQuestion(tx, access, id);
      await markSeen(tx, access, [id]);
      return {
        version: question.version,
        state: question.state,
        topicKey: question.topicKey,
        kind: question.kind,
        body: question.body,
        choices: question.choices,
        answerIndex: question.answerIndex,
        answerValue: question.answerValue,
        tolerancePercent: question.tolerancePercent,
        unit: question.unit,
        explanation: question.explanation,
        askedIn: question.askedIn,
        papers: question.papers,
        marks: question.marks,
        figures: question.figures,
        drawn: drawQuestion(question),
      };
    }),
  );
}
export type Answer = NonNullable<
  Awaited<ReturnType<typeof showAnswer>>["data"]
>;

/** A row that is left out, and the question in the bank it is the same as. */
export type ImportProblem = {
  row: number;
  text: string;
  problem: string;
  twin?: string;
};

/** Says what a file would add, and adds the good rows when `save` is set. */
export async function importQuestions(input: {
  course: string;
  rows: unknown;
  save: boolean;
}) {
  return runAction(async (access) => {
    if (!Array.isArray(input.rows) || !input.rows.length)
      throw new ActionError("There are no questions in this file.");
    if (input.rows.length > MOST_ROWS)
      throw new ActionError(`Import at most ${MOST_ROWS} questions at a time.`);
    /** The topics of every course they look after, by name. */
    const managed = new Map(
      (await questionCourses(access)).map((course) => [
        course.code,
        new Map(topicsOf(course).map((t) => [sameText(t.text), t.key])),
      ]),
    );
    const read = input.rows.map((row) => readRow(row, input.course));
    const codes = read.flatMap((row) =>
      typeof row !== "string" && managed.has(row.course) ? [row.course] : [],
    );
    const bank = await inBank([...new Set(codes)]);
    const inFile = new Map<string, number>();
    const now = Date.now();
    const good: (typeof questions.$inferInsert)[] = [];
    const problems: ImportProblem[] = [];
    read.forEach((row, i) => {
      const leaveOut = (problem: string, twin?: string) =>
        problems.push({
          row: i + 1,
          text: startOf((input.rows as unknown[])[i]),
          problem,
          twin,
        });
      if (typeof row === "string") return leaveOut(row);
      const topics = managed.get(row.course);
      if (!topics)
        return leaveOut(`You can’t manage questions of ${row.course}.`);
      const topicKey = row.topic ? topics.get(sameText(row.topic)) : null;
      if (topicKey === undefined)
        return leaveOut(`${row.course} has no topic called “${row.topic}”.`);
      const issue = readable(row.question);
      if (issue) return leaveOut(issue);
      const [picture] = picturesIn(row.question);
      if (picture)
        return leaveOut(
          `Its picture {{${picture}}} can’t come with a file. Add this question by hand.`,
        );
      const key = place(row.course, row.question.body);
      const twin = bank.get(key);
      if (twin) return leaveOut("This question is already in the bank.", twin);
      const earlier = inFile.get(key);
      if (earlier)
        return leaveOut(`This is the same question as No. ${earlier}.`);
      inFile.set(key, i + 1);
      good.push({
        ...columns(row.question),
        marks: row.marks,
        papers: row.papers,
        topicKey,
        courseCode: row.course,
        writtenBy: rollOf(access),
        // The list shows the newest first, so this keeps the file's order.
        createdAt: new Date(now - i),
      });
    });
    if (input.save && good.length)
      await getScheduleDb().transaction(async (tx) => {
        const added = await tx
          .insert(questions)
          .values(good)
          .onConflictDoNothing()
          .returning({ id: questions.id });
        if (added.length)
          await markSeen(
            tx,
            access,
            added.map((row) => row.id),
          );
      });
    return { good: good.length, problems };
  });
}
