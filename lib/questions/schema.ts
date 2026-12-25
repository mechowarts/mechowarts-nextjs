import { z } from "zod";
import { optionOf } from "./letter";

const text = (name: string, max: number) =>
  z
    .string(`${name} is missing.`)
    .trim()
    .min(1, `${name} is missing.`)
    .max(max, `${name} is longer than ${max} letters.`);

const shared = {
  body: text("The question", 2000),
  explanation: text("The explanation", 4000),
  askedIn: z
    .array(z.int("Write years as numbers.").min(2010).max(2100))
    .max(20)
    .default([])
    .transform((years) => [...new Set(years)].sort()),
};

/** A question with one right answer that the computer can mark. */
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
        .string()
        .trim()
        .max(20, "The unit is longer than 20 letters.")
        .nullish()
        .transform((unit) => unit || null),
    }),
  ],
  "Choose a kind: choice or number.",
);
export type QuestionInput = z.output<typeof questionInput>;

/** One question in an import file, in the words a person would write. */
const importRow = z.object(
  {
    course: z.string().optional(),
    topic: z.string().nullish(),
    kind: z.enum(["choice", "number"], "Choose a kind: choice or number."),
    question: z.unknown().optional(),
    options: z.unknown().optional(),
    answer: z.union(
      [z.string(), z.number()],
      "The answer is missing. Use A, B, C or D, or a number.",
    ),
    tolerance: z.unknown().optional(),
    unit: z.unknown().optional(),
    explanation: z.unknown().optional(),
    askedIn: z.unknown().optional(),
  },
  "This row is not a question.",
);

export type ImportRow = {
  course: string;
  topic: string | null;
  question: QuestionInput;
};

/** The question in a row, or what is wrong with it. */
export function readRow(row: unknown, course: string): ImportRow | string {
  const read = importRow.safeParse(row);
  if (!read.success) return read.error.issues[0].message;
  const { data } = read;
  const question = questionInput.safeParse({
    kind: data.kind,
    body: data.question,
    choices: data.options,
    answerIndex: optionOf(data.answer),
    answerValue:
      typeof data.answer === "string" && data.answer.trim()
        ? Number(data.answer)
        : data.answer,
    tolerancePercent: data.tolerance ?? undefined,
    unit: data.unit,
    explanation: data.explanation,
    askedIn: data.askedIn ?? undefined,
  });
  if (!question.success) return question.error.issues[0].message;
  return {
    course: data.course?.trim() || course,
    topic: data.topic?.trim() || null,
    question: question.data,
  };
}
