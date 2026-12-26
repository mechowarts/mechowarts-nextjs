// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import FocusTimer from "./timer";
import { changeTimer } from "@/lib/focus/actions";
import { useFocus } from "@/lib/focus/store";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/focus/actions", () => ({ changeTimer: vi.fn() }));
vi.mock("@/lib/focus/chime", () => ({ prepareChime: vi.fn() }));
beforeEach(() => {
  localStorage.clear();
  useFocus.setState({
    asOf: 0,
    session: null,
    finished: null,
    endedId: null,
    choice: null,
  });
});
afterEach(cleanup);

const timer = (minutes = 50) => (
  <FocusTimer
    roll="2408020"
    courses={[]}
    initial={null}
    today={{ count: 2, minutes, lastId: "last", lastXp: 25 }}
    serverNow={1}
  />
);
const button = (name: string) =>
  screen.queryByRole<HTMLButtonElement>("button", { name });

it("starts at once and is usable as soon as the server answers", async () => {
  const user = userEvent.setup();
  const answer =
    Promise.withResolvers<Awaited<ReturnType<typeof changeTimer>>>();
  vi.mocked(changeTimer).mockReturnValue(answer.promise);
  render(timer());
  await user.click(button("Start focus")!);
  expect(button("Pause")?.disabled).toBe(true);

  const now = Date.now();
  await act(async () =>
    answer.resolve({
      now,
      session: {
        id: "one",
        roll: "2408020",
        courseId: null,
        minutes: 25,
        endsAt: new Date(now + 25 * 60_000),
        pausedMs: null,
      },
    }),
  );
  expect(button("Pause")?.disabled).toBe(false);
});

it("offers the break first once a session is finished", async () => {
  render(timer());
  expect(screen.getByText("50 min today in 2 sessions.")).toBeTruthy();
  act(() => useFocus.setState({ finished: "focus" }));
  const labels = screen
    .getAllByRole("button")
    .map((node) => node.textContent)
    .filter((text) => /focus|break/.test(text ?? ""));
  expect(labels).toEqual(["5 min break", "Start focus"]);
});

it("goes back to the last known timer when the change fails", async () => {
  const user = userEvent.setup();
  vi.mocked(changeTimer).mockRejectedValue(new Error("offline"));
  render(timer());
  await user.click(button("Start focus")!);
  expect(button("Start focus")?.disabled).toBe(false);
  expect(screen.getByText(/Couldn’t update the timer/)).toBeTruthy();
});

it("says what a session earned, and when the day is full", () => {
  const { rerender } = render(timer());
  act(() => useFocus.setState({ finished: "focus", endedId: "last" }));
  expect(screen.getByText("Focus complete. You earned 25 XP.")).toBeTruthy();
  rerender(timer(125));
  expect(screen.getByRole("status").textContent).toContain(
    "You have earned all the focus XP for today.",
  );
  // The server has not counted the newest session yet.
  act(() => useFocus.setState({ endedId: "newer" }));
  expect(screen.getByRole("status").textContent).toContain(
    "Your study time has been recorded.",
  );
});

it("keeps the course and length of the last session", async () => {
  const user = userEvent.setup();
  const courses = ["one", "two"].map((id) => ({
    id,
    code: "MTE " + id,
    title: id,
  }));
  const page = (selected?: string) => (
    <FocusTimer
      roll="2408020"
      courses={courses as never}
      initial={null}
      selected={selected}
      today={{ count: 0, minutes: 0, lastId: null, lastXp: 0 } as never}
      serverNow={1}
    />
  );
  vi.mocked(changeTimer).mockResolvedValue({ now: 2, session: null });
  render(page("two"));
  await user.click(button("50 min")!);
  await user.click(button("Start focus")!);
  expect(changeTimer).toHaveBeenLastCalledWith("2408020", {
    type: "start",
    minutes: 50,
    courseId: "two",
  });

  // A reload, without the course in the address.
  cleanup();
  useFocus.setState({ choice: null });
  const { unmount } = render(page());
  expect(button("50 min")?.getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("combobox").textContent).toContain("MTE two");

  // The course is not there in a new semester.
  unmount();
  courses.pop();
  render(page());
  expect(screen.getByRole("combobox").textContent).toContain("General study");
});
