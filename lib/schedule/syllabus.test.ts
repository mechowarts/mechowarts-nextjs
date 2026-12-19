import { it, expect } from "vitest";
import { splitSyllabus } from "./syllabus";
import { mergeClassProgress, visibleLevel } from "./topics";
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
it("capitalizes topic labels without altering acronyms or mixed case names", () => {
  const [chapter] = splitSyllabus(
    "Control: sensors, PID control, iPhone, eBay",
  );
  expect(chapter.topics.map((topic) => topic.text)).toEqual([
    "Sensors",
    "PID control",
    "iPhone",
    "eBay",
  ]);
});

it("preserves syllabus prose and the original keys for highlights", () => {
  const source =
    "Sensors: angular motion,  PID control; torque (low, high).\nDC links. Motors: speed.";
  const parsed = splitSyllabus(source, true);
  expect(
    parsed[0].topics
      .map((topic) => (topic.separator ?? "") + topic.original)
      .join(""),
  ).toBe("angular motion,  PID control; torque (low, high).\nDC links.");
  expect(
    parsed.flatMap((chapter) => chapter.topics.map((topic) => topic.key)),
  ).toEqual(
    splitSyllabus(source).flatMap((chapter) =>
      chapter.topics.map((topic) => topic.key),
    ),
  );
});

it("counts overlapping slide coverage once without changing assignments or another course", () => {
  const assigned = {
    courseId: "course",
    topicKey: "angle",
    teacherId: "teacher",
    status: "Planned",
  };
  const other = { ...assigned, courseId: "other" };
  const slides = [
    { courseId: "course", keys: ["angle"] },
    { courseId: "course", keys: ["angle", "speed"] },
  ];
  const progress = mergeClassProgress([assigned, other], slides);
  expect(progress).toEqual([
    { ...assigned, status: "Taught" },
    other,
    {
      courseId: "course",
      topicKey: "speed",
      teacherId: null,
      status: "Taught",
    },
  ]);
  expect(mergeClassProgress([assigned, other], slides.slice(1))).toEqual(
    progress,
  );
  expect(mergeClassProgress([assigned], [])).toEqual([assigned]);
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
