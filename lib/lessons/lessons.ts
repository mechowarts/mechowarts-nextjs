import { written } from "@/data/lessons";
import recorded from "@/data/lessons/times.json";
import type { Piece } from "@/lib/questions/formulas";
import type { Shape } from "./draw";
import type { Time } from "./timeline";

/** `script` and `sounds` are short codes of the words, and how they are said. */
type Track = {
  script: string;
  sounds: string;
  seconds: number;
  lines: Time[];
};

const tracks = new Map(
  Object.entries(recorded).map(([id, { lines, ...track }]): [string, Track] => [
    id,
    { ...track, lines: lines.map(([start, end]) => ({ start, end })) },
  ]),
);

/** Every lesson that has a voice. One that is still being made stays hidden. */
export const lessons = written.flatMap((lesson) => {
  const track = tracks.get(lesson.id);
  return track ? [{ ...lesson, track }] : [];
});
export type RecordedLesson = (typeof lessons)[number];

export const lessonsOf = (course: string) =>
  lessons.filter((lesson) => lesson.course === course);

/** What a student can finish in a lesson, in order. */
export const STEPS = ["watch", "build", "write"] as const;
export type Step = (typeof STEPS)[number];
/** What each step pays, once. The view `xp_daily` agrees with these. */
export const STEP_XP: Record<Step, number> = {
  watch: 10,
  build: 20,
  write: 20,
};

export type ReadyStage =
  | { kind: "drawing"; label: string; shapes: Shape[] }
  | { kind: "list"; items: Piece[][]; numbered: boolean }
  | { kind: "table"; head: Piece[][]; rows: Piece[][][] };
export type ReadyStop = {
  question: Piece[];
  choices: Piece[][];
  answer: number;
  because: Piece[];
};
export type ReadyTask = { ask: Piece[]; why: Piece[] } & (
  | { kind: "number"; answer: number; unit?: Piece[]; within: number }
  | { kind: "choice"; choices: Piece[][]; answer: number }
  | { kind: "order"; items: Piece[][]; answer: number[] }
  | { kind: "sort"; bins: Piece[][]; items: Piece[][]; answer: number[] }
);
export type ReadyWritten = {
  ask: Piece[];
  guide: { marks: number; text: Piece[] }[];
  figure?: { label: string; shapes: Shape[] };
};
/** A lesson with its formulas drawn, ready for the browser. */
export type ReadyLesson = {
  id: string;
  title: string;
  /** The place of the scene that is enough to remember it. */
  recap: number;
  scenes: {
    id: string;
    title: string;
    lines: { text: Piece[]; formula?: Piece[]; cue?: string }[];
    stop?: ReadyStop;
  }[];
  stages: Record<string, ReadyStage>;
  /** `begin` is where to start in the file, in seconds. */
  track: { src: string; begin: number; seconds: number; lines: Time[] };
  /** The numbers in `practice` come from this. */
  seed: number;
  /** The numbers in `written` come from this. */
  paper: number;
  practice: ReadyTask[];
  written: ReadyWritten[];
  viva: { ask: Piece[]; say: Piece[] }[];
  /** Goals of its play, when it has one. */
  goals: { ask: Piece[]; hint: Piece[] }[];
};
