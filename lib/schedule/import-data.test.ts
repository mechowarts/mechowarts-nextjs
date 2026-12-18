import { describe, it, expect } from "vitest";
import courses from "@/data/curriculum.json";
import routine from "@/data/series-24.json";
import { validatePeriodSpan } from "./dates";
import { groupsOverlap } from "./groups";

describe("RUET curriculum and 24 Series source records", () => {
  it("accounts for eight levels and 160 credits including one elective per fourth-year term", () => {
    expect(new Set(courses.map((c) => c.code)).size).toBe(86);
    expect(courses.every((c) => c.syllabus && c.contact && c.title)).toBe(true);
    const totals = ["1-1", "1-2", "2-1", "2-2", "3-1", "3-2", "4-1", "4-2"].map(
      (level) => {
        const rows = courses.filter((c) => c.level === level);
        const electives = rows.filter((c) => c.elective);
        return rows
          .filter((c) => !c.elective)
          .reduce((sum, c) => sum + c.credits, electives[0]?.credits ?? 0);
      },
    );
    expect(totals).toEqual([18.75, 19.5, 19.5, 19.5, 20.5, 18.25, 22, 22]);
    expect(totals.reduce((a, b) => a + b)).toBe(160);
  });
  it("maps all classes and CTs to the right subjects and teachers", () => {
    const semester = courses.filter((c) => c.level === "2-2");
    expect(routine.meetings).toHaveLength(20);
    expect(routine.tests).toHaveLength(20);
    for (const [
      day,
      period,
      code,
      first,
      second,
      week,
      lab,
    ] of routine.meetings) {
      expect(semester.find((c) => c.code === code)?.type).toBe(
        lab ? "lab" : "theory",
      );
      expect(validatePeriodSpan(Number(period), lab ? 3 : 1)).toBe(true);
      expect(week ?? null).toBeNull();
      for (const teacher of [first, second].filter(Boolean))
        expect(Object.hasOwn(routine.teachers, String(teacher))).toBe(true);
      expect(
        routine.meetings.filter((m) => m[0] === day && m[1] === period),
      ).toHaveLength(1);
    }
    for (const [week, day, code, name] of routine.tests) {
      expect(semester.find((c) => c.code === code)?.type).toBe("theory");
      expect(
        routine.meetings.some(
          (m) => m[2] === code && (m[3] === name || m[4] === name),
        ),
      ).toBe(true);
      expect(
        routine.tests.filter((t) => t[0] === week && t[1] === day),
      ).toHaveLength(1);
    }
  });
  it("keeps shared classes and unconfirmed labs visible to both groups", () => {
    expect(groupsOverlap("first", "second")).toBe(false);
    expect(groupsOverlap("second", "second")).toBe(true);
    expect(groupsOverlap("first", null)).toBe(true);
    expect(groupsOverlap("second", "pending")).toBe(true);
  });
});
