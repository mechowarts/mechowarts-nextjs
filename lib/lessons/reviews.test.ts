import { beforeEach, expect, it, vi } from "vitest";
import { dueOn, nextRound, saveReview, type Finished } from "./reviews";

const db = vi.hoisted(() => ({
  finished: undefined as object | undefined,
  rows: new Map<string, { round: number; doneOn: string }>(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db", () => {
  // Every step of the query gives the next one, and waiting for it the rows.
  const query = {
    from: () => query,
    leftJoin: () => query,
    where: () => query,
    groupBy: () => query,
    having: async () => {
      if (!db.finished) return [];
      const last = [...db.rows.values()].at(-1);
      return [
        {
          ...db.finished,
          round: last?.round ?? null,
          last: last?.doneOn ?? null,
        },
      ];
    },
  };
  return {
    getScheduleDb: () => ({
      select: () => query,
      insert: () => ({
        values: (row: { lesson: string; round: number; doneOn: string }) => ({
          onConflictDoNothing: () => ({
            returning: async () => {
              const key = row.lesson + row.round;
              if (db.rows.has(key)) return [];
              db.rows.set(key, row);
              return [{ round: row.round }];
            },
          }),
        }),
      }),
    }),
  };
});
beforeEach(() => {
  db.finished = { lesson: "dc-motor", on: "2026-12-01" };
  db.rows.clear();
});

const finished = (
  lesson: string,
  on: string,
  round: number | null = null,
  last: string | null = null,
): Finished => ({ lesson, on, round, last });

it("comes back after 3, 10 and 30 days, and then never", () => {
  const on = "2026-12-20";
  const next = (round: number | null, last: string | null) =>
    nextRound({ on, round, last });
  expect(next(null, null)).toEqual({ round: 1, due: "2026-12-23" });
  // Late by four days. The next one counts from the day it was done.
  expect(next(1, "2026-12-27")).toEqual({ round: 2, due: "2027-01-06" });
  expect(next(2, "2027-01-06")).toEqual({ round: 3, due: "2027-02-05" });
  expect(next(3, "2027-02-05")).toBeUndefined();
});

it("lists what is due, once each and the longest waiting first", () => {
  const all = [
    finished("measurement-system", "2026-12-20"),
    finished("dc-motor", "2026-06-01"),
    finished("measurement-errors", "2026-12-20"),
    finished("strain-gauge", "2026-11-01", 1, "2026-12-14"),
    finished("dac", "2026-10-01", 3, "2026-11-20"),
    finished("a-lesson-that-is-gone", "2026-10-01"),
  ];
  const due = (today: string) =>
    dueOn(today, all).map(({ lesson, round, due }) => [lesson.id, round, due]);
  expect(due("2026-12-22")).toEqual([["dc-motor", 1, "2026-06-04"]]);
  // Two of the same day stay in the order of the syllabus.
  expect(due("2026-12-24")).toEqual([
    ["dc-motor", 1, "2026-06-04"],
    ["measurement-system", 1, "2026-12-23"],
    ["measurement-errors", 1, "2026-12-23"],
    ["strain-gauge", 2, "2026-12-24"],
  ]);
});

const save = (time: string) =>
  saveReview("2408001", "dc-motor", new Date(time + "+06:00"));

it("counts its days in Dhaka, and pays each round once", async () => {
  // Still the third in Dhaka, and then the fourth.
  expect(await save("2026-12-03T23:59")).toBeUndefined();
  expect(await save("2026-12-04T00:01")).toEqual({ xp: 5, back: "2026-12-14" });
  expect(await save("2026-12-04T00:02")).toEqual({ xp: 0, back: "2026-12-14" });
  expect(await save("2026-12-13T12:00")).toBeUndefined();
  expect(await save("2026-12-20T12:00")).toEqual({ xp: 5, back: "2027-01-19" });
  expect(await save("2027-01-19T12:00")).toEqual({ xp: 5, back: undefined });
  expect(await save("2027-01-19T12:00")).toEqual({ xp: 0, back: undefined });
  expect(await save("2027-06-01T12:00")).toBeUndefined();
  expect([...db.rows.values()].map(({ round }) => round)).toEqual([1, 2, 3]);
});

it("pays once when it is pressed twice at the same time", async () => {
  const both = await Promise.all([
    save("2026-12-05T10:00"),
    save("2026-12-05T10:00"),
  ]);
  expect(both).toEqual([
    { xp: 5, back: "2026-12-15" },
    { xp: 0, back: "2026-12-15" },
  ]);
});

it("saves nothing for a lesson that is not finished", async () => {
  db.finished = undefined;
  expect(await save("2026-12-05T10:00")).toBeUndefined();
  expect(db.rows.size).toBe(0);
});
