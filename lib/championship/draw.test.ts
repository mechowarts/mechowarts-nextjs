import { expect, it } from "vitest";
import type { SemesterData } from "@/lib/schedule/types";
import { coversOf, drawPaper, examTargets, type Candidate } from "./draw";

const friday = "2027-01-01";
const data = (changes: object = {}) =>
  ({
    semester: { routinePublishedAt: "x", testsPublishedAt: "x" },
    courses: [
      { id: "m", code: "Math 2227", type: "theory" },
      { id: "e", code: "EEE 2297", type: "theory" },
      { id: "l", code: "EEE 2298", type: "sessional" },
    ],
    classTests: [],
    finalExams: [],
    ...changes,
  }) as unknown as SemesterData;
const test = (courseId: string, confirmedDate: string, more: object = {}) => ({
  courseId,
  confirmedDate,
  state: "confirmed",
  topicKeys: ["a", "b"],
  periodStart: 1,
  periodCount: 1,
  customStartTime: null,
  customEndTime: null,
  ...more,
});

it("asks about the exams of the next 14 days, nearest first", () => {
  const targets = examTargets(
    data({
      semester: {
        routinePublishedAt: "x",
        testsPublishedAt: "x",
        finalsPublishedAt: "x",
      },
      classTests: [
        test("e", "2027-01-15", { topicKeys: [] }),
        test("m", "2027-01-07"),
        // The day itself, too far away, not decided yet, and not a theory.
        test("m", friday),
        test("m", "2027-01-16"),
        test("m", "2027-01-05", { state: "tentative" }),
        test("l", "2027-01-05"),
      ],
      finalExams: [
        { courseId: "e", examDate: "2027-01-03", startTime: "09:00" },
      ],
    }),
    friday,
  );
  expect(targets).toEqual([
    { course: "EEE 2297", topics: [] },
    { course: "Math 2227", topics: ["a", "b"] },
    { course: "EEE 2297", topics: [] },
  ]);
});

it("leaves out what students can't see yet", () => {
  const hidden = data({
    semester: { routinePublishedAt: "x" },
    classTests: [
      test("m", "2027-01-07"),
      test("e", "2027-01-07", { published: true }),
    ],
    finalExams: [{ courseId: "m", examDate: "2027-01-03", startTime: "09:00" }],
  });
  expect(examTargets(hidden, friday)).toEqual([
    { course: "EEE 2297", topics: ["a", "b"] },
  ]);
});

let next = 0;
const many = (count: number, changes: Partial<Candidate> = {}) =>
  Array.from({ length: count }, (): Candidate => ({
    id: String(next++),
    course: "Math 2227",
    topicKey: "a",
    checked: false,
    usedOn: null,
    ...changes,
  }));
const math = { course: "Math 2227", topics: ["a", "b", "c", "d"] };
const eee = { course: "EEE 2297", topics: [] };
const count = (paper: Candidate[], of: Partial<Candidate>) =>
  paper.filter((question) =>
    Object.entries(of).every(
      ([key, value]) => question[key as keyof Candidate] === value,
    ),
  ).length;

it("takes the topics of a test first, then the rest of its course", () => {
  const topics = ["a", "b", "c", "d"].flatMap((topicKey) =>
    many(4, { topicKey }),
  );
  const rest = many(30, { topicKey: null });
  const paper = drawPaper([math], [...rest, ...topics]);
  expect(paper).toHaveLength(20);
  expect(new Set(paper).size).toBe(20);
  expect(topics.every((question) => paper.includes(question))).toBe(true);
});

it("lets the exams take turns, and the others go on when one runs out", () => {
  const pool = [...many(30), ...many(30, { course: "EEE 2297" })];
  const half = drawPaper([math, eee], pool);
  expect(count(half, { course: "EEE 2297" })).toBe(10);
  const short = drawPaper(
    [math, eee],
    [...many(3), ...many(30, { course: "EEE 2297" })],
  );
  expect(count(short, { course: "Math 2227" })).toBe(3);
  expect(short).toHaveLength(20);
});

it("prefers what the series has not had, then checked questions", () => {
  const fresh = many(5);
  const checked = many(5, { checked: true });
  const old = many(8, { usedOn: "2026-11-06" });
  const recent = many(20, { usedOn: "2026-12-25", checked: true });
  const paper = drawPaper([math], [...recent, ...old, ...fresh, ...checked]);
  expect(paper.slice(0, 5).every(({ checked }) => checked)).toBe(true);
  expect(count(paper, { usedOn: null })).toBe(10);
  // Then the ones they had longest ago.
  expect(count(paper, { usedOn: "2026-11-06" })).toBe(8);
  expect(count(paper, { usedOn: "2026-12-25" })).toBe(2);
});

it("draws differently each time, and never makes questions up", () => {
  const pool = many(60);
  const ids = () =>
    drawPaper([math], pool)
      .map(({ id }) => id)
      .join();
  expect(ids()).not.toBe(ids());
  expect(drawPaper([math], many(9))).toHaveLength(9);
  expect(drawPaper([], pool)).toEqual([]);
});

it("says what a paper is about, without what it has no questions on", () => {
  const pool = [
    ...many(12, { topicKey: "a" }),
    ...many(12, { topicKey: "b" }),
    ...many(3, { course: "EEE 2297", topicKey: "x" }),
  ];
  const names = new Map([
    ["a", "Matrices"],
    ["b", "Vectors"],
    ["c", "Tensors"],
  ]);
  const targets = [
    { course: "Math 2227", topics: ["a", "c"] },
    { course: "EEE 2297", topics: [] },
    { course: "Math 2227", topics: ["b"] },
    { course: "ME 2255", topics: ["a"] },
  ];
  const paper = drawPaper(targets, pool);
  expect(coversOf(targets, pool, paper, names)).toEqual([
    { course: "Math 2227", topics: ["Matrices", "Vectors"] },
    { course: "EEE 2297", topics: [] },
  ]);
});
