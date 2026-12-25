import { expect, it } from "vitest";
import { closeWeeks, rank, standings } from "./rules";

const students = (...xp: number[]) =>
  xp.map((xp, i) => ({ roll: "24080" + String(i + 10), xp }));
const moves = (tier: number, ...xp: number[]) =>
  standings(students(...xp), tier).rows.map((row) => row.move);

it("moves the top fifth up and the bottom fifth down", () => {
  const twelve = Array.from({ length: 12 }, (_, i) => 120 - i * 10);
  expect(moves(2, ...twelve)).toEqual([1, 1, 1, 0, 0, 0, 0, 0, 0, 0, -1, -1]);
  expect(moves(1, ...twelve)).not.toContain(-1);
  expect(moves(3, ...twelve)).not.toContain(1);
});

it("moves nobody down in a small league", () => {
  expect(moves(2, 40, 30, 20, 10)).toEqual([1, 0, 0, 0]);
  expect(moves(2, 50, 40, 30, 20, 10)).toEqual([1, 0, 0, 0, -1]);
  expect(moves(2, 5)).toEqual([1]);
  expect(moves(2)).toEqual([]);
});

it("moves everyone tied for up, and nobody tied for down", () => {
  expect(moves(2, 50, 50, 50, 20, 10)).toEqual([1, 1, 1, 0, -1]);
  expect(moves(2, 50, 40, 30, 10, 10)).toEqual([1, 0, 0, 0, 0]);
  expect(moves(2, 10, 10, 10, 10, 10)).toEqual([1, 1, 1, 1, 1]);
});

it("says how much XP is enough for each line", () => {
  const { upFrom, safeFrom } = standings(students(50, 40, 30, 20, 10), 2);
  expect([upFrom, safeFrom]).toEqual([50, 20]);
});

it("shares a place between equal scores", () => {
  expect(rank(students(30, 50, 50, 10)).map((row) => row.place)).toEqual([
    1, 1, 3, 4,
  ]);
});

it("closes weeks in order and leaves a quiet student where they are", () => {
  const one = new Map([["2408001", 100]]);
  const rows = closeWeeks(
    new Map([
      ["2026-12-26", one],
      ["2026-12-19", new Map([...one, ["2408002", 10]])],
      ["2027-01-16", new Map([["2408002", 10]])],
    ]),
    new Map([["2408003", 2]]),
  );
  expect(
    rows.map(({ roll, week, tier, nextTier }) => [roll, week, tier, nextTier]),
  ).toEqual([
    ["2408001", "2026-12-19", 1, 2],
    ["2408002", "2026-12-19", 1, 1],
    ["2408001", "2026-12-26", 2, 3],
    ["2408002", "2027-01-16", 1, 2],
  ]);
});
