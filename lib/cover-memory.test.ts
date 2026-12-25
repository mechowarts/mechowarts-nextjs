// @vitest-environment jsdom
import { beforeEach, expect, it } from "vitest";
import {
  clearCoverMemory,
  OPEN,
  readCoverMemory,
  saveCoverMemory,
} from "./cover-memory";
import { coverPeople } from "./cover-people";

beforeEach(() => localStorage.clear());

const course = {
  code: "CSE 2101",
  title: "Data Structures",
  lab: true,
  teachers: [{ name: "A Teacher", designation: "Lecturer", department: "" }],
  dates: [],
};

it("brings back what someone without an account typed, until they clear it", () => {
  saveCoverMemory(OPEN, { roll: "2303001", section: "A", courses: [course] });
  expect(readCoverMemory(OPEN)).toMatchObject({
    roll: "2303001",
    section: "A",
    courses: [course],
  });
  // A signed in student keeps their own.
  expect(readCoverMemory("2408901").courses).toBeUndefined();
  clearCoverMemory(OPEN);
  expect(readCoverMemory(OPEN).roll).toBeUndefined();
});

it("ignores saved courses that are damaged", () => {
  localStorage.setItem(
    "report-cover-open",
    JSON.stringify({
      roll: 5,
      courses: [course, null, { code: "X" }, { ...course, teachers: [null] }],
    }),
  );
  const memory = readCoverMemory(OPEN);
  expect(memory.roll).toBeUndefined();
  expect(memory.courses).toEqual([course]);
});

it("offers teachers from every department, without contact details", () => {
  expect(coverPeople.length).toBeGreaterThan(400);
  expect(new Set(coverPeople.map((p) => p.department)).size).toBe(18);
  for (const person of coverPeople) {
    expect(Object.keys(person).sort()).toEqual([
      "department",
      "designation",
      "name",
    ]);
    expect(person.name).toMatch(/^[\x20-\x7e]+$/);
  }
});
