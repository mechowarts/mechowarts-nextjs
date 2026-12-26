import { allBuilt, type Chosen } from "./op-amp";
import { plays } from "./plays";
import { isRight, randomFrom, type Given } from "./tasks";
import type { Lesson, Task, Values } from "./types";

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

const answered = (tasks: Task[], answers: Given[]) =>
  answers.length === tasks.length &&
  tasks.every((task, i) => isRight(task, answers[i]));

/** Whether everything is right. The server asks this before it pays XP. */
export function allRight(
  lesson: Lesson,
  { seed, answers, settings, circuits }: Practised,
) {
  if (lesson.id === "equation-to-circuit") return allBuilt(circuits ?? []);
  const goals = plays[lesson.id]?.goals ?? [];
  return (
    answered(tasksOf(lesson, seed), answers) &&
    settings.length === goals.length &&
    goals.every((goal, i) => goal.done(settings[i]))
  );
}

/** The two that are asked when a lesson comes back. The seed decides which. */
export function twoOf<T>(all: T[], seed: number) {
  // Its own numbers, or the ones inside a question would decide it.
  const two = randomFrom(seed + 1)
    .mix([...all.keys()])
    .slice(0, 2);
  return all.filter((_, i) => two.includes(i));
}

/** Whether both questions of a lesson that came back are right. */
export const bothRight = (
  lesson: Lesson,
  { seed, answers }: Pick<Practised, "seed" | "answers">,
) => answered(twoOf(tasksOf(lesson, seed), seed), answers);
