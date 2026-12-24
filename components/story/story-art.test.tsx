// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Hands } from "./scenes";
import StoryArt from "./story-art";

const motion = vi.hoisted(() => ({ still: false }));
vi.mock("@/lib/use-reduced-motion", () => ({
  useReducedMotion: () => motion.still,
}));
beforeEach(() => {
  vi.useFakeTimers();
  motion.still = false;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const title = () => screen.getByRole("heading").textContent;
const wait = () => act(() => vi.advanceTimersByTime(8000));

it("tells the years in order and starts again", () => {
  render(<StoryArt />);
  const seen = [title()];
  for (let i = 0; i < 5; i++) {
    wait();
    seen.push(title());
  }
  expect(seen).toEqual([
    "One tiny light.",
    "Follow the light.",
    "A few more hands.",
    "Caps in the air.",
    "Which road would you take?",
    "One tiny light.",
  ]);
});

it("pauses, and stays on a year you choose", () => {
  render(<StoryArt />);
  fireEvent.click(screen.getByRole("button", { name: "Pause the story" }));
  wait();
  expect(title()).toBe("One tiny light.");
  fireEvent.click(screen.getByRole("button", { name: "Show year four" }));
  wait();
  expect(title()).toBe("Caps in the air.");
  fireEvent.click(screen.getByRole("button", { name: "Play the story" }));
  wait();
  expect(title()).toBe("Which road would you take?");
});

it("never moves by itself when less motion is asked for", () => {
  motion.still = true;
  render(<StoryArt />);
  wait();
  expect(title()).toBe("One tiny light.");
  expect(screen.queryByRole("button", { name: /the story/ })).toBeNull();
});

it("starts the arm even when the first frame is older than the clock", () => {
  const frames: FrameRequestCallback[] = [];
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) =>
    frames.push(run),
  );
  const early = performance.now() - 50;
  const { container } = render(<Hands moving />);
  for (let i = 0; i < 12; i++) act(() => frames.shift()?.(early + i * 900));
  expect(container.querySelector("svg")?.innerHTML).not.toContain("NaN");
  vi.unstubAllGlobals();
});
