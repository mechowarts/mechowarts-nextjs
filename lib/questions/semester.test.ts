import { beforeEach, expect, it, vi } from "vitest";
import type { ScheduleAccess } from "@/lib/schedule/access";
import {
  openSolutions,
  rateQuestion,
  reportQuestion,
  saveQuestion,
  tryQuestion,
} from "./community";
import { courseQuestions, practiceCourses } from "./practice";
import { openCourses, practiceLevel } from "./semester";

const mocks = vi.hoisted(() => ({
  options: vi.fn(),
  managed: vi.fn(),
  results: [] as unknown[][],
  insert: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/schedule/access", () => ({}));
vi.mock("@/lib/student-directory", () => ({}));
vi.mock("@/lib/schedule/queries", () => ({
  getSemesterOptions: mocks.options,
}));
vi.mock("@/lib/schedule/page-data", async () => ({
  pickSemester: (options: { state: string }[]) =>
    options.find((o) => o.state === "active") ?? options[0] ?? null,
}));
vi.mock("./data", async (load) => ({
  ...(await load<typeof import("./data")>()),
  questionCourses: mocks.managed,
}));
vi.mock("@/lib/schedule/run-action", () => {
  class ActionError extends Error {}
  return {
    ActionError,
    runAction: async (run: (access: unknown) => Promise<unknown>) => {
      try {
        return { data: await run(access) };
      } catch (error) {
        return { error: (error as Error).message };
      }
    },
  };
});
// Every query gives the next prepared rows, whatever is chained onto it.
vi.mock("@/db", () => {
  const query = () => {
    const chain: object = new Proxy(
      {},
      {
        get: (_, name) =>
          name === "then"
            ? (done: (rows: unknown[]) => void) =>
                done(mocks.results.shift() ?? [])
            : () => chain,
      },
    );
    return chain;
  };
  return { getScheduleDb: () => ({ select: query, insert: mocks.insert }) };
});

const access = {
  studentId: "student-2408901",
  ownSeries: "24",
  isAdmin: false,
  contentSeries: [],
} as unknown as ScheduleAccess;
const id = "3f0c7d1e-1111-4222-8333-444455556666";
const REFUSED = "That question is not from your semester.";

beforeEach(() => {
  mocks.results.length = 0;
  mocks.insert.mockReset();
  mocks.managed.mockResolvedValue([]);
  mocks.options.mockResolvedValue([
    { state: "active", level: "2-2" },
    { state: "archived", level: "2-1" },
  ]);
});

it("follows the active semester, and the last one in between", async () => {
  expect(await practiceLevel(access)).toBe("2-2");
  mocks.options.mockResolvedValue([{ state: "archived", level: "2-1" }]);
  expect(await practiceLevel(access)).toBe("2-1");
  mocks.options.mockResolvedValue([]);
  expect(await practiceLevel(access)).toBeNull();
  expect(await practiceCourses(access)).toEqual([]);
  expect((await openCourses(access)).size).toBe(0);
});

it("also opens courses someone looks after", async () => {
  mocks.results.push([{ code: "MTE 2205" }]);
  mocks.managed.mockResolvedValue([{ code: "MTE 1101" }]);
  expect([...(await openCourses(access))]).toEqual(["MTE 2205", "MTE 1101"]);
});

it.each([
  ["2-2", 1],
  ["1-1", 0],
])("lists the questions of a %s course: %i", async (level, count) => {
  mocks.results.push(
    [{ title: "A course", syllabus: "", level }],
    [{ id, kind: "written", topicKey: null, papers: [], right: null }],
  );
  const { rows } = await courseQuestions(access, "MTE 0000");
  expect(rows).toHaveLength(count);
});

it("never marks, rates, saves or reports a question of another semester", async () => {
  const other = { id, courseCode: "MTE 1101", kind: "written" };
  for (const run of [
    () => tryQuestion({ id, answer: null }),
    () => rateQuestion({ id, right: true }),
    () => saveQuestion({ id, saved: true }),
    () => reportQuestion({ id, reason: "answer", note: "It is wrong" }),
  ]) {
    mocks.results.length = 0;
    mocks.results.push([other], [{ code: "MTE 2205" }]);
    expect(await run()).toEqual({ error: REFUSED });
  }
  expect(mocks.insert).not.toHaveBeenCalled();
});

it("opens the solution of a question of this semester", async () => {
  mocks.results.push(
    [
      {
        id,
        courseCode: "MTE 2205",
        kind: "written",
        explanation: "Because.",
        figures: [],
      },
    ],
    [{ code: "MTE 2205" }],
  );
  const result = await tryQuestion({ id, answer: null });
  expect(result).not.toHaveProperty("error");
});

it("opens only the solutions of their own semester while reading", async () => {
  const row = { kind: "written", explanation: "Because.", figures: [] };
  const other = "3f0c7d1e-1111-4222-8333-444455557777";
  mocks.results.push(
    [
      { ...row, id, courseCode: "MTE 2205" },
      { ...row, id: other, courseCode: "MTE 1101" },
    ],
    [{ code: "MTE 2205" }],
  );
  const { data } = (await openSolutions([id, other])) as { data?: unknown[][] };
  expect(data?.map(([one]) => one)).toEqual([id]);
});
