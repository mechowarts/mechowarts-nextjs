// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { loadDepartmentLeague, loadLeague } from "@/lib/leagues/data";
import { ordinal, standings } from "@/lib/leagues/rules";
import { DepartmentLeague, SeriesLeague } from "./tables";
import { lastWeek, outlook } from "./standing";

vi.mock("@/lib/championship/settle", () => ({ settleDue: vi.fn() }));
vi.mock("@/lib/leagues/data", () => ({
  loadLeague: vi.fn(),
  loadDepartmentLeague: vi.fn(),
}));
afterEach(cleanup);

const roll = "2408002";
const person = (roll: string) => ({
  name: "Student " + roll,
  image: null,
  level: 3,
});
type Last = Awaited<ReturnType<typeof loadLeague>>["last"];
function league(tier: number, xp: number[], last?: Last) {
  const { rows, ...lines } = standings(
    xp.map((xp, i) => ({ roll: "240800" + (i + 1), xp })),
    tier,
  );
  vi.mocked(loadLeague).mockResolvedValue({
    week: "2026-12-19",
    tier,
    ...lines,
    rows: rows.map((row) => ({ ...row, ...person(row.roll) })),
    last,
  });
}

it("says one thing about the student and groups who is moving", async () => {
  league(2, [900, 700, 500, 300, 100]);
  render(await SeriesLeague({ roll }));
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "You are 2nd in Steel this week",
  );
  expect(
    screen.getByText("200 more XP puts you in line for Titanium."),
  ).toBeTruthy();
  expect(
    screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent),
  ).toEqual([
    "Moving up to Titanium",
    "Staying in Steel",
    "Moving down to Aluminium",
  ]);
  expect(screen.getByText("You").closest("li")?.textContent).toContain(
    "700 XP",
  );
});

it("offers the timer when nobody has earned anything", async () => {
  league(1, []);
  render(await SeriesLeague({ roll }));
  expect(screen.getByText("Nobody has earned XP yet this week")).toBeTruthy();
  expect(screen.getAllByRole("link", { name: "Open the timer" })).toHaveLength(
    1,
  );
});

it("says how last week ended until the student has XP again", async () => {
  const last = { place: 6, tier: 1, nextTier: 1 };
  const line = "Last week you came 6th in Aluminium and stayed there.";
  const text = () => document.body.textContent;
  league(1, [300], last);
  render(await SeriesLeague({ roll }));
  expect(text()).toContain(line);
  expect(text()).toContain("Finish a focus session to join");
  cleanup();
  league(1, [], last);
  render(await SeriesLeague({ roll }));
  expect(text()).toContain(line);
  cleanup();
  league(1, [300, 100], last);
  render(await SeriesLeague({ roll }));
  expect(text()).not.toContain("Last week");
  expect(lastWeek({ place: 1, tier: 1, nextTier: 2 })).toContain(
    "came 1st in Aluminium and moved up to Steel.",
  );
  expect(lastWeek({ place: 9, tier: 2, nextTier: 1 })).toContain(
    "came 9th in Steel and moved down to Aluminium.",
  );
});

it("shows the student's own place below the first ones", async () => {
  const own = { roll, xp: 15, place: 24, ...person(roll) };
  vi.mocked(loadDepartmentLeague).mockResolvedValue({
    week: "2026-12-19",
    count: 30,
    own,
    first: [{ roll: "2308001", xp: 600, place: 1, ...person("2308001") }],
    lower: [own],
  });
  render(await DepartmentLeague({ roll }));
  expect(screen.getByText("Your place")).toBeTruthy();
  expect(screen.getByText("23 Series")).toBeTruthy();
});

it("writes places and what they mean", () => {
  expect([1, 2, 3, 4, 11, 12, 13, 21, 112].map(ordinal)).toEqual(
    "1st 2nd 3rd 4th 11th 12th 13th 21st 112th".split(" "),
  );
  const say = (xp: number, move: -1 | 0 | 1, tier = 2) =>
    outlook({
      own: { xp, move },
      tier,
      upFrom: tier < 3 ? 90 : undefined,
      safeFrom: 40,
    });
  expect(say(90, 1)).toBe(
    "Stay there and you move up to Titanium on Saturday.",
  );
  expect(say(10, -1)).toBe("30 more XP keeps you in Steel.");
  expect(say(60, 0, 3)).toContain("highest league");
});
