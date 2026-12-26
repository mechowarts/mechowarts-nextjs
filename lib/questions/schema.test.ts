import { expect, it } from "vitest";
import {
  examsInput,
  figureList,
  questionInput,
  readRow,
  sameText,
  startOf,
} from "./schema";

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
const written = {
  kind: "written",
  question: "Derive the torque equation.",
  explanation: "Start from $P = T\\omega$.",
};

it("reads a written question, with its marks", () => {
  expect(
    readRow({ ...written, marks: 7.5, topic: "Torque", askedIn: [2023] }, "x"),
  ).toEqual({
    course: "x",
    topic: "Torque",
    marks: 7.5,
    papers: [],
    question: {
      kind: "written",
      body: "Derive the torque equation.",
      explanation: "Start from $P = T\\omega$.",
      askedIn: [2023],
    },
  });
  // An answer beside it is not needed, and does no harm.
  expect(readRow({ ...written, answer: null }, "x")).toMatchObject({
    marks: null,
  });
});

it("reads a choice question written by hand", () => {
  expect(readRow(choice, "EEE 2297")).toEqual({
    course: "EEE 2297",
    topic: null,
    marks: null,
    papers: [],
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

it("reads the exams of a question in a file", () => {
  const papers = [
    { exam: "ct", year: 2024, part: " CT 2 Q1(a) " },
    { exam: "final", year: 2019 },
    { exam: null, year: 2016 },
  ];
  expect(readRow({ ...written, papers, askedIn: [2023, 2019] }, "x")).toEqual({
    course: "x",
    topic: null,
    marks: null,
    papers: [
      { exam: "ct", year: 2024, part: "CT 2 Q1(a)" },
      { exam: "final", year: 2019, part: "" },
    ],
    question: {
      kind: "written",
      body: written.question,
      explanation: written.explanation,
      askedIn: [2016, 2019, 2023, 2024],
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
  [{ ...choice, kind: "essay" }, "Choose a kind: choice, number or written."],
  [{ ...choice, question: " " }, "The question is missing."],
  [{ ...choice, options: ["1", "2", "3"] }, "Give exactly four options."],
  [{ ...choice, options: ["1", "1", "2", "3"] }, "Two options are the same."],
  [{ ...choice, answer: "E" }, "The answer is “E”. Use A, B, C or D."],
  [{ ...choice, answer: 2 }, "The answer is “2”. Use A, B, C or D."],
  [{ ...choice, explanation: undefined }, "The solution is missing."],
  [
    { ...choice, answer: undefined },
    "The answer is missing. Use A, B, C or D, or a number.",
  ],
  [{ ...written, explanation: " " }, "The solution is missing."],
  [{ ...written, marks: 0 }, "Marks go from 0.5 to 100, in halves."],
  [{ ...written, marks: 7.3 }, "Marks go from 0.5 to 100, in halves."],
  [{ ...written, marks: "seven" }, "Marks go from 0.5 to 100, in halves."],
  [{ ...written, askedIn: [1998] }, "Exam years go from 2010 to 2100."],
  [{ ...written, askedIn: [20233] }, "Exam years go from 2010 to 2100."],
  [{ ...written, askedIn: ["soon"] }, "Write years as numbers."],
  [
    { ...written, askedIn: 2023 },
    "Write years as a list, such as [2019, 2023].",
  ],
  [
    { ...written, askedIn: Array.from({ length: 21 }, (_, i) => 2010 + i) },
    "Give at most 20 years.",
  ],
  [
    { ...written, papers: [{ exam: "midterm", year: 2023 }] },
    "The exam must be “final” or “ct”.",
  ],
  [
    { ...written, papers: [{ exam: "ct", year: 1998 }] },
    "Exam years go from 2010 to 2100.",
  ],
  [
    { ...written, papers: [{ exam: "ct", year: 2023, part: 6 }] },
    "Write the question number as text, such as 6(b).",
  ],
  ...["Final 2023", ["Final 2023"]].map((papers): [object, string] => [
    { ...written, papers },
    'Write each exam as { "exam": "final", "year": 2023, "part": "6(b)" }.',
  ]),
  [{ ...written, course: 2205 }, "Write the course as its code."],
  [{ ...written, topic: 3 }, "Write the topic as its name."],
  [{ ...number, unit: 3 }, "Write the unit as a word, such as V."],
  [{ ...number, answer: "five" }, "The answer must be a number."],
  [{ ...number, answer: "" }, "The answer must be a number."],
  [{ ...number, tolerance: 50 }, "The tolerance must be from 0 to 20%."],
])("says what is wrong with %j", (row, problem) => {
  expect(readRow(row, "EEE 2297")).toBe(problem);
});

it("takes the years from the exams, and leaves the exams as they are", () => {
  const papers = [
    { exam: "ct" as const, year: 2024, part: "CT 2 Q1(a)" },
    { exam: "final" as const, year: 2019, part: "6(b)" },
    { exam: "final" as const, year: 2019, part: "7(a)" },
  ];
  expect(examsInput.parse({ papers, marks: 7.5 })).toEqual({
    papers,
    askedIn: [2019, 2024],
    marks: 7.5,
  });
  // Of some questions nobody knows more than the year.
  const year = { exam: null, year: 2016, part: "" };
  expect(examsInput.parse({ papers: [...papers, year] })).toEqual({
    papers,
    askedIn: [2016, 2019, 2024],
    marks: null,
  });
  const problem = (input: object) =>
    examsInput.safeParse(input).error?.issues[0].message;
  expect(problem({ papers: [year, year] })).toBe(
    "The same exam is there twice.",
  );
  expect(problem({ papers: [{ ...year, year: 1998 }] })).toBe(
    "Exam years go from 2010 to 2100.",
  );
  expect(problem({ papers: [], marks: 0 })).toBe(
    "Marks go from 0.5 to 100, in halves.",
  );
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

it("says what is wrong with a picture in plain words", () => {
  const figure = {
    name: "picture-1",
    id: "3f0c7d1e-1111-4222-8333-444455556666",
    alt: "A circuit",
    width: 100,
    height: 100,
  };
  const problem = (more: object) =>
    figureList.safeParse([{ ...figure, ...more }]).error?.issues[0].message;
  expect(problem({})).toBeUndefined();
  for (const more of [
    { name: undefined },
    { name: "A b" },
    { id: "x" },
    { alt: "" },
    { width: 0 },
    { height: 9000 },
    { width: "wide" },
  ])
    expect(problem(more)).not.toMatch(/invalid|expected|too (small|big)/i);
  expect(figureList.safeParse(null).error?.issues[0].message).toBe(
    "The pictures could not be read. Add them again.",
  );
});

it("knows a question again without its capitals, spaces and end mark", () => {
  expect(sameText("  What is  Ohm’s law ?\n")).toBe(
    sameText("what is ohm’s law"),
  );
  expect(sameText("What is $2+2$?")).not.toBe(sameText("What is $2-2$?"));
});

it("shows the start of a row", () => {
  expect(startOf({ question: "Find\n V." })).toBe("Find V.");
  expect(startOf({ question: "a ".repeat(200) })).toHaveLength(80);
  for (const row of [null, 3, "text", {}, { question: 5 }])
    expect(startOf(row)).toBe("");
});
