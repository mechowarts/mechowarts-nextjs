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
  focusStats: vi.fn(async () => ({
    today: 25,
    minutes: 75,
    count: 3,
    week: "2026-12-19",
    leaders: [{ roll: "2308001", minutes: 75 }],
  })),
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
it("shows a code-only tag and links to stats without querying the leaderboard", async () => {
  render(await Pomodoro({ searchParams: Promise.resolve({ course: "one" }) }));
  expect(screen.getByRole("combobox").textContent).toBe("MTE 3101");
  expect(screen.getByRole("link", { name: /Stats/ }).getAttribute("href")).toBe(
    "/dashboard/pomodoro/stats",
  );
  expect(focusStats).not.toHaveBeenCalled();
});
it("shows personal totals and series rankings on the stats route", async () => {
  render(await Stats());
  expect(focusStats).toHaveBeenCalledWith("2308001");
  expect(screen.getByText("25m")).toBeTruthy();
  expect(screen.getByText(/2308001/)).toBeTruthy();
  expect(
    screen.getByRole("link", { name: /Back to timer/ }).getAttribute("href"),
  ).toBe("/dashboard/pomodoro");
});
