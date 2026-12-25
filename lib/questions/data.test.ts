import { expect, it, vi } from "vitest";
import { topicsOf } from "./data";

vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ getScheduleDb: vi.fn() }));

it("adds the chapter to a topic name that two chapters share", () => {
  const topics = topicsOf({
    syllabus:
      "Brushed DC motor: Equivalent circuit, starters. Induction Motors: Equivalent circuit, slip.",
  });
  expect(topics.map((topic) => topic.text)).toEqual([
    "Brushed DC motor: Equivalent circuit",
    "Starters.",
    "Induction Motors: Equivalent circuit",
    "Slip.",
  ]);
  expect(new Set(topics.map((topic) => topic.key)).size).toBe(4);
});
