import { createHash } from "node:crypto";

/** Mixes a list. The same seed always gives the same order. */
function shuffle<T extends string | number>(items: T[], seed: string) {
  const at = (item: T) =>
    createHash("sha256").update(`${seed}:${item}`).digest("hex");
  return items
    .map((item) => ({ item, at: at(item) }))
    .sort((a, b) => a.at.localeCompare(b.at))
    .map(({ item }) => item);
}

/** The order in which one student gets the questions. */
export const questionOrder = (
  championship: string,
  roll: string,
  questions: string[],
) => shuffle(questions, `${championship}:${roll}`);

// "All of the above" or "Both A and B" only make sense where they were written.
const KEEPS_ORDER = /\bof (?:the above|these)\b|\b[A-D] and [A-D]\b/;

/**
 * The options as one student gets them: which one of the question stands in
 * each position. Only the server knows it.
 */
export const optionOrder = (
  championship: string,
  roll: string,
  question: string,
  choices: string[],
) =>
  choices.some((choice) => KEEPS_ORDER.test(choice))
    ? choices.map((_, i) => i)
    : shuffle(
        choices.map((_, i) => i),
        `${championship}:${roll}:${question}`,
      );
