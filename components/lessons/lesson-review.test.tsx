// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { readyReview } from "@/lib/lessons/data";
import { lessons } from "@/lib/lessons/lessons";
import type { Task } from "@/lib/lessons/types";
import KeepOpen from "./keep-open";
import LessonReview from "./lesson-review";

const { finishReview, refresh } = vi.hoisted(() => ({
  finishReview: vi.fn(),
  refresh: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ getScheduleDb: vi.fn() }));
vi.mock("@/lib/lessons/actions", () => ({ finishReview }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const task = (n: number): Task => ({
  kind: "number",
  ask: `Question ${n}`,
  answer: n,
  within: 2,
  why: "",
});
const motor = lessons.find(({ id }) => id === "dc-motor")!;
/** The same lesson, with questions that are easy to answer here. */
const lesson = readyReview(
  { ...motor, practice: () => [1, 2, 3].map(task) },
  7,
);
const show = (props = {}) =>
  render(<LessonReview lesson={lesson} back="/course?a=1" {...props} />);
const press = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));
/** The page loads again a moment after something was saved. */
const save = (name: string) =>
  act(async () => {
    press(name);
    await vi.advanceTimersByTimeAsync(1);
  });
const answer = (value: number) => {
  fireEvent.change(screen.getByRole("textbox"), {
    target: { value: String(value) },
  });
  press("Check");
};
const asked = () => Number(screen.getByText(/^Question/).textContent!.slice(9));
/** Buttons that are filled. A screen has one at most. */
const filled = () =>
  [...document.querySelectorAll('[data-variant="default"]')].map((one) =>
    one.textContent!.trim(),
  );
const player = () => document.querySelector("audio")!;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-26T12:00:00+06:00") });
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const paused = new WeakMap<object, boolean>();
  vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockImplementation(
    function (this: object) {
      return paused.get(this) ?? true;
    },
  );
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(
    async function (this: HTMLMediaElement) {
      paused.set(this, false);
      fireEvent.play(this);
    },
  );
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    paused.set(this, true);
    fireEvent.pause(this);
  });
});
afterEach(() => {
  cleanup();
  finishReview.mockReset();
  refresh.mockReset();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("has a short version and two questions for every lesson", () => {
  for (const one of lessons) {
    const { scenes, track, practice } = readyReview(one, 3);
    expect(scenes.map(({ id }) => id)).toEqual([one.recap]);
    expect(track.lines).toEqual(one.track.lines.slice(-scenes[0].lines.length));
    expect(track.begin, one.id).toBeCloseTo(track.lines[0].start - 0.5);
    // It says "1 min", so the voice may take half of that and a bit.
    expect(track.seconds - track.begin, one.id).toBeLessThan(45);
    expect(practice, one.id).toHaveLength(2);
  }
});

it("plays only the short version, from its first sound", async () => {
  show();
  expect(filled()).toEqual(["Play, 20 seconds"]);
  expect(screen.getByText(/^0:00 \/ 0:2\d$/)).toBeTruthy();
  await act(async () => press(/^Play/));
  const { begin, lines, seconds } = lesson.track;
  expect(player().currentTime).toBeCloseTo(begin);
  for (const { end } of lines) {
    player().currentTime = end;
    fireEvent.timeUpdate(player());
  }
  expect(filled()).toEqual(["Pause"]);
  player().currentTime = seconds;
  player().pause();
  fireEvent.ended(player());
  // Now the questions are next. Watching again starts at the same place.
  expect(filled()).toEqual(["Answer two questions"]);
  await act(async () => press("Watch again"));
  expect(player().currentTime).toBeCloseTo(begin);
});

it("asks two questions, brings a wrong one back, and says what comes next", async () => {
  finishReview.mockResolvedValue({
    ok: true,
    data: { xp: 5, back: "2027-01-05" },
  });
  show();
  // Nobody has to listen first.
  press("Answer two questions");
  expect(document.activeElement).toBe(document.querySelector(".lesson"));
  const first = asked();
  answer(first + 1);
  press("Try it again later");
  const second = asked();
  expect(second).not.toBe(first);
  answer(second);
  press("Next");
  expect(asked()).toBe(first);
  answer(first);
  expect(finishReview).not.toHaveBeenCalled();
  await save("Finish");
  expect(finishReview).toHaveBeenCalledWith({
    lesson: "dc-motor",
    seed: 7,
    answers: [first, second],
  });
  expect(screen.getByRole("status").textContent).toContain(
    "Done. You earned 5 XP.It comes back on 5 January.",
  );
  expect(filled()).toEqual(["Back to the course"]);
  expect(screen.getByRole("link").getAttribute("href")).toBe("/course?a=1");
});

it("saves the same answers again after a problem", async () => {
  finishReview.mockRejectedValueOnce(new Error("offline"));
  finishReview.mockResolvedValue({ ok: true, data: { xp: 5 } });
  show();
  press("Answer two questions");
  answer(asked());
  press("Next");
  answer(asked());
  await save("Finish");
  expect(screen.getByRole("alert").textContent).toMatch(/could not reach/);
  expect(screen.getByText("Both questions are right.")).toBeTruthy();
  await save("Save it again");
  expect(finishReview.mock.calls[1]).toEqual(finishReview.mock.calls[0]);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("status").textContent).toContain(
    "It does not come back.",
  );
});

it("asks questions of the viva when a lesson has nothing else", async () => {
  finishReview.mockResolvedValue({ ok: true, data: { xp: 5 } });
  const lab = lessons.find(({ viva }) => viva)!;
  show({ lesson: readyReview({ ...lab, practice: undefined }, 7) });
  press("Answer two questions");
  expect(screen.getByText("2 questions left")).toBeTruthy();
  press("Show an answer");
  press("I said that");
  press("Show an answer");
  await save("I said that");
  expect(finishReview).toHaveBeenCalledWith({
    lesson: lab.id,
    seed: 7,
    answers: [],
  });
});

it("stays open when the page loads again", () => {
  const page = (text: string) => <KeepOpen key="dc-motor">{text}</KeepOpen>;
  const { rerender } = render(page("The review"));
  rerender(page("The whole lesson"));
  expect(screen.getByText("The review")).toBeTruthy();
});
