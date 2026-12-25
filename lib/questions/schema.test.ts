import { expect, it } from "vitest";
import { questionInput, readRow } from "./schema";

const choice = {
  kind: "choice",
  question: "What is $2+2$?",
  options: ["3", "4", "5", "6"],
  answer: "b",
  explanation: "Count.",
  askedIn: [2023, 2019, 2023],
};
const number = {
  kind: "number",
  question: "Find V.",
  answer: 5,
  explanation: "Ohm.",
};

it("reads a choice question written by hand", () => {
  expect(readRow(choice, "EEE 2297")).toEqual({
    course: "EEE 2297",
    topic: null,
    question: {
      kind: "choice",
      body: "What is $2+2$?",
      choices: ["3", "4", "5", "6"],
      answerIndex: 1,
      explanation: "Count.",
      askedIn: [2019, 2023],
    },
  });
});

it("reads a number, with 2% of tolerance unless it says otherwise", () => {
  const read = readRow({ ...number, course: "MTE 2205", topic: "LVDT" }, "x");
  expect(read).toMatchObject({
    course: "MTE 2205",
    topic: "LVDT",
    question: { answerValue: 5, tolerancePercent: 2, unit: null, askedIn: [] },
  });
  expect(readRow({ ...number, answer: "0", tolerance: 0 }, "x")).toMatchObject({
    question: { answerValue: 0, tolerancePercent: 0 },
  });
});

it.each([
  ["not a question", "This row is not a question."],
  [{ ...choice, kind: "essay" }, "Choose a kind: choice or number."],
  [{ ...choice, question: " " }, "The question is missing."],
  [{ ...choice, options: ["1", "2", "3"] }, "Give exactly four options."],
  [{ ...choice, options: ["1", "1", "2", "3"] }, "Two options are the same."],
  [{ ...choice, answer: "E" }, "Pick the right option."],
  [{ ...choice, explanation: undefined }, "The explanation is missing."],
  [{ ...number, answer: "five" }, "The answer must be a number."],
  [{ ...number, answer: "" }, "The answer must be a number."],
  [{ ...number, tolerance: 50 }, "The tolerance must be from 0 to 20%."],
])("says what is wrong with %j", (row, problem) => {
  expect(readRow(row, "EEE 2297")).toBe(problem);
});

it("keeps only the fields of the chosen kind", () => {
  const read = questionInput.parse({
    kind: "number",
    body: "Find V.",
    explanation: "Ohm.",
    answerValue: 5,
    choices: ["a"],
    state: "checked",
  });
  expect(read).not.toHaveProperty("choices");
  expect(read).not.toHaveProperty("state");
});
