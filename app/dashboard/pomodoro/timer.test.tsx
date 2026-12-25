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
beforeEach(() => useFocus.setState({ asOf: 0, session: null, finished: null }));
afterEach(cleanup);

const timer = () => (
  <FocusTimer
    roll="2408020"
    courses={[]}
    initial={null}
    today={{ count: 2, minutes: 50 }}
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
