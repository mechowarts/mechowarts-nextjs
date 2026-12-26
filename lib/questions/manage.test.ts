import { drizzle } from "drizzle-orm/pg-proxy";
import { beforeEach, expect, it, vi } from "vitest";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { questionCourses } from "./data";
import { countReports } from "./manage";

const mocks = vi.hoisted(() => ({
  asked: [] as { sql: string; params: unknown[] }[],
  rows: [] as unknown[][],
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/schedule/access", () => ({}));
vi.mock("@/lib/student-directory", () => ({}));
vi.mock("@/db", () => {
  const db = drizzle(async (sql, params) => {
    mocks.asked.push({ sql, params });
    return { rows: (mocks.rows.shift() ?? []) as unknown[] };
  });
  return { getScheduleDb: () => db };
});

const access = (more: object) =>
  ({
    studentId: "student:2408904",
    isAdmin: false,
    contentSeries: ["24"],
    ...more,
  }) as unknown as ScheduleAccess;

beforeEach(() => {
  mocks.asked.length = 0;
  mocks.rows.length = 0;
});

it("gives no rights for a course from another level or a draft", async () => {
  await questionCourses(access({}));
  const [{ sql, params }] = mocks.asked;
  expect(sql).toContain('"curriculum"."level" = "semesters"."level"');
  expect(sql).toContain('"semesters"."state" <> $');
  expect(params).toContain("draft");
  expect(params).toContain("24");
});

it("asks nothing for someone who looks after no course", async () => {
  expect(
    await countReports(access({ contentSeries: [] }), new Date(0)),
  ).toEqual([]);
  expect(mocks.asked).toEqual([]);
});

it("counts new reports for each course, without their own", async () => {
  const at = "2026-12-26 10:00:00+06";
  mocks.rows.push(
    [["EEE 2297", "Signals", "2-2", ""]],
    [["EEE 2297", "2", at]],
  );
  const since = new Date("2026-12-20T00:00:00Z");
  expect(await countReports(access({}), since)).toEqual([
    { code: "EEE 2297", course: "Signals", count: 2, at: Date.parse(at) },
  ]);
  const { sql, params } = mocks.asked[1];
  expect(sql).toContain('"question_reports"."roll" <> $');
  expect(params).toEqual(
    expect.arrayContaining(["open", "2408904", "EEE 2297"]),
  );
});
