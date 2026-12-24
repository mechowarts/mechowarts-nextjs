// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BREAK_MS, restoreBreak, useFocus } from "./store";

const session = {
  id: "one",
  courseId: null,
  minutes: 25,
  endsAt: new Date("2026-12-24T10:25:00Z"),
  pausedMs: null,
};
beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-24T10:00:00Z") });
  localStorage.clear();
  useFocus.setState({
    asOf: 0,
    session: null,
    breakEndsAt: null,
    finished: null,
    endedId: null,
  });
});
afterEach(() => vi.useRealTimers());

describe("focus store", () => {
  it("ignores an older page that still thinks the timer is idle", () => {
    const { sync } = useFocus.getState();
    sync({ session, now: 2000 });
    sync({ session: null, now: 1000 });
    expect(useFocus.getState().session?.id).toBe("one");
    sync({ session: null, now: 3000 });
    expect(useFocus.getState().session).toBeNull();
  });

  it("keeps a break across a reload, but not one that has ended", () => {
    useFocus.getState().setBreak(Date.now() + BREAK_MS);
    useFocus.setState({ breakEndsAt: null });
    restoreBreak();
    expect(useFocus.getState().breakEndsAt).toBe(Date.now() + BREAK_MS);

    useFocus.setState({ breakEndsAt: null });
    vi.advanceTimersByTime(BREAK_MS + 1);
    restoreBreak();
    expect(useFocus.getState().breakEndsAt).toBeNull();
  });

  it("finishes a session once, even if the server's clock is behind", () => {
    const { finish, sync } = useFocus.getState();
    sync({ session, now: 1 });
    finish("focus");
    sync({ session, now: 2 });
    expect(useFocus.getState()).toMatchObject({
      session: null,
      finished: "focus",
    });
    sync({ session: { ...session, id: "two" }, now: 3 });
    expect(useFocus.getState()).toMatchObject({
      session: { id: "two" },
      finished: null,
    });
  });

  it("remembers what finished until something new starts", () => {
    const { finish, setBreak, sync } = useFocus.getState();
    sync({ session, now: 1 });
    finish("focus");
    expect(useFocus.getState()).toMatchObject({
      session: null,
      finished: "focus",
    });
    setBreak(Date.now() + BREAK_MS);
    expect(useFocus.getState().finished).toBeNull();
    finish("break");
    expect(useFocus.getState()).toMatchObject({
      breakEndsAt: null,
      finished: "break",
    });
  });
});
