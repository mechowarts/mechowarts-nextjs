import { createHash } from "node:crypto";
import { existsSync, statSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { written } from "@/data/lessons";
import { chapters } from "@/data/lessons/chapters";
import { line, shapesOf, text } from "./draw";
import { issuesOf } from "./issues";
import { lessons } from "./lessons";
import { askAt, clock, lineAt, resumeAt, RUN_UP, startOf } from "./timeline";
import { VOICE } from "./types";

vi.mock("server-only", () => ({}));

it.each(lessons)("$id has a voice that fits its words", (lesson) => {
  const lines = lesson.scenes.flatMap((scene) => scene.lines);
  // The same as `script_hash` in scripts/lessons/voice.py.
  const said = [
    VOICE.name,
    String(VOICE.speed),
    ...lines.map((line) => line.say),
  ].join("\n");
  const hash = createHash("sha256").update(said).digest("hex").slice(0, 16);
  expect(lesson.track.script, "Record the lesson again").toBe(hash);
  expect(lesson.track.lines).toHaveLength(lines.length);

  // Enough quiet before every line, so that its first word is never lost.
  const { lines: times, seconds } = lesson.track;
  expect(times[0].start).toBeGreaterThanOrEqual(1);
  times.forEach(({ start, end }, i) => {
    expect(end).toBeGreaterThan(start);
    if (i) expect(start - times[i - 1].end).toBeGreaterThanOrEqual(0.6);
  });
  expect(seconds).toBeGreaterThan(times.at(-1)!.end);

  const file = `public/lessons/${lesson.id}.mp3`;
  expect(existsSync(file)).toBe(true);
  // Storage is free only while lessons stay small.
  expect(statSync(file).size / 1024 / (seconds / 60)).toBeLessThan(260);
});

it.each(written)("$id has nothing wrong with it", (lesson) => {
  expect(issuesOf(lesson)).toEqual([]);
});

it("has a voice for every lesson, and one name for each", () => {
  const names = written.map(({ id }) => id);
  expect(new Set(names).size).toBe(names.length);
  expect(lessons.map(({ id }) => id)).toEqual(names);
});

it("begins every chapter with a lesson that exists", () => {
  const names = written.map(({ id }) => id);
  expect(Object.keys(chapters).filter((id) => !names.includes(id))).toEqual([]);
  // A course has chapters from its first lesson on, or none at all.
  for (const course of new Set(written.map((lesson) => lesson.course))) {
    const ids = written.filter((one) => one.course === course);
    if (ids.some(({ id }) => chapters[id]))
      expect(chapters[ids[0].id], course).toBeTruthy();
  }
});

it("draws the same on the server and in the browser", () => {
  const [stroke, word] = shapesOf([
    line(0.1 + 0.2, 1e-9, -12.3456, 40),
    [text(10.04999, 7, "x^2")],
  ]);
  expect(stroke).toMatchObject({ d: "M0.3 0L-12.3 40" });
  expect(word).toMatchObject({ x: 10, y: 7 });
});

const times = [
  { start: 1, end: 3 },
  { start: 3.65, end: 6 },
  { start: 7.3, end: 9 },
];

it("knows which line is being said", () => {
  expect(lineAt(times, 0)).toBe(0);
  expect(lineAt(times, 3.05)).toBe(0);
  expect(lineAt(times, 3.65)).toBe(1);
  expect(lineAt(times, 60)).toBe(2);
});

it("lands on the line it jumps to, not on the one before", () => {
  // Landing early would bring up the question of a scene that was skipped.
  times.forEach((_, line) =>
    expect(lineAt(times, startOf(times, line))).toBe(line),
  );
});

it("never goes on in the middle of a line", () => {
  // Paused during the second line: hear all of it again.
  expect(resumeAt(times, 5)).toBeCloseTo(3.65 - RUN_UP);
  // Paused between two lines: go on from there.
  expect(resumeAt(times, 6.4)).toBeCloseTo(6.4);
  expect(resumeAt(times, 0)).toBe(0);
  expect(resumeAt(times, 9.5)).toBe(9.5);
  // Jumping to a line leaves headphones time to wake up.
  expect(times[2].start - startOf(times, 2)).toBeCloseTo(RUN_UP);
});

it("leaves quiet time after a question too", () => {
  const go = resumeAt(times, askAt(times, 1));
  expect(times[2].start - go).toBeGreaterThanOrEqual(RUN_UP);
});

it("writes the time like a clock", () => {
  expect(clock(0)).toBe("0:00");
  expect(clock(185.9)).toBe("3:05");
});
