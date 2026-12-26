import { beforeEach, expect, it, vi } from "vitest";
import { finishStep } from "./actions";
import { tasksOf } from "./check";
import { lessons } from "./lessons";

const saved = vi.hoisted(() => new Set<string>());
vi.mock("server-only", () => ({}));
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
beforeEach(() => saved.clear());

const lesson = "equation-to-circuit";
const right = [
  { minus1: 20, minus2: 10 },
  { minus1: 60, minus2: 20, top: 30, bottom: 20 },
  { minus1: 30, ground: 20 },
];
/** The lesson with circuits, which has no questions. */
const built = (circuits?: typeof right) =>
  finishStep({
    lesson,
    step: "build",
    practised: { seed: 1, answers: [], settings: [], circuits },
  });

it("pays a step once", async () => {
  expect(await finishStep({ lesson, step: "watch" })).toEqual({
    ok: true,
    data: { xp: 10 },
  });
  expect(await finishStep({ lesson, step: "watch" })).toEqual({
    ok: true,
    data: { xp: 0 },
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
  const answers = tasksOf(motor, 7).map((task) =>
    task.kind === "order"
      ? task.answer.map((_, place) => task.answer.indexOf(place))
      : task.answer,
  );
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
