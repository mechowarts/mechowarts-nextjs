"use server";
import { and, eq, inArray } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { questions, questionSeen } from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { ActionError, errorCode, runAction } from "@/lib/schedule/run-action";
import {
  questionCourses,
  topicsOf,
  type QuestionCourse,
  type QuestionState,
} from "./data";
import { drawFormulas, formulaIssue } from "./formulas";
import { questionInput, readRow, type QuestionInput } from "./schema";

const MOST_ROWS = 300;
const STALE =
  "Someone else changed this question. Reload the page and try again.";

const DUPLICATE = "This question is already in the bank.";

const rollOf = (access: ScheduleAccess) => access.studentId.slice(8);

type Tx = Parameters<
  Parameters<ReturnType<typeof getScheduleDb>["transaction"]>[0]
>[0];

/** The student can no longer be ranked in a championship with these. */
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
  const course = (await questionCourses(access, tx)).find(
    (c) => c.code === code,
  );
  if (!course)
    throw new ActionError("You can’t manage questions of this course.");
  return course;
}

/** Reads a question of a course this person manages, and holds it. */
async function lockQuestion(tx: Tx, access: ScheduleAccess, id: string) {
  const [question] = await tx
    .select()
    .from(questions)
    .where(eq(questions.id, id))
    .for("update");
  if (!question) throw new ActionError("That question was not found.");
  await managedCourse(access, question.courseCode, tx);
  return question;
}

function readable(question: QuestionInput) {
  const texts = [
    question.body,
    question.explanation,
    ...(question.kind === "choice" ? question.choices : []),
  ];
  return texts.map(formulaIssue).find(Boolean);
}

/** Every answer column, so changing the kind leaves nothing behind. */
function columns(question: QuestionInput) {
  const none = {
    choices: null,
    answerIndex: null,
    answerValue: null,
    tolerancePercent: null,
    unit: null,
  };
  return { ...none, ...question };
}

export async function saveQuestion(input: {
  id?: string;
  version?: number;
  course: string;
  topicKey: string | null;
  question: unknown;
}) {
  return runAction(async (access) => {
    const read = questionInput.safeParse(input.question);
    if (!read.success) throw new ActionError(read.error.issues[0].message);
    const issue = readable(read.data);
    if (issue) throw new ActionError(issue);
    const course = await managedCourse(access, input.course);
    const topicKey = input.topicKey || null;
    if (topicKey && !topicsOf(course).some((t) => t.key === topicKey))
      throw new ActionError("Choose a topic of this course.");
    await getScheduleDb()
      .transaction(async (tx) => {
        const values = { ...columns(read.data), topicKey };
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
        await tx
          .update(questions)
          .set({
            ...values,
            // A changed question needs another look.
            state: "draft",
            checkedBy: null,
            checkedAt: null,
            updatedAt: new Date(),
            version: current.version + 1,
          })
          .where(eq(questions.id, id));
        await markSeen(tx, access, [id]);
      })
      .catch((error) => {
        if (errorCode(error) === "23505") throw new ActionError(DUPLICATE);
        throw error;
      });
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
      if (current.version !== input.version) throw new ActionError(STALE, true);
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
        drawn: drawFormulas(question.explanation),
      };
    }),
  );
}
export type Answer = NonNullable<
  Awaited<ReturnType<typeof showAnswer>>["data"]
>;

const same = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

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
    const managed = new Map<
      string,
      { course: QuestionCourse; topics: Map<string, string> }
    >(
      (await questionCourses(access)).map((course) => [
        course.code,
        {
          course,
          topics: new Map(topicsOf(course).map((t) => [same(t.text), t.key])),
        },
      ]),
    );
    const read = input.rows.map((row) => readRow(row, input.course));
    const codes = read.flatMap((row) =>
      typeof row !== "string" && managed.has(row.course) ? [row.course] : [],
    );
    const inBank = new Set(
      codes.length
        ? (
            await getScheduleDb()
              .select({ code: questions.courseCode, body: questions.body })
              .from(questions)
              .where(inArray(questions.courseCode, [...new Set(codes)]))
          ).map((q) => q.code + " " + q.body)
        : [],
    );
    const inFile = new Set<string>();
    const now = Date.now();
    const good: (typeof questions.$inferInsert)[] = [];
    const problems: { row: number; problem: string }[] = [];
    read.forEach((row, i) => {
      const place =
        typeof row === "string" ? undefined : managed.get(row.course);
      const topicKey =
        typeof row !== "string" && row.topic
          ? place?.topics.get(same(row.topic))
          : null;
      const problem =
        typeof row === "string"
          ? row
          : !place
            ? `You can’t manage questions of ${row.course}.`
            : topicKey === undefined
              ? `${row.course} has no topic called “${row.topic}”.`
              : (readable(row.question) ??
                (inBank.has(row.course + " " + row.question.body)
                  ? DUPLICATE
                  : inFile.has(row.course + " " + row.question.body)
                    ? "This question is in the file twice."
                    : undefined));
      if (problem || typeof row === "string") {
        problems.push({ row: i + 1, problem: problem ?? "" });
        return;
      }
      inFile.add(row.course + " " + row.question.body);
      good.push({
        ...columns(row.question),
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
