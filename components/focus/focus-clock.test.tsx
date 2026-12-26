// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/sonner";
import FocusClock from "./focus-clock";
import { playChime } from "@/lib/focus/chime";
import { BREAK_MS, useFocus } from "@/lib/focus/store";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ refresh }),
}));
vi.mock("@/lib/focus/chime", () => ({ playChime: vi.fn() }));

const start = Date.parse("2026-12-24T10:00:00Z");
const session = {
  id: "one",
  courseId: null,
  minutes: 15,
  endsAt: new Date(start + 15 * 60_000),
  pausedMs: null,
};
beforeEach(() => {
  vi.useFakeTimers({ now: start });
  vi.clearAllMocks();
  localStorage.clear();
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  document.title = "Mechowarts";
  useFocus.setState({
    asOf: 0,
    session: null,
    breakEndsAt: null,
    finished: null,
    endedId: null,
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
const page = (now: number) => (
  <>
    <FocusClock initial={{ session, now }} />
    <Toaster />
  </>
);
const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
// A toast leaves in steps, and each one waits for the one before.
const moveToasts = async () => {
  for (let step = 0; step < 3; step++)
    await act(() => vi.advanceTimersByTimeAsync(300));
};

it("counts down in the tab title and announces the end once", async () => {
  const { rerender } = render(page(start));
  pass(1000);
  expect(document.title).toBe("14:59 · Mechowarts");

  pass(15 * 60_000);
  await moveToasts();
  expect(screen.getByText("Focus complete")).toBeTruthy();
  expect(document.title).toBe("Mechowarts");
  expect(refresh).toHaveBeenCalledTimes(1);

  // The server's clock is a little behind, so it still sees a running timer.
  rerender(page(start + 899_000));
  pass(5000);
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(playChime).toHaveBeenCalledTimes(1);

  act(() => screen.getByRole("button", { name: "5 min break" }).click());
  await moveToasts();
  expect(screen.queryByText("Focus complete")).toBeNull();
  rerender(page(start + 899_500));
  pass(BREAK_MS + 1000);
  await moveToasts();
  expect(screen.getByText("Break over")).toBeTruthy();
  expect(playChime).toHaveBeenCalledTimes(2);
});
