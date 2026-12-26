import { beforeEach, expect, it, vi } from "vitest";
import { awardBadges, badgeNews, loadBadges } from "./data";
import { badges } from "./list";

const mocks = vi.hoisted(() => ({
  /** Rows of `student_badges`: roll, badge and when it was given. */
  saved: [] as [roll: string, badge: string, at: string][],
  minutes: 0,
  asked: [] as string[],
}));
vi.mock("server-only", () => ({}));
// Writes the real SQL, and answers it from the rows above.
vi.mock("@/db", async () => {
  const { drizzle } = await import("drizzle-orm/pg-proxy");
  const db = drizzle(async (query, params) => {
    mocks.asked.push(query);
    const own = mocks.saved.filter(([roll]) => roll === params[0]);
    if (query.startsWith('insert into "student_badges"')) {
      for (let i = 0; i < params.length; i += 2) {
        const [roll, badge] = params.slice(i, i + 2);
        const known = mocks.saved.some(([r, b]) => r === roll && b === badge);
        if (known && !query.includes("on conflict do nothing"))
          throw new Error("duplicate key");
        if (!known) mocks.saved.push([roll, badge, "2026-12-26 10:00:00+00"]);
      }
      return { rows: [] };
    }
    if (query.includes('from "student_badges"'))
      return {
        rows: query.includes('"earned_at" from')
          ? own.map(([, badge, at]) => [badge, at])
          : own.map(([, badge]) => [badge]),
      };
    if (query.includes('from "focus_sessions"'))
      return { rows: [[mocks.minutes, 0, 1, 0]] };
    return { rows: [] };
  });
  return { getScheduleDb: () => db };
});

const roll = "2408001";
beforeEach(() => {
  mocks.saved = [];
  mocks.asked = [];
  mocks.minutes = 600;
});

it("gives a badge once, also when it looks twice at once", async () => {
  await Promise.all([awardBadges(roll), awardBadges(roll)]);
  await awardBadges(roll);
  expect(mocks.saved.map(([, badge]) => badge)).toEqual(["ten-hours"]);
});

it("keeps a badge whose reason is gone", async () => {
  await awardBadges(roll);
  mocks.minutes = 0;
  await awardBadges(roll);
  expect(mocks.saved).toHaveLength(1);
});

it("reads nothing for badges a student already has", async () => {
  mocks.saved = badges.map(({ id }) => [roll, id, "2026-12-01 10:00:00+00"]);
  await awardBadges(roll);
  expect(mocks.asked).toHaveLength(1);
  mocks.saved = mocks.saved.filter(([, badge]) => badge !== "champion");
  mocks.asked = [];
  await awardBadges(roll);
  expect(mocks.asked).toHaveLength(2);
  expect(mocks.asked[1]).toContain("championship_entries");
});

it("shows a student their own badges only", async () => {
  mocks.saved = [
    [roll, "first-fit", "2026-12-01 10:00:00+00"],
    ["2408002", "champion", "2026-12-01 10:00:00+00"],
  ];
  const list = await loadBadges(roll);
  expect(list.map(({ id }) => id)).toEqual(badges.map(({ id }) => id));
  expect(list.filter(({ earnedAt }) => earnedAt)).toEqual([
    { ...badges[0], earnedAt: new Date("2026-12-01T10:00:00Z") },
  ]);
  expect(await badgeNews(roll, new Date(0))).toEqual([
    { badge: "first-fit", at: new Date("2026-12-01T10:00:00Z") },
  ]);
});
