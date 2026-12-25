import { expect, it } from "vitest";
import {
  askedWhere,
  isRight,
  questionsHref,
  readNumber,
  total,
} from "./marking";

it.each([
  ["5", 5],
  [" -0.25 ", -0.25],
  ["−3", -3],
  [".5", 0.5],
  ["1,500", 1500],
  ["12,345,678.5", 12345678.5],
  ["3/4", 0.75],
  ["2.5e-3", 0.0025],
  ["2.5x10^-3", 0.0025],
  ["2.5 × 10^(-3)", 0.0025],
  ["", null],
  ["1,5", null],
  ["5 V", null],
  ["1/0", null],
  ["1/2/3", null],
  ["Infinity", null],
])("reads %j as %s", (text, value) => {
  const read = readNumber(text);
  if (value === null) expect(read).toBeNull();
  else expect(read).toBeCloseTo(value, 10);
});

const key = {
  kind: "number" as const,
  answerIndex: null,
  answerValue: -200,
  tolerancePercent: 2,
};

it("marks a number within its tolerance, on both sides", () => {
  expect(isRight(key, "-196")).toBe(true);
  expect(isRight(key, "-204")).toBe(true);
  expect(isRight(key, "-195.9")).toBe(false);
  expect(isRight(key, "200")).toBe(false);
  expect(isRight(key, "about 200")).toBe(false);
  expect(isRight(key, null)).toBe(false);
  const sum = { ...key, answerValue: 0.1 + 0.2, tolerancePercent: 0 };
  expect(isRight(sum, "0.3")).toBe(true);
});

it("marks a choice, and leaves a written answer to the student", () => {
  const choice = { ...key, kind: "choice" as const, answerIndex: 0 };
  expect(isRight(choice, "0")).toBe(true);
  expect(isRight(choice, "1")).toBe(false);
  expect(isRight(choice, null)).toBe(false);
  expect(isRight({ ...key, kind: "written" }, "anything")).toBeNull();
});

it("adds up marks, and counts what is still to be marked", () => {
  expect(
    total([
      { got: 1.5, outOf: 4 },
      { got: 0, outOf: 1 },
      { got: null, outOf: 6 },
    ]),
  ).toEqual({ got: 1.5, outOf: 11, left: 1 });
});

it("says where a question was asked, and leaves empty filters out", () => {
  expect(
    askedWhere([
      { year: 2019, exam: "final", part: "6(b)" },
      { year: 2022, exam: "ct", part: "" },
    ]),
  ).toEqual(["Final 2019, 6(b)", "Class test 2022"]);
  expect(questionsHref({ course: "EEE 2297", topic: undefined, n: 2 })).toBe(
    "/dashboard/questions?course=EEE+2297&n=2",
  );
});
