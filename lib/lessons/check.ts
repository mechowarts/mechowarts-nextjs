import { allBuilt, type Chosen } from "./op-amp";
import { plays } from "./plays";
import { isRight, randomFrom, type Given } from "./tasks";
import type { Lesson, Values } from "./types";

export const tasksOf = ({ practice }: Lesson, seed: number) =>
  practice?.(randomFrom(seed)) ?? [];

/** What a student did in the step where they practise. */
export type Practised = {
  seed: number;
  /** One for each question. */
  answers: Given[];
  /** What the play was set to for each of its goals. */
  settings: Values[];
  /** The resistors of every circuit, in the lesson that builds them. */
  circuits?: Chosen[];
};

/** Whether everything is right. The server asks this before it pays XP. */
export function allRight(
  lesson: Lesson,
  { seed, answers, settings, circuits }: Practised,
) {
  if (lesson.id === "equation-to-circuit") return allBuilt(circuits ?? []);
  const tasks = tasksOf(lesson, seed);
  const goals = plays[lesson.id]?.goals ?? [];
  return (
    answers.length === tasks.length &&
    tasks.every((task, i) => isRight(task, answers[i])) &&
    settings.length === goals.length &&
    goals.every((goal, i) => goal.done(settings[i]))
  );
}
