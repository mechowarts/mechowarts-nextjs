// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { lessons } from "@/lib/lessons/lessons";
import { readyLesson } from "@/lib/lessons/data";
import { plays } from "@/lib/lessons/plays";
import type { Values } from "@/lib/lessons/types";
import Play from "./play";

vi.mock("server-only", () => ({}));
afterEach(cleanup);

const id = "measurement-errors";
const { knobs, goals } = plays[id];
const ready = readyLesson(
  lessons.find((lesson) => lesson.id === id)!,
  1,
);

/** The first setting, from coarse to fine, that reaches a goal. */
function solve(done: (values: Values) => boolean) {
  const [a, b] = knobs;
  for (let x = a.from; x <= a.to; x += a.step)
    for (let y = b.from; y <= b.to; y += b.step) {
      const values = {
        [a.id]: Number(x.toFixed(6)),
        [b.id]: Number(y.toFixed(6)),
      };
      if (done(values)) return values;
    }
  throw new Error("This goal can't be reached.");
}

it("goes on only when the goal is reached, and keeps every setting", () => {
  const onDone = vi.fn();
  render(<Play id={id} goals={ready.goals} onDone={onDone} />);
  const next = () =>
    screen.getByRole<HTMLButtonElement>("button", { name: /Next/ });
  expect(next().disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Give me a hint" }));
  expect(screen.queryByRole("button", { name: "Give me a hint" })).toBeNull();

  const answers = goals.map(({ done }) => solve(done));
  for (const values of answers) {
    for (const knob of knobs)
      fireEvent.change(
        screen.getByRole("slider", { name: new RegExp(knob.name) }),
        {
          target: { value: String(values[knob.id]) },
        },
      );
    expect(next().disabled).toBe(false);
    fireEvent.click(next());
  }
  expect(onDone).toHaveBeenCalledWith(answers);
});
