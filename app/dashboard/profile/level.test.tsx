// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { levelProgress } from "@/lib/xp/levels";
import Level from "./level";

afterEach(cleanup);
const xp = (
  total: number,
  week = {
    focus: 0,
    steady: 0,
    topic: 0,
    lesson: 0,
    championship: 0,
    cgpa: 0,
    report: 0,
    fix: 0,
  },
) => ({
  total,
  week,
  ...levelProgress(total),
});

it("shows the level, what is left, and only the sources that earned", () => {
  render(
    <Level
      xp={xp(6240, {
        focus: 1240,
        steady: 0,
        topic: 20,
        lesson: 50,
        championship: 0,
        cgpa: 2140,
        report: 0,
        fix: 0,
      })}
    />,
  );
  expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
    "Level 11",
  );
  expect(screen.getByText("360 XP to level 12")).toBeTruthy();
  expect(screen.getByText("1,240 XP")).toBeTruthy();
  expect(screen.getByText("Higher CGPA")).toBeTruthy();
  expect(screen.getByText("50 XP")).toBeTruthy();
  expect(screen.queryByText(/Four focus days/)).toBeNull();
});

it("tells a new student how to begin", () => {
  render(<Level xp={xp(0)} />);
  expect(screen.getByRole("heading").textContent).toBe("Level 1");
  expect(screen.getByText(/No XP yet this week/)).toBeTruthy();
});
