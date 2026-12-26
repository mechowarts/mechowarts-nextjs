// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { paperSeed, readyLesson } from "@/lib/lessons/data";
import { lessons } from "@/lib/lessons/lessons";
import { RESISTORS } from "@/lib/lessons/op-amp";
import LessonPlan from "./lesson-plan";

const { finishStep } = vi.hoisted(() => ({ finishStep: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ getScheduleDb: vi.fn() }));
vi.mock("@/lib/lessons/actions", () => ({ finishStep }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

const find = (name: string) => lessons.find(({ id }) => id === name)!;
const lesson = readyLesson(find("equation-to-circuit"), 1);
const { lines } = lesson.track;
const show = (props: Partial<Parameters<typeof LessonPlan>[0]> = {}) =>
  render(
    <LessonPlan
      lesson={lesson}
      done={[]}
      back="/course"
      past={<p>The past questions</p>}
      {...props}
    />,
  );
const press = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));
/** What the page says a moment after something was saved. */
const result = async () => (await screen.findByRole("status")).textContent;

/** Lets the picture catch up with the voice. */
const frame = () =>
  act(() => new Promise((done) => setTimeout(done, 40)) as Promise<void>);
const player = () => document.querySelector("audio")!;
/** A browser pauses first when a track is over. */
const end = () => {
  player().pause();
  fireEvent.ended(player());
};
const hearUntil = async (seconds: number) => {
  player().currentTime = seconds;
  await frame();
};

/** What was scrolled into view. */
const shown: Element[] = [];
beforeEach(() => {
  shown.length = 0;
  Element.prototype.scrollIntoView = function () {
    shown.push(this);
  };
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  // jsdom has no sound, so this only remembers whether it would play.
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
  finishStep.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const question = () => screen.queryByRole("region", { name: "Quick question" });

it("stops to ask at the end of a part, and goes on after the answer", async () => {
  show();
  press("Play, 3 minutes");
  press("The plus term");
  await frame();
  // The part before it has a question too. Skipping a part skips it.
  expect(question()).toBeNull();
  expect(player().paused).toBe(false);

  const last = lesson.scenes
    .slice(0, 4)
    .reduce((sum, scene) => sum + scene.lines.length, -1);
  await hearUntil(lines[last].end);
  expect(question()).toBeNull();
  await hearUntil(lines[last].end + 0.4);
  expect(player().paused).toBe(true);
  fireEvent.click(within(question()!).getAllByRole("button")[0]);
  expect(within(question()!).getByText("Not quite.")).toBeTruthy();
  press("Go on");
  await frame();
  expect(question()).toBeNull();
  expect(player().paused).toBe(false);
  // All of the next line is still to come.
  expect(player().currentTime).toBeLessThan(lines[last + 1].start - 0.5);
});

it("starts a sentence again after a pause", async () => {
  show();
  press("Play, 3 minutes");
  await hearUntil(lines[1].start + 2);
  press("Pause");
  press("Play");
  await frame();
  expect(player().currentTime).toBeCloseTo(lines[1].start - 0.5);
});

it("only counts a lesson that was heard", async () => {
  finishStep.mockResolvedValue({ ok: true, data: { xp: 10 } });
  show();
  press("Play, 3 minutes");
  await hearUntil(lines.at(-1)!.end);
  end();
  expect(finishStep).not.toHaveBeenCalled();
  expect(screen.getByRole("status").textContent).toMatch(/You skipped a part/);
  press("Play what you skipped");
  expect(screen.queryByText(/You skipped a part/)).toBeNull();
  expect(player().currentTime).toBeCloseTo(lines[0].start - 0.5);
  for (const { end } of lines) {
    await hearUntil(end);
    if (question()) {
      fireEvent.click(within(question()!).getAllByRole("button")[0]);
      press("Go on");
    }
  }
  end();
  expect(await result()).toContain("You earned 10 XP");
  expect(finishStep).toHaveBeenCalledWith({
    lesson: lesson.id,
    step: "watch",
    practised: undefined,
  });
  press("Next: build");
  expect(
    screen.getByRole("region", { name: "Build the circuit" }),
  ).toBeTruthy();
});

it("follows the voice when another tab is open", async () => {
  show();
  // No frames are drawn then.
  vi.stubGlobal("requestAnimationFrame", () => 0);
  press("Play, 3 minutes");
  await hearUntil(lines[1].start);
  expect(screen.queryByText(/design the op-amp circuit/)).toBeNull();
  fireEvent.timeUpdate(player());
  expect(screen.getByText(/design the op-amp circuit/)).toBeTruthy();
});

it("shows only the reminder when it was watched before", () => {
  show({ done: ["watch", "build", "write"] });
  // Everything is done, so the past questions come first.
  expect(screen.getByText("The past questions")).toBeTruthy();
  press(/Remember/);
  expect(screen.getByRole("button", { name: "Play, 30 seconds" })).toBeTruthy();
});

it("brings a wrong answer back until everything was right once", async () => {
  finishStep.mockResolvedValue({ ok: true, data: { xp: 20 } });
  const motor = readyLesson(find("dc-motor"), 7);
  show({ lesson: motor, done: ["watch"] });
  const all = (role: string, inside = document.body) =>
    within(inside).getAllByRole(role);
  const given: (number | number[])[] = [];
  const count = motor.practice.length;
  // The first one wrong, and then all of them right.
  const turns = [...motor.practice.keys(), 0];
  for (const [turn, at] of turns.entries()) {
    const task = motor.practice[at];
    given[at] = task.answer;
    if (task.kind === "number") {
      const value = turn ? task.answer : task.answer + 50;
      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: String(value) },
      });
      press("Check");
    } else if (task.kind === "choice")
      fireEvent.click(all("button").slice(-4)[task.answer]);
    else if (task.kind === "order") {
      const right = task.answer.map((_, place) => task.answer.indexOf(place));
      const items = all("button").slice(-1 - right.length, -1);
      for (const item of right) fireEvent.click(items[item]);
      press("Check");
      given[at] = right;
    } else {
      const items = all("group");
      task.answer.forEach((bin, i) =>
        fireEvent.click(all("button", items[i])[bin]),
      );
      press("Check");
    }
    expect(screen.getByText(turn ? /That is right/ : /Not quite/)).toBeTruthy();
    expect(
      screen.getByText(`${Math.max(0, turn - 1)} of ${count} right`),
    ).toBeTruthy();
    press(turn === count ? "Finish" : turn ? "Next" : "Try it again later");
  }
  expect(finishStep).toHaveBeenCalledWith({
    lesson: "dc-motor",
    step: "build",
    practised: { seed: 7, answers: given, settings: [] },
  });
});

