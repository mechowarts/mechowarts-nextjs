import { expect, it } from "vitest";
import {
  cgXp,
  degreeCourses,
  finishedLevels,
  gpaOf,
  gradesIssue,
  results,
  showGpa,
  type Grades,
} from "./grades";

const course = (
  code: string,
  level: string,
  credits: number,
  elective = false,
) => ({ code, level, credits, elective, title: code });
const courses = [
  course("A", "1-1", 3),
  course("B", "1-1", 0.75),
  course("C", "1-2", 3),
  course("D", "2-1", 3),
  course("X", "4-1", 3),
  course("Y(a)", "4-1", 3, true),
  course("Y(b)", "4-1", 3, true),
];
const at = (level: string) => courses.filter((c) => c.level === level);

it("weighs each grade by its credits", () => {
  expect(gpaOf(at("1-1"), { A: "A+", B: "B" })).toBe(380);
  expect(gpaOf(at("1-1"), { A: "A+", B: "F" })).toBe(320);
  expect(gpaOf(at("1-1"), { A: "A+" })).toBe(400);
  expect(gpaOf(at("1-1"), {})).toBeNull();
  // 3.625 exactly
  expect(gpaOf([...at("1-2"), ...at("2-1")], { C: "A", D: "A-" })).toBe(363);
  expect(showGpa(380)).toBe("3.80");
});

it("asks for every compulsory course and one optional course", () => {
  expect(gradesIssue(at("1-1"), { A: "A" })).toBe("Choose a grade for B.");
  expect(gradesIssue(at("1-1"), { A: "A", B: "E" })).toMatch(/from the list/);
  expect(gradesIssue(at("1-1"), { A: "A", B: "A", C: "A" })).toMatch(/list/);
  expect(gradesIssue(at("1-1"), { A: "A", B: "F" })).toBeUndefined();
  expect(gradesIssue(at("4-1"), { X: "A" })).toMatch(/optional/);
  expect(gradesIssue(at("4-1"), { X: "A", "Y(a)": "A" })).toBeUndefined();
  expect(gradesIssue(at("4-1"), { X: "A", "Y(a)": "A", "Y(b)": "A" })).toMatch(
    /optional/,
  );
  expect(gradesIssue([], {})).toMatch(/no courses/);
});

it("pays more than anything else for a rise, and nothing for a drop", () => {
  expect(cgXp(340, 347)).toBe(2140);
  expect(cgXp(340, 341)).toBe(2020);
  expect(cgXp(200, 400)).toBe(3000);
  expect(cgXp(347, 347)).toBe(0);
  expect(cgXp(347, 340)).toBe(0);
  expect(cgXp(400, 400)).toBe(2000);
});

it("follows the CGPA from one semester to the next", () => {
  const first: [string, Grades] = ["1-1", { A: "B", B: "B" }];
  const third: [string, Grades] = ["2-1", { D: "A+" }];
  expect(
    results(courses, new Map([first, ["1-2", { C: "A+" }], third])),
  ).toEqual([
    { level: "1-1", gpa: 300, cgpa: 300, xp: 0 },
    { level: "1-2", gpa: 400, cgpa: 344, xp: 2880 },
    { level: "2-1", gpa: 400, cgpa: 362, xp: 2360 },
  ]);
  expect(results(courses, new Map([first, third])).map((r) => r.xp)).toEqual([
    0, 0,
  ]);
  expect(results(courses, new Map([third]))[0].xp).toBe(0);
});

it("knows which semesters are over", () => {
  const today = "2026-12-25";
  const active = [
    { level: "2-1", state: "archived" },
    { level: "2-2", state: "active" },
  ];
  expect(finishedLevels(active, null, today)).toBe(3);
  expect(finishedLevels(active, "2026-12-25", today)).toBe(3);
  expect(finishedLevels(active, "2026-12-24", today)).toBe(4);
  expect(finishedLevels(active.slice(0, 1), null, today)).toBe(3);
  expect(finishedLevels([], null, today)).toBe(8);
});

it("takes the courses of a semester that the series had itself", () => {
  const own = (
    semester: string,
    level: string,
    code: string,
    credits: string | null,
  ) => ({ semester, level, code, credits, title: "Our " + code });
  const all = degreeCourses(courses, [
    // Set up twice. The latest one counts.
    own("new", "1-1", "b", "1.50"),
    own("new", "1-1", "New 1", null),
    own("new", "1-1", "D", null),
    own("old", "1-1", "A", "3.00"),
    own("last", "4-1", "Y(b)", "3.00"),
  ]);
  const list = (level: string) =>
    all
      .filter((one) => one.level === level)
      .map(({ code, credits }) => [code, credits]);
  // Saved grades find their course by the spelling of the curriculum.
  expect(list("1-1")).toEqual([
    ["B", 1.5],
    ["New 1", 0],
    ["D", 3],
  ]);
  expect(all[0].title).toBe("Our b");
  // Nobody set this semester up.
  expect(list("1-2")).toEqual([["C", 3]]);
  // They had this course earlier, so it must not count twice.
  expect(list("2-1")).toEqual([]);
  // One optional course is no choice.
  expect(all.at(-2)).toMatchObject({ code: "Y(b)", elective: false });
  expect(degreeCourses(courses, [])).toEqual(courses);
});
