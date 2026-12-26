import type { Rand, Task } from "./types";

/** The same seed always gives the same numbers. */
export function randomFrom(seed: number): Rand {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    of: (from) => from[Math.floor(next() * from.length)],
    mix: (from) => {
      const mixed = [...from];
      for (let i = mixed.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
      }
      return mixed;
    },
  };
}

/** Right within 2 percent, unless the lesson says otherwise. */
export const number = (
  ask: string,
  answer: number,
  unit: string,
  why: string,
  within = 2,
): Task => ({ kind: "number", ask, answer, unit, why, within });

/** The right choice comes first. They are mixed before anyone sees them. */
export const choice = (
  rand: Rand,
  ask: string,
  [right, ...wrong]: string[],
  why: string,
): Task => {
  const choices = rand.mix([right, ...wrong]);
  return { kind: "choice", ask, choices, answer: choices.indexOf(right), why };
};

/** `items` in the right order. */
export const order = (
  rand: Rand,
  ask: string,
  items: string[],
  why: string,
): Task => {
  let mixed = rand.mix(items);
  // Already right would be nothing to do.
  if (mixed.every((item, i) => item === items[i])) mixed = mixed.toReversed();
  return {
    kind: "order",
    ask,
    items: mixed,
    answer: mixed.map((item) => items.indexOf(item)),
    why,
  };
};

/** `bins` are the names, each with what belongs to it. */
export const sort = (
  rand: Rand,
  ask: string,
  bins: Record<string, string[]>,
  why: string,
): Task => {
  const names = Object.keys(bins);
  const items = rand.mix(Object.values(bins).flat());
  return {
    kind: "sort",
    ask,
    bins: names,
    items,
    answer: items.map((item) =>
      names.findIndex((name) => bins[name].includes(item)),
    ),
    why,
  };
};

/**
 * What a student gives: a number, the place of a choice, the items in the
 * order they chose, or a bin for each item.
 */
export type Given = number | number[];
/** What is needed to check a question. */
type Answer =
  | { kind: "number"; answer: number; within: number }
  | { kind: "choice"; answer: number }
  | { kind: "order" | "sort"; items: unknown[]; answer: number[] };

export function isRight(task: Answer, given?: Given): boolean {
  switch (task.kind) {
    case "number":
      return (
        typeof given === "number" &&
        Math.abs(given - task.answer) <=
          Math.max((Math.abs(task.answer) * task.within) / 100, 1e-9)
      );
    case "choice":
      return given === task.answer;
    case "order":
      return (
        Array.isArray(given) &&
        given.length === task.items.length &&
        given.every((item, place) => task.answer[item] === place)
      );
    case "sort":
      return (
        Array.isArray(given) &&
        given.length === task.items.length &&
        given.every((bin, i) => bin === task.answer[i])
      );
  }
}
