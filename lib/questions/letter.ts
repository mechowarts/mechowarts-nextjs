const LETTERS = ["A", "B", "C", "D"];

/** The letter beside an option. */
export const letter = (index: number) => LETTERS[index];

/** The option a letter stands for, or -1. */
export const optionOf = (answer: unknown) =>
  LETTERS.indexOf(String(answer).trim().toUpperCase());
