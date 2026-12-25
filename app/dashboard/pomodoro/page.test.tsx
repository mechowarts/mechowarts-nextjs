// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Pomodoro from "./page";
import Stats from "./stats/page";
import { focusStats } from "@/lib/focus/data";
vi.mock("@/lib/student-session", () => ({ requireStudent: vi.fn() }));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => ({
    studentId: "student:2308001",
    ownSeries: "23",
  }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/focus/actions", () => ({ changeTimer: vi.fn() }));
vi.mock("@/lib/focus/data", () => ({
  activeTimer: async () => ({ session: null, now: 0 }),
  tags: async () => [{ id: "one", code: "MTE 3101", title: "Control Systems" }],
  focusToday: async () => ({
    count: 0,
    minutes: 0,
    lastId: null,
    lastXp: 0,
  }),
  focusStats: vi.fn(async () => ({
    today: 25,
    minutes: 75,
    count: 3,
    week: "2026-12-19",
    daily: { "2026-12-20": 50, "2026-12-22": 25 },
    courses: [{ name: "Control Systems", minutes: 75 }],
    leaders: [{ roll: "2308001", minutes: 75 }],
  })),
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
it("shows the course code and leaves the leaderboard to the stats page", async () => {
  render(await Pomodoro({ searchParams: Promise.resolve({ course: "one" }) }));
  expect(screen.getByRole("combobox").textContent).toBe(
    "MTE 3101 · Control Systems",
  );
  expect(focusStats).not.toHaveBeenCalled();
});
it("shows personal totals and series rankings on the stats route", async () => {
  render(await Stats());
  expect(focusStats).toHaveBeenCalledWith("2308001");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "1 h 15 min of focus this week",
  );
  expect(
    screen.getByText("25 min of it today. 3 sessions finished this week."),
  ).toBeTruthy();
  const days = screen.getAllByRole("list")[0].textContent;
  expect(days).toContain("50 min");
  expect(days).toContain("no focus time");
  expect(screen.getByText("Control Systems")).toBeTruthy();
  expect(screen.getByText("You").parentElement?.textContent).toContain(
    "1 h 15 min",
  );
});
