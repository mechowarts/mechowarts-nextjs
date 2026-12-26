import type { Draw } from "./draw";

/** What every lesson is read by. Changing it means recording all of them. */
export const VOICE = { name: "af_heart", speed: 1 };

/** One sentence. `say` is how the voice reads it, `text` how it is written. */
export type Line = {
  say: string;
  text?: string;
  /**
   * What is on the stage: "loop", or "loop:coil,flux" to point at parts of a
   * drawing, or "steps:2" for the first two rows of a list or a table.
   */
  cue?: string;
  /** Stays on top until the next one of its scene. "" takes it away. */
  formula?: string;
};
export type Stop = {
  question: string;
  choices: string[];
  answer: number;
  because: string;
};
export type Scene = { id: string; title: string; lines: Line[]; stop?: Stop };

export type Stage =
  | { label: string; draw: Draw }
  /** Numbered when they have to be done in order. */
  | { steps: string[] }
  | { points: string[] }
  | { head: string[]; rows: string[][] };

/** Something to answer. The server makes the same one again to check it. */
export type Task = { ask: string; why: string } & (
  | { kind: "number"; answer: number; unit?: string; within: number }
  | { kind: "choice"; choices: string[]; answer: number }
  /** The right order is 0, 1, 2 and so on. `items` are shown mixed. */
  | { kind: "order"; items: string[]; answer: number[] }
  /** The number of the bin that each item belongs to. */
  | { kind: "sort"; bins: string[]; items: string[]; answer: number[] }
);

/** A question to answer on paper, and what earns its marks. */
export type Written = {
  ask: string;
  guide: [marks: number, text: string][];
  figure?: { label: string; draw: Draw };
};

/** A question of the board. It is answered aloud, and then compared. */
export type Viva = { ask: string; say: string };

/** Numbers that differ each time but are the same again for the same seed. */
export type Rand = {
  of: <T>(from: readonly T[]) => T;
  mix: <T>(from: readonly T[]) => T[];
};

export type Knob = {
  id: string;
  name: string;
  unit?: string;
  from: number;
  to: number;
  step: number;
  start: number;
};
export type Values = Record<string, number>;
/** Something to play with until it does what each goal asks. */
export type Play = {
  knobs: Knob[];
  goals: { ask: string; hint: string; done: (values: Values) => boolean }[];
  show: (values: Values) => {
    label: string;
    draw: Draw;
    /** What it works out now, such as ["Slip", "4%"]. */
    read: [string, string][];
  };
};

export type Lesson = {
  id: string;
  course: string;
  title: string;
  /** The topics of the syllabus that it covers, in the words of the syllabus. */
  topics: string[];
  /** Where exams asked for this, in one sentence. */
  asked: string;
  scenes: Scene[];
  /** The scene that is enough to remember it later. */
  recap: string;
  /** What is on the stage, by name. */
  stages?: Record<string, Stage>;
  practice?: (rand: Rand) => Task[];
  written?: ((rand: Rand) => Written)[];
  viva?: Viva[];
  /**
   * Real questions of the bank, by id. Their texts never go in the repository.
   * Class tests and finals ask in different ways, so they are kept apart.
   */
  past?: { test: string[]; final: string[] };
};
