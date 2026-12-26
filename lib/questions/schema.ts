import { z } from "zod";
import type { PaperRef } from "@/db/schema";
import { optionOf } from "./letter";

/** The first and last exam year a question can have. */
const YEARS = [2010, 2100] as const;
const YEAR = `Exam years go from ${YEARS[0]} to ${YEARS[1]}.`;
const SIZE = "The size of a picture is wrong. Add it again.";
const MARKS = "Marks go from 0.5 to 100, in halves.";

const text = (name: string, max: number) =>
  z
    .string(`${name} is missing.`)
    .trim()
    .min(1, `${name} is missing.`)
    .max(max, `${name} is longer than ${max} letters.`);

const year = z
  .int("Write years as numbers.")
  .min(YEARS[0], YEAR)
  .max(YEARS[1], YEAR);
const once = (years: number[]) => [...new Set(years)].sort();
const shared = {
  body: text("The question", 4000),
  explanation: text("The solution", 12_000),
  askedIn: z
    .array(year, "Write years as a list, such as [2019, 2023].")
    .max(20, "Give at most 20 years.")
    .default([])
    .transform(once),
};
const marks = z
  .number(MARKS)
  .min(0.5, MARKS)
  .max(100, MARKS)
  .multipleOf(0.5, MARKS)
  .nullish();

const PAPERS =
  'Write each exam as { "exam": "final", "year": 2023, "part": "6(b)" }.';
const PART = "Write the question number as text, such as 6(b).";

/** The exams a question was in, one row each, and what it was worth. */
export const examsInput = z
  .object({
    papers: z
      .array(
        z.object(
          {
            /** Nothing when only the year is known. */
            exam: z
              .enum(["final", "ct"], "The exam must be “final” or “ct”.")
              .nullable(),
            year,
            part: z
              .string(PART)
              .trim()
              .max(40, "The question number is longer than 40 letters.")
              .default(""),
          },
          PAPERS,
        ),
        PAPERS,
      )
      .max(20, "Give at most 20 exams.")
      .refine(
        (all) => new Set(all.map((p) => JSON.stringify(p))).size === all.length,
        "The same exam is there twice.",
      ),
    marks: marks.transform((value) => value ?? null),
  })
  // The years come from the rows, so the two can't say different things.
  .transform(({ papers, marks }) => ({
    papers: papers.flatMap(({ exam, year, part }) =>
      exam ? [{ exam, year, part }] : [],
    ),
    askedIn: once(papers.map((paper) => paper.year)),
    marks,
  }));
export type ExamsInput = z.input<typeof examsInput>;

/** The pictures of a question, as the form sends them. */
export const figureList = z
  .array(
    z.object({
      name: z
        .string("A picture has no name.")
        .regex(/^[a-z\d-]{1,40}$/, "A picture has a wrong name."),
      id: z.uuid("A picture is missing. Add it again."),
      alt: text("What a picture shows", 500),
      width: z.int(SIZE).min(1, SIZE).max(5000, SIZE),
      height: z.int(SIZE).min(1, SIZE).max(5000, SIZE),
    }),
    "The pictures could not be read. Add them again.",
  )
  .max(8, "A question can have at most 8 pictures.");

/** A question, with one right answer unless students mark it themselves. */
export const questionInput = z.discriminatedUnion(
  "kind",
  [
    z.object({
      kind: z.literal("choice"),
      ...shared,
      choices: z
        .array(text("An option", 500), "The four options are missing.")
        .length(4, "Give exactly four options.")
        .refine((all) => new Set(all).size === 4, "Two options are the same."),
      answerIndex: z
        .int("Pick the right option.")
        .min(0, "Pick the right option.")
        .max(3, "Pick the right option."),
    }),
    z.object({
      kind: z.literal("number"),
      ...shared,
      answerValue: z.number("The answer must be a number."),
      /** How far off, in percent, still counts as right. */
      tolerancePercent: z
        .number("The tolerance must be a number.")
        .min(0, "The tolerance must be from 0 to 20%.")
        .max(20, "The tolerance must be from 0 to 20%.")
        .default(2),
      unit: z
        .string("Write the unit as a word, such as V.")
        .trim()
        .max(20, "The unit is longer than 20 letters.")
        .nullish()
        .transform((unit) => unit || null),
    }),
    z.object({ kind: z.literal("written"), ...shared }),
  ],
  "Choose a kind of question.",
);
export type QuestionInput = z.output<typeof questionInput>;

/** One question in an import file, in the words a person would write. */
const importRow = z.object(
  {
    course: z.string("Write the course as its code.").optional(),
    topic: z.string("Write the topic as its name.").nullish(),
    kind: z.enum(
      ["choice", "number", "written"],
      "Choose a kind: choice, number or written.",
    ),
    question: z.unknown().optional(),
    options: z.unknown().optional(),
    answer: z.unknown().optional(),
    tolerance: z.unknown().optional(),
    unit: z.unknown().optional(),
    explanation: z.unknown().optional(),
    marks,
    askedIn: z.unknown().optional(),
    papers: z.unknown().optional(),
  },
  "This row is not a question.",
);

export type ImportRow = {
  course: string;
  topic: string | null;
  marks: number | null;
  papers: PaperRef[];
  question: QuestionInput;
};

/** The start of a row's text, to find it by in the file. */
export function startOf(row: unknown) {
  const { question } = Object(row) as { question?: unknown };
  if (typeof question !== "string") return "";
  const line = question.replace(/\s+/g, " ").trim();
  return line.length > 80 ? line.slice(0, 79).trimEnd() + "…" : line;
}

/** Texts that differ only in capitals, spaces or the end mark are the same. */
export const sameText = (text: string) =>
  text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[\s.?!:;,।]+$/, "")
    .trim();

/** The question in a row, or what is wrong with it. */
export function readRow(row: unknown, course: string): ImportRow | string {
  const read = importRow.safeParse(row);
  if (!read.success) return read.error.issues[0].message;
  const { data } = read;
  const { answer } = data;
  if (
    data.kind !== "written" &&
    typeof answer !== "string" &&
    typeof answer !== "number"
  )
    return "The answer is missing. Use A, B, C or D, or a number.";
  if (data.kind === "choice" && optionOf(answer) < 0)
    return `The answer is “${String(answer).slice(0, 40)}”. Use A, B, C or D.`;
  const question = questionInput.safeParse({
    kind: data.kind,
    body: data.question,
    choices: data.options,
    answerIndex: optionOf(answer),
    answerValue:
      typeof answer === "string" && answer.trim() ? Number(answer) : answer,
    tolerancePercent: data.tolerance ?? undefined,
    unit: data.unit,
    explanation: data.explanation,
    askedIn: data.askedIn ?? undefined,
  });
  if (!question.success) return question.error.issues[0].message;
  const exams = examsInput.safeParse({
    papers: data.papers ?? [],
    marks: data.marks,
  });
  if (!exams.success) return exams.error.issues[0].message;
  const { papers, askedIn, marks } = exams.data;
  return {
    course: data.course?.trim() || course,
    topic: data.topic?.trim() || null,
    marks,
    papers,
    question: {
      ...question.data,
      askedIn: once([...question.data.askedIn, ...askedIn]),
    },
  };
}
