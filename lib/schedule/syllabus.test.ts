import { it, expect } from "vitest";
import { splitSyllabus } from "./syllabus";
import { visibleLevel } from "./topics";
import catalog from "@/data/curriculum.json";
it("keeps decimals and grouped examples together and identifies repeated topics", () => {
  const text =
    "Sensors: Motion (speed, position), Motion (speed, position). Drives: Control at 1.5 V; Torque.";
  const chapters = splitSyllabus(text);
  expect(chapters.map((c) => c.title)).toEqual(["Sensors", "Drives"]);
  expect(chapters[0].topics).toHaveLength(2);
  expect(chapters[1].topics[0].text).toEqual("Control at 1.5 V");
  expect(splitSyllabus("Intro: Welcome. " + text).slice(1)).toEqual(chapters);
});
it("produces distinct topic identifiers for every imported syllabus", () => {
  for (const course of catalog) {
    const keys = splitSyllabus(course.syllabus).flatMap((c) =>
      c.topics.map((t) => t.key),
    );
    expect(new Set(keys).size).toBe(keys.length);
    if (course.syllabus) expect(keys.length).toBeGreaterThan(0);
  }
});
it("limits navigation to one semester in either direction", () => {
  expect(visibleLevel("2-2", "2-1")).toBe("2-1");
  expect(visibleLevel("2-2", "3-1")).toBe("3-1");
  expect(visibleLevel("2-2", "4-2")).toBe("2-2");
  expect(visibleLevel("1-1", "invalid")).toBe("1-1");
});
