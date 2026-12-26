import { getTableName, type Table } from "drizzle-orm";
import { beforeEach, expect, it, vi } from "vitest";
import { championships } from "@/db/schema";
import {
  saveQuestion,
  setQuestionState,
  showAnswer,
} from "@/lib/questions/actions";
import {
  fixQuestion,
  keepQuestion,
  openFix,
  openSolutions,
  tryQuestion,
  undoFix,
} from "@/lib/questions/community";
import { finishMock } from "@/lib/questions/mock";
import { loadMock } from "@/lib/questions/practice";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { HELD } from "./rules";

const mocks = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  /** The tables that were written to. */
  written: [] as string[],
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => ({
    studentId: "student:2408905",
    ownSeries: "24",
    isAdmin: true,
    contentSeries: ["24"],
  }),
}));
vi.mock("@/lib/student-directory", () => ({}));
vi.mock("@/lib/questions/semester", () => ({
  openCourses: async () => new Set(["Math 2227"]),
}));
vi.mock("@/lib/questions/data", async (load) => ({
  ...(await load<typeof import("@/lib/questions/data")>()),
  questionCourses: async () => [
    { code: "Math 2227", title: "Mathematics", syllabus: "" },
  ],
}));
vi.mock("@/db", () => {
  const query = (table = "", writes = false) => {
    const chain: object = new Proxy(
      {},
      {
        get: (_, name) =>
          name === "then"
            ? (done: (rows: unknown[]) => void) =>
                done(writes ? [] : (mocks.tables[table] ?? []))
            : (value: Table) => {
                if (name === "from") table = getTableName(value);
                // Only the question whether one is open joins this table.
                if (name === "innerJoin" && value === championships)
                  table = "held";
                return chain;
              },
      },
    );
    return chain;
  };
  const write = (table: Table) => {
    mocks.written.push(getTableName(table));
    return query("", true);
  };
  const db = {
    select: () => query(),
    insert: write,
    update: write,
    execute: async () => void mocks.written.push("sql"),
    transaction: (run: (tx: unknown) => unknown) => run(db),
  };
  return { getScheduleDb: () => db };
});

const id = "3f0c7d1e-1111-4222-8333-444455556666";
const other = "3f0c7d1e-1111-4222-8333-444455557777";
const question = {
  id,
  courseCode: "Math 2227",
  version: 1,
  kind: "choice",
  state: "checked",
  body: "What is it?",
  choices: ["Red", "Green", "Blue", "White"],
  answerIndex: 2,
  answerValue: null,
  tolerancePercent: null,
  unit: null,
  explanation: "Because.",
  figures: [],
};
const content = {
  kind: "choice",
  body: "What is it?",
  choices: question.choices,
  answerIndex: 1,
  explanation: "Because of the sky.",
};
const change = {
  id,
  version: 1,
  topicKey: null,
  question: content,
  figures: [],
  note: "The answer was wrong.",
};

beforeEach(() => {
  mocks.written = [];
  mocks.tables = {
    questions: [question, { ...question, id: other }],
    held: [{ id }],
    question_fixes: [{ questionId: id, version: 1 }],
  };
});

it.each([
  ["trying it", () => tryQuestion({ id, answer: "1" })],
  ["reading its solution", () => openSolutions([id])],
  ["opening the form to fix it", () => openFix(id)],
  ["fixing it", () => fixQuestion(change)],
  ["saying it is right", () => keepQuestion({ id, reply: "It is right." })],
  ["undoing a fix", () => undoFix(id)],
  ["the manager's answer", () => showAnswer(id)],
  ["retiring it", () => setQuestionState({ id, version: 1, state: "retired" })],
  [
    "editing it",
    () =>
      saveQuestion({
        ...change,
        course: "Math 2227",
        question: content,
        exams: { papers: [] },
      }),
  ],
])("refuses %s during its championship", async (_, run) => {
  expect(await run()).toMatchObject({ ok: false, error: HELD });
  expect(mocks.written).toEqual([]);
});

it("opens the other solutions of a page", async () => {
  const { data } = (await openSolutions([id, other])) as { data: unknown[][] };
  expect(data.map(([one]) => one)).toEqual([other]);
});

it("opens everything again afterwards", async () => {
  mocks.tables.held = [];
  expect(await tryQuestion({ id, answer: "2" })).toMatchObject({
    data: { right: true, answerIndex: 2 },
  });
  expect(await showAnswer(id)).toMatchObject({ data: { answerIndex: 2 } });
});

it("does not remember it from a mock test, which would tell how it went", async () => {
  mocks.tables.mock_tests = [
    {
      id,
      roll: "2408905",
      finishedAt: null,
      endsAt: new Date(),
      items: [{ id, outOf: 1, answer: "1", got: null }],
    },
  ];
  expect(await finishMock(id)).toMatchObject({ ok: true });
  expect(mocks.written).toEqual(["mock_tests"]);
});

it("sends no marks of a finished test before the championship is over", async () => {
  mocks.tables.mock_tests = [
    {
      id,
      roll: "2408905",
      title: "Quick test",
      courseCode: "Math 2227",
      finishedAt: new Date(),
      endsAt: new Date(),
      items: [{ id, outOf: 1, answer: "1", got: 0 }],
    },
  ];
  mocks.tables.questions = [
    {
      question: { ...question, papers: [], askedIn: [] },
      course: { code: "Math 2227", title: "Mathematics", syllabus: "" },
      right: null,
      saved: null,
    },
  ];
  const access = { studentId: "student:2408905" } as ScheduleAccess;
  expect(await loadMock(access, id)).toMatchObject({
    marks: null,
    questions: [{ got: null, correct: null, solution: null }],
  });
  mocks.tables.held = [];
  expect(await loadMock(access, id)).toMatchObject({
    marks: { got: 0, outOf: 1 },
    questions: [{ got: 0, correct: false }],
  });
});
