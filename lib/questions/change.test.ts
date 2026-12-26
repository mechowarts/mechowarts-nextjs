import { beforeEach, expect, it, vi } from "vitest";
import {
  questionFixes,
  questionReports,
  questions,
  type PaperRef,
} from "@/db/schema";
import { importQuestions, saveQuestion, setQuestionState } from "./actions";
import { fixQuestion, reportQuestion, undoFix } from "./community";
import { TAKEN_OUT } from "./marking";

const mocks = vi.hoisted(() => ({
  rows: new Map<unknown, unknown[]>(),
  sets: [] as [unknown, Record<string, unknown>][],
  adds: [] as [unknown, unknown][],
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/schedule/access", () => ({}));
vi.mock("@/lib/student-directory", () => ({}));
vi.mock("@/lib/championship/held", () => ({
  heldQuestions: async () => new Set(),
  refuseHeld: async () => {},
}));
vi.mock("./semester", () => ({
  openCourses: async () => new Set(["EEE 2297"]),
  practiceLevel: async () => "2-2",
}));
vi.mock("./data", async (load) => ({
  ...(await load<typeof import("./data")>()),
  questionCourses: async () => [
    { code: "EEE 2297", title: "Signals", level: "2-2", syllabus: "" },
  ],
}));
vi.mock("@/lib/schedule/run-action", () => {
  class ActionError extends Error {}
  return {
    ActionError,
    errorCode: () => undefined,
    runAction: async (run: (access: unknown) => Promise<unknown>) => {
      try {
        return { ok: true, data: await run({ studentId: "student:2408904" }) };
      } catch (error) {
        return { ok: false, error: (error as Error).message };
      }
    },
  };
});
// A query gives the rows of its table, and what is written is remembered.
vi.mock("@/db", () => {
  const chain = (rows: () => unknown[]): object =>
    new Proxy(
      {},
      {
        get: (_, name) =>
          name === "then"
            ? (done: (rows: unknown[]) => void) => done(rows())
            : () => chain(rows),
      },
    );
  const db = {
    select: () => ({
      from: (table: unknown) => chain(() => mocks.rows.get(table) ?? []),
    }),
    update: (table: unknown) => ({
      set: (values: Record<string, unknown>) => {
        mocks.sets.push([table, values]);
        return chain(() => []);
      },
    }),
    insert: (table: unknown) => ({
      values: (values: unknown) => {
        mocks.adds.push([table, values]);
        return chain(() => [{ id: "new" }]);
      },
    }),
    execute: async () => {},
    transaction: (run: (tx: unknown) => Promise<unknown>) => run(db),
  };
  return { getScheduleDb: () => db };
});

const id = "3f0c7d1e-1111-4222-8333-444455556666";
const stored = {
  id,
  courseCode: "EEE 2297",
  topicKey: null,
  kind: "written",
  body: "Why is it laminated?",
  choices: null,
  answerIndex: null,
  answerValue: null,
  tolerancePercent: null,
  unit: null,
  explanation: "Eddy currents.",
  figures: [],
  askedIn: [2019],
  papers: [{ year: 2019, exam: "final", part: "6(b)" }],
  marks: 4,
  state: "draft",
  version: 3,
};
const texts = {
  kind: "written",
  body: stored.body,
  explanation: stored.explanation,
};
const exams = { papers: stored.papers as PaperRef[], marks: 4 };
const save = (question: object, more: object = {}) =>
  saveQuestion({
    id,
    version: 3,
    course: "EEE 2297",
    topicKey: null,
    question: { ...texts, ...question },
    exams,
    ...more,
  });
const written = (table: unknown) =>
  mocks.sets.filter(([at]) => at === table).map(([, values]) => values);
const added = (table: unknown) =>
  mocks.adds.filter(([at]) => at === table).map(([, values]) => values);

beforeEach(() => {
  mocks.sets.length = 0;
  mocks.adds.length = 0;
  mocks.rows.clear();
  mocks.rows.set(questions, [stored]);
});

it("leaves a report open unless the change answers it", async () => {
  mocks.rows.set(questionReports, [
    { id: "seen", roll: "2408901" },
    { id: "later", roll: "2408902" },
  ]);
  expect(await save({ explanation: "Less loss." })).toMatchObject({ ok: true });
  expect(written(questionReports)).toEqual([]);
  expect(added(questionFixes)).toMatchObject([{ earns: false, note: null }]);

  await save({ explanation: "Less loss." }, { answers: ["seen"] });
  expect(written(questionReports)).toMatchObject([
    { state: "fixed", closedBy: "2408904" },
  ]);
  expect(added(questionFixes)[1]).toMatchObject({ earns: true });
});

it("pays nothing for answering only their own report", async () => {
  mocks.rows.set(questionReports, [{ id: "own", roll: "2408904" }]);
  await save({ explanation: "Less loss." }, { answers: ["own"] });
  expect(written(questionReports)).toHaveLength(1);
  expect(added(questionFixes)).toMatchObject([{ earns: false }]);
});

it("changes the exams and marks, and undoing brings them back", async () => {
  const papers = [{ year: 2023, exam: "ct" as const, part: "CT 1" }];
  await save({}, { exams: { papers, marks: 6 } });
  expect(written(questions)).toMatchObject([
    // Students see the papers, so the years follow them.
    { papers, askedIn: [2023], marks: 6, version: 4 },
  ]);
  const [{ before }] = added(questionFixes) as { before: object }[];
  expect(before).toMatchObject({
    papers: stored.papers,
    askedIn: [2019],
    marks: 4,
  });
  expect(await save({})).toMatchObject({ error: "Nothing has changed yet." });

  mocks.sets.length = 0;
  mocks.rows.set(questions, [{ ...stored, papers, marks: 6, version: 4 }]);
  mocks.rows.set(questionFixes, [{ questionId: id, version: 4, before }]);
  expect(await undoFix("3f0c7d1e-2222-4222-8333-444455556666")).toMatchObject({
    ok: true,
  });
  expect(written(questions)).toMatchObject([
    { papers: stored.papers, askedIn: [2019], marks: 4, version: 5 },
  ]);
});

it("leaves the exams alone when a student fixes a question", async () => {
  mocks.rows.set(questionReports, [{ id: "r", roll: "2408901" }]);
  mocks.rows.set(questionFixes, [{ today: 0 }]);
  await fixQuestion({
    id,
    version: 3,
    topicKey: null,
    question: { ...texts, explanation: "Less loss." },
    figures: [],
    note: "The reason",
  });
  expect(written(questions)).toMatchObject([
    { papers: stored.papers, askedIn: [2019], marks: 4 },
  ]);
});

it("keeps a retired question retired when it is changed", async () => {
  for (const state of ["draft", "retired", "checked"]) {
    mocks.rows.set(questions, [{ ...stored, state }]);
    await save({ explanation: "Less loss." });
  }
  expect(written(questions).map(({ state }) => state)).toEqual([
    "draft",
    "retired",
    "draft",
  ]);
});

it("lets no student fix a retired question", async () => {
  mocks.rows.set(questions, [{ ...stored, state: "retired" }]);
  mocks.rows.set(questionReports, [{ id: "r", roll: "2408901" }]);
  const late = await fixQuestion({
    id,
    version: 3,
    topicKey: null,
    question: { ...texts, explanation: "Less loss." },
    figures: [],
    note: "The reason",
  });
  expect(late.error).toContain("taken out of the bank");
  expect(written(questions)).toEqual([]);
});

it("answers the open reports of a question that is retired", async () => {
  await setQuestionState({ id, version: 3, state: "retired" });
  expect(written(questionReports)).toMatchObject([
    { state: "kept", reply: TAKEN_OUT, closedBy: "2408904" },
  ]);
  mocks.sets.length = 0;
  await setQuestionState({ id, version: 3, state: "draft" });
  expect(written(questionReports)).toEqual([]);
});

it("says only what is true when somebody was faster", async () => {
  const late = await setQuestionState({ id, version: 2, state: "draft" });
  expect(late.error).toBe("Somebody changed this question meanwhile.");
  const typed = await save({}, { version: 2 });
  expect(typed.error).toContain("What you typed is still here");
});

it("takes no report about a retired question", async () => {
  mocks.rows.set(questions, [{ ...stored, state: "retired" }]);
  expect(
    await reportQuestion({ id, reason: "answer", note: "It is wrong" }),
  ).toMatchObject({ error: expect.stringContaining("taken out") });
});

it("names the question that is in the bank already", async () => {
  mocks.rows.set(questions, [
    { id, code: "EEE 2297", body: "Why is it laminated?" },
  ]);
  const result = await saveQuestion({
    course: "EEE 2297",
    topicKey: null,
    question: { ...texts, body: "why is it  LAMINATED" },
    exams,
  });
  expect(result).toEqual({ ok: true, data: { twin: id } });
  expect(added(questions)).toEqual([]);
});

it("imports written questions, and shows which rows are left out", async () => {
  mocks.rows.set(questions, [
    { id, code: "EEE 2297", body: "Why is it laminated?" },
  ]);
  const row = { kind: "written", explanation: "Because.", marks: 3 };
  const papers = [{ exam: "ct", year: 2023, part: "CT 1" }];
  const rows = [
    { ...row, question: "What is slip?", askedIn: [2021], papers },
    { ...row, question: "WHY is it laminated" },
    { ...row, question: "what is slip" },
    { ...row, question: "Old one", askedIn: [1998] },
    { ...row, question: "Not mine", course: "MTE 1101" },
    { ...row, question: "Find V in {{circuit}}." },
  ];
  const result = await importQuestions({
    course: "EEE 2297",
    rows,
    save: true,
  });
  expect(result.data).toEqual({
    good: 1,
    problems: [
      {
        row: 2,
        text: "WHY is it laminated",
        problem: "This question is already in the bank.",
        twin: id,
      },
      {
        row: 3,
        text: "what is slip",
        problem: "This is the same question as No. 1.",
      },
      {
        row: 4,
        text: "Old one",
        problem: "Exam years go from 2010 to 2100.",
      },
      {
        row: 5,
        text: "Not mine",
        problem: "You can’t manage questions of MTE 1101.",
      },
      {
        row: 6,
        text: "Find V in {{circuit}}.",
        problem:
          "Its picture {{circuit}} can’t come with a file. Add this question by hand.",
      },
    ],
  });
  expect(added(questions)).toMatchObject([
    [{ marks: 3, askedIn: [2021, 2023], papers, body: "What is slip?" }],
  ]);
});
