import { getTableName, type Table } from "drizzle-orm";
import { beforeEach, expect, it, vi } from "vitest";
import { openSolutions, reportQuestion, tryQuestion } from "./community";
import { finishMock, saveMockAnswers } from "./mock";

type Row = Record<string, unknown>;
const mocks = vi.hoisted(() => ({
  now: 0,
  tables: {} as Record<string, Record<string, unknown>[]>,
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/clock", () => ({ clock: () => new Date(mocks.now) }));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => ({ studentId: "student:2408905" }),
}));
vi.mock("@/lib/student-directory", () => ({}));
vi.mock("@/lib/championship/held", () => ({
  heldQuestions: async () => new Set(),
}));
vi.mock("./semester", () => ({
  openCourses: async () => new Set(["Math 2227"]),
}));
/** A database with one test in it, which a change is written to. */
vi.mock("@/db", () => {
  const query = (table = "") => {
    const chain: object = new Proxy(
      {},
      {
        get: (_, name) =>
          name === "then"
            ? (done: (rows: Row[]) => void) => done(mocks.tables[table] ?? [])
            : (value: never) => {
                if (name === "from") table = getTableName(value as Table);
                if (name === "set")
                  Object.assign(mocks.tables[table][0], value);
                return chain;
              },
      },
    );
    return chain;
  };
  const db = {
    select: () => query(),
    update: (table: Table) => query(getTableName(table)),
    insert: () => query(),
    transaction: (run: (tx: unknown) => unknown) => run(db),
  };
  return { getScheduleDb: () => db };
});

const id = "3f0c7d1e-1111-4222-8333-444455556666";
const question = {
  id: "q1",
  courseCode: "Math 2227",
  state: "checked",
  kind: "choice",
  answerIndex: 2,
};
const answers = () =>
  (mocks.tables.mock_tests[0].items as Row[]).map(({ answer }) => answer);

beforeEach(() => {
  mocks.now = 0;
  mocks.tables = {
    mock_tests: [
      {
        id,
        finishedAt: null,
        endsAt: new Date(60_000),
        items: ["q1", "q2"].map((id) => ({
          id,
          outOf: 1,
          answer: null,
          got: null,
        })),
      },
    ],
    questions: [question],
  };
});

it("keeps answers by their place, and says everything it has", async () => {
  await saveMockAnswers({ id, answers: [[1, " 2 "]] });
  await saveMockAnswers({ id, answers: [[2, "5"]] });
  expect(await saveMockAnswers({ id, answers: [] })).toEqual({
    ok: true,
    data: {
      now: 0,
      answers: [
        [1, "2"],
        [2, "5"],
      ],
    },
  });
  // Only spaces take an answer back.
  await saveMockAnswers({ id, answers: [[2, "  "]] });
  expect(answers()).toEqual(["2", null]);
});

it("takes answers until just after the time, and then says why not", async () => {
  mocks.now = 63_000;
  expect(await saveMockAnswers({ id, answers: [[1, "2"]] })).toMatchObject({
    ok: true,
  });
  mocks.now = 70_000;
  expect(await saveMockAnswers({ id, answers: [[1, "0"]] })).toMatchObject({
    error: "The time is up.",
    stale: true,
  });
  expect(answers()).toEqual(["2", null]);
});

it("finishes with the answers that were still on their way", async () => {
  expect(await finishMock(id, [[1, "2"]])).toMatchObject({ ok: true });
  expect(mocks.tables.mock_tests[0].items).toMatchObject([
    { answer: "2", got: 1 },
    { answer: null, got: null },
  ]);
  expect(await saveMockAnswers({ id, answers: [[1, "0"]] })).toMatchObject({
    error: "You have finished this test already.",
    stale: true,
  });
});

it("leaves a question alone that was taken out of the bank", async () => {
  mocks.tables.questions = [{ ...question, id, state: "retired" }];
  const error = "This question was taken out of the bank.";
  expect(await tryQuestion({ id, answer: "2" })).toMatchObject({ error });
  expect(
    await reportQuestion({ id, reason: "answer", note: "It is C." }),
  ).toMatchObject({ error });
  expect(await openSolutions([id])).toMatchObject({ data: [] });
});