it("ends with an answer on paper that students mark themselves", async () => {
  finishStep.mockResolvedValue({ ok: true, data: { xp: 20 } });
  show({ lesson: readyLesson(find("dc-motor"), 7), done: ["watch", "build"] });
  press("Mark my answer");
  for (const box of screen.getAllByRole("checkbox").slice(0, 2))
    fireEvent.click(box);
  press("I got 2 of 5");
  expect(await result()).toBe("Finished. You earned 20 XP.");
  expect(finishStep).toHaveBeenCalledWith({
    lesson: "dc-motor",
    step: "write",
    practised: undefined,
  });
  press("Next: past questions");
  expect(screen.getByText("The past questions")).toBeTruthy();
  // It starts at its top, although the button was at the end of the last one.
  expect(shown.at(-1)).toBe(
    screen.getByRole("list", { name: "Steps of this lesson" }),
  );
});

it("says what was learned, and leads on to the next lesson", async () => {
  finishStep.mockResolvedValue({
    ok: true,
    data: { xp: 20, learned: ["Definition", "Working principle"] },
  });
  show({
    lesson: readyLesson(find("dc-motor"), 7),
    done: ["watch", "build"],
    past: undefined,
    next: { href: "/next", title: "Speed control" },
  });
  press("Mark my answer");
  press("I got 0 of 5");
  expect(await result()).toBe(
    "Finished. You earned 20 XP. Definition and Working principle are ticked as learned in your syllabus.",
  );
  const href = (name: string) =>
    screen.getByRole("link", { name }).getAttribute("href");
  expect(href("Next lesson")).toBe("/next");
  expect(href("Back to the course")).toBe("/course");
});

it("says what the topic still needs", async () => {
  finishStep.mockResolvedValue({
    ok: true,
    data: { xp: 20, learned: [], left: { topic: "Definition", lessons: 2 } },
  });
  show({ lesson: readyLesson(find("dc-motor"), 7), done: ["watch", "build"] });
  press("Mark my answer");
  press("I got 0 of 5");
  expect(await result()).toBe(
    "Finished. You earned 20 XP. 2 more lessons finish the topic Definition.",
  );
});

it("asks the same written question for a whole day", () => {
  const motor = find("dc-motor");
  const written = (roll: string, day: string) =>
    JSON.stringify(
      readyLesson(motor, undefined, paperSeed(roll, motor.id, day)).written,
    );
  const today = written("2408001", "2026-12-26");
  expect(written("2408001", "2026-12-26")).toBe(today);
  expect(written("2408001", "2026-12-27")).not.toBe(today);
  expect(written("2408002", "2026-12-26")).not.toBe(today);
});

it("builds three circuits, and saves them again when the network fails", async () => {
  finishStep.mockRejectedValueOnce(new Error("offline"));
  finishStep.mockResolvedValue({ ok: true, data: { xp: 20 } });
  show({ done: ["watch"] });
  const circuits = [
    [20, 10],
    [60, 20, 30, 20],
    [30, 20],
  ];
  for (const [round, values] of circuits.entries()) {
    const next = round === 2 ? "Finish" : "Next circuit";
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: next }).disabled,
    ).toBe(true);
    values.forEach((value, i) =>
      fireEvent.change(screen.getAllByRole("slider")[i], {
        target: { value: RESISTORS.indexOf(value) },
      }),
    );
    press(next);
  }
  const problem = await screen.findByRole("alert");
  expect(problem.textContent).toMatch(/could not reach/);
  // It is below the lesson, where nobody would look.
  await waitFor(() => expect(shown.at(-1)?.contains(problem)).toBe(true));
  press("Save it again");
  await result();
  expect(finishStep).toHaveBeenLastCalledWith({
    lesson: lesson.id,
    step: "build",
    practised: {
      seed: 1,
      answers: [],
      settings: [],
      circuits: [
        { minus1: 20, minus2: 10 },
        { minus1: 60, minus2: 20, top: 30, bottom: 20 },
        { minus1: 30, ground: 20 },
      ],
    },
  });
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("status").textContent).toContain("You earned 20 XP");
});
