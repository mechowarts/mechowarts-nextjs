import { beforeEach, expect, it, vi } from "vitest";
import { finishReview, finishStep } from "./actions";
import { tasksOf, twoOf } from "./check";
import { learnTopics } from "./learned";
import { lessons } from "./lessons";
import { saveReview } from "./reviews";
import type { Task } from "./types";

const saved = vi.hoisted(() => new Set<string>());
vi.mock("server-only", () => ({}));
vi.mock("./reviews", () => ({ saveReview: vi.fn() }));
vi.mock("./learned", () => ({
  learnTopics: vi.fn(async () => ({ learned: [] })),
}));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => ({ studentId: "student:2408001" }),
}));
vi.mock("@/db", () => ({
  getScheduleDb: () => ({
    insert: () => ({
      values: (row: { roll: string; lesson: string; step: string }) => ({
        onConflictDoNothing: () => ({
          returning: async () => {
            const key = [row.roll, row.lesson, row.step].join();
            if (saved.has(key)) return [];
            saved.add(key);
            return [{ step: row.step }];
          },
        }),
      }),
    }),
  }),
}));
beforeEach(() => {
  saved.clear();
  vi.mocked(saveReview).mockReset();
});

/** What a student gives when they know it. */
const solve = (tasks: Task[]) =>
  tasks.map((task) =>
    task.kind === "order"
      ? task.answer.map((_, place) => task.answer.indexOf(place))
      : task.answer,
  );

const lesson = "equation-to-circuit";
const right = [
  { minus1: 20, minus2: 10 },
  { minus1: 60, minus2: 20, top: 30, bottom: 20 },
  { minus1: 30, ground: 20 },
];
/** The lesson with circuits, which asks nothing in this step. */
const built = (circuits?: typeof right) =>
  finishStep({
    lesson,
    step: "build",
    practised: { seed: 1, answers: [], settings: [], circuits },
  });

it("pays a step once, and says which topics it completed", async () => {
  vi.mocked(learnTopics).mockResolvedValueOnce({ learned: ["LVDT"] });
  expect(await finishStep({ lesson, step: "watch" })).toEqual({
    ok: true,
    data: { xp: 10, learned: ["LVDT"] },
  });
  expect(await finishStep({ lesson, step: "watch" })).toEqual({
    ok: true,
    data: { xp: 0, learned: [] },
  });
});

it("checks the circuits itself", async () => {
  for (const circuits of [undefined, [], right.slice(1), right.toReversed()])
    expect(await built(circuits)).toMatchObject({
      ok: false,
      error: "One of the answers is not right yet.",
    });
  expect(saved.size).toBe(0);
  expect(await built(right)).toMatchObject({ ok: true, data: { xp: 20 } });
});

it("checks the answers of a lesson with the numbers it had", async () => {
  const motor = lessons.find(({ id }) => id === "dc-motor")!;
  const answers = solve(tasksOf(motor, 7));
  const practise = (answers: (number | number[])[]) =>
    finishStep({
      lesson: motor.id,
      step: "build",
      practised: { seed: 7, answers, settings: [] },
    });
  for (const wrong of [[], answers.slice(1), answers.with(0, -5)])
    expect(await practise(wrong)).toMatchObject({ ok: false });
  expect(saved.size).toBe(0);
  expect(await practise(answers)).toMatchObject({ ok: true });
});

it("refuses lessons and steps that don't exist", async () => {
  for (const values of [
    { lesson: "nothing", step: "watch" },
    { lesson, step: "fly" },
    { lesson, step: "build" },
  ])
    expect(await finishStep(values as never)).toMatchObject({ ok: false });
  expect(saved.size).toBe(0);
});

it("checks the two questions of every lesson that comes back", async () => {
  vi.mocked(saveReview).mockResolvedValue({ xp: 5, back: "2027-01-05" });
  for (const [seed, { id, ...rest }] of lessons.entries()) {
    const tasks = twoOf(tasksOf({ id, ...rest }, seed), seed);
    expect(tasks, id).toHaveLength(2);
    const answers = solve(tasks);
    expect(await finishReview({ lesson: id, seed, answers }), id).toEqual({
      ok: true,
      data: { xp: 5, back: "2027-01-05" },
    });
    expect(saveReview).toHaveBeenLastCalledWith("2408001", id);
  }
});

it("saves nothing for a wrong answer, or for a lesson that is not due", async () => {
  const motor = lessons.find(({ id }) => id === "dc-motor")!;
  const answers = solve(twoOf(tasksOf(motor, 7), 7));
  const review = (values: object) =>
    finishReview({ lesson: motor.id, seed: 7, answers, ...values });
  for (const wrong of [
    { answers: [] },
    { answers: answers.slice(1) },
    { answers: answers.with(0, -5) },
    { answers: solve(tasksOf(motor, 7)) },
    { lesson: "nothing" },
    { seed: -1 },
  ])
    expect(await review(wrong)).toMatchObject({ ok: false });
  expect(saveReview).not.toHaveBeenCalled();
  expect(await review({})).toMatchObject({
    ok: false,
    error: "This lesson has not come back yet.",
  });
});
