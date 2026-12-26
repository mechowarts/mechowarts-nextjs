import "server-only";
import { createHash } from "node:crypto";
import { and, eq, inArray, ne } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { lessonSteps, questions, questionTries } from "@/db/schema";
import { drawFormulas } from "@/lib/questions/formulas";
import { gist } from "@/lib/questions/practice";
import { openCourses } from "@/lib/questions/semester";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { tasksOf, twoOf } from "./check";
import { shapesOf } from "./draw";
import type {
  ReadyLesson,
  ReadyStage,
  ReadyTask,
  RecordedLesson,
  Step,
} from "./lessons";
import { rounds } from "./op-amp";
import { plays } from "./plays";
import { randomFrom } from "./tasks";
import { startOf } from "./timeline";
import type { Stage } from "./types";

export const rollOf = (access: ScheduleAccess) =>
  access.studentId.replace("student:", "");

/** What a student has finished, by lesson. */
export async function loadSteps(access: ScheduleAccess) {
  const rows = await getScheduleDb()
    .select({ lesson: lessonSteps.lesson, step: lessonSteps.step })
    .from(lessonSteps)
    .where(eq(lessonSteps.roll, rollOf(access)));
  const steps = new Map<string, Step[]>();
  for (const { lesson, step } of rows)
    steps.set(lesson, [...(steps.get(lesson) ?? []), step]);
  return steps;
}

/**
 * Past questions of a lesson, in the order of `ids`, and how they went. Only
 * those they may open in the question bank.
 */
export async function lessonQuestions(access: ScheduleAccess, ids: string[]) {
  const codes = [...(await openCourses(access))];
  const rows = await getScheduleDb()
    .select({
      id: questions.id,
      body: questions.body,
      marks: questions.marks,
      papers: questions.papers,
      right: questionTries.right,
    })
    .from(questions)
    .leftJoin(
      questionTries,
      and(
        eq(questionTries.questionId, questions.id),
        eq(questionTries.roll, rollOf(access)),
      ),
    )
    .where(
      and(
        inArray(questions.id, ids),
        inArray(questions.courseCode, codes),
        ne(questions.state, "retired"),
      ),
    );
  return ids.flatMap((id) => {
    const row = rows.find((one) => one.id === id);
    if (!row) return [];
    const { body, ...rest } = row;
    return [{ ...rest, body: gist(drawFormulas(body)) }];
  });
}
export type LessonQuestion = Awaited<
  ReturnType<typeof lessonQuestions>
>[number];

/** How many different questions to write are ready at once. */
const WRITTEN_ROUNDS = 3;

/** Stays the same all day, so an answer on paper still fits after a reload. */
export const paperSeed = (roll: string, lesson: string, day: string) =>
  createHash("sha256")
    .update([roll, lesson, day].join())
    .digest()
    .readUInt32BE();

/** Draws the formulas here, so the browser never needs KaTeX. */
export function readyLesson(
  lesson: RecordedLesson,
  seed = Math.floor(Math.random() * 2 ** 31),
  /** For the questions to write on paper. */
  paper = seed,
): ReadyLesson {
  const { id, title, scenes, track, viva = [], written = [] } = lesson;
  const draw = (text: string) => drawFormulas(text);
  const all = (texts: string[]) => texts.map(draw);
  return {
    id,
    title,
    recap: scenes.findIndex((scene) => scene.id === lesson.recap),
    track: {
      // The name changes with the recording, so nobody hears an old one.
      src: `/lessons/${id}.mp3?v=${track.sounds}`,
      begin: 0,
      seconds: track.seconds,
      lines: track.lines,
    },
    scenes: scenes.map(({ stop, lines, ...scene }) => ({
      id: scene.id,
      title: scene.title,
      lines: lines.map(({ say, text, cue, formula }) => ({
        text: draw(text ?? say),
        // An empty one takes the last one away.
        formula:
          formula === undefined ? undefined : draw(formula && `$${formula}$`),
        cue,
      })),
      stop: stop && {
        question: draw(stop.question),
        choices: all(stop.choices),
        answer: stop.answer,
        because: draw(stop.because),
      },
    })),
    stages: Object.fromEntries(
      Object.entries(lesson.stages ?? {}).map(([name, stage]) => [
        name,
        readyStage(stage),
      ]),
    ),
    seed,
    paper,
    practice: tasksOf(lesson, seed).map(({ ask, why, ...task }) => {
      const texts = { ask: draw(ask), why: draw(why) };
      switch (task.kind) {
        case "number":
          return {
            ...task,
            ...texts,
            unit: task.unit && draw(task.unit),
          } as ReadyTask;
        case "choice":
          return { ...task, ...texts, choices: all(task.choices) };
        case "order":
          return { ...task, ...texts, items: all(task.items) };
        case "sort":
          return {
            ...task,
            ...texts,
            bins: all(task.bins),
            items: all(task.items),
          };
      }
    }),
    written: Array.from({ length: written.length && WRITTEN_ROUNDS }, (_, i) =>
      written.map((make) => {
        const { ask, guide, figure } = make(randomFrom(paper + i + 1));
        return {
          ask: draw(ask),
          guide: guide.map(([marks, text]) => ({ marks, text: draw(text) })),
          figure: figure && {
            label: figure.label,
            shapes: shapesOf(figure.draw),
          },
        };
      }),
    ).flat(),
    viva: viva.map(({ ask, say }) => ({ ask: draw(ask), say: draw(say) })),
    goals:
      id === "equation-to-circuit"
        ? rounds.map(({ hint }) => ({ ask: [], hint: draw(hint) }))
        : (plays[id]?.goals ?? []).map(({ ask, hint }) => ({
            ask: draw(ask),
            hint: draw(hint),
          })),
  };
}

/** What is needed to go over a lesson again: its end, and two questions. */
export function readyReview(
  lesson: RecordedLesson,
  seed?: number,
): ReadyLesson {
  const all = readyLesson(lesson, seed);
  const { scenes, track, practice, viva } = all;
  const [short] = scenes.slice(all.recap);
  // The short version is the last scene, so the voice stops by itself after it.
  const lines = track.lines.slice(-short.lines.length);
  return {
    ...all,
    recap: 0,
    scenes: [short],
    track: { ...track, begin: startOf(lines, 0), lines },
    practice: twoOf(practice, all.seed),
    viva: practice.length ? [] : twoOf(viva, all.seed),
    written: [],
    goals: [],
  };
}

function readyStage(stage: Stage): ReadyStage {
  const all = (texts: string[]) => texts.map((text) => drawFormulas(text));
  if ("draw" in stage)
    return {
      kind: "drawing",
      label: stage.label,
      shapes: shapesOf(stage.draw),
    };
  if ("rows" in stage)
    return { kind: "table", head: all(stage.head), rows: stage.rows.map(all) };
  return "steps" in stage
    ? { kind: "list", numbered: true, items: all(stage.steps) }
    : { kind: "list", numbered: false, items: all(stage.points) };
}
