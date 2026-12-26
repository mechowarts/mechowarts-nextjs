import { describe, expect, it } from "vitest";
import {
  examTimeIssue,
  firstDayIssue,
  nextSemester,
  semesterDayIssue,
  semesterDays,
  semesterGaps,
  semesterProgress,
  semesterSteps,
  sessionIssue,
} from "./semester-rules";
import type { SemesterData } from "./types";

const data = (over: Partial<SemesterData> = {}): SemesterData => ({
  semester: {
    id: "s",
    seriesCode: "24",
    level: "2-2",
    academicSession: "2024-2025",
    firstTeachingDate: "2027-01-02",
    targetTeachingWeeks: 13,
    state: "active",
    routinePublishedAt: null,
    testsPublishedAt: null,
    finalsPublishedAt: null,
    version: 1,
  },
  courses: [
    {
      id: "a",
      code: "A",
      title: "A",
      type: "theory",
      credits: "3",
      teachers: [{ id: "t", courseId: "a", teacherName: "FRB" }],
    },
    {
      id: "b",
      code: "B",
      title: "B",
      type: "theory",
      credits: "3",
      teachers: [],
    },
  ],
  weeklyMeetings: [
    {
      id: "m",
      courseId: "a",
      teacherAssignmentId: "t",
      day: "Sat",
      firstPeriod: 1,
      periodCount: 1,
      room: "101",
    },
  ],
  calendarChanges: [],
  classTests: [],
  finalExams: [],
  results: [],
  ...over,
});

describe("a new semester", () => {
  it("follows the current one", () => {
    const after = (level: string) =>
      nextSemester("23", { level, academicSession: "2024-2025" });
    expect(after("2-1")).toEqual({ level: "2-2", session: "2024-2025" });
    expect(after("2-2")).toEqual({ level: "3-1", session: "2025-2026" });
    expect(after("4-2").level).toBe("4-2");
    expect(nextSemester("26")).toEqual({ level: "1-1", session: "2026-2027" });
    // A session that was typed as any text
    expect(
      nextSemester("23", { level: "2-1", academicSession: "Winter" }).session,
    ).toBe("2023-2024");
  });

  it("has a session of two years that follow each other", () => {
    expect(sessionIssue("2024-2025")).toBeNull();
    for (const session of ["2024", "2024-2026", "2025-2024", "24-25", "Winter"])
      expect(sessionIssue(session)).toMatch(/2024-2025/);
  });

  it("starts after the current one and within a year", () => {
    const issue = (date: string, current?: string) =>
      firstDayIssue(date, "2026-12-26", current);
    expect(issue("2027-06-05", "2026-12-06")).toBeNull();
    expect(issue("2026-12-06", "2026-12-06")).toBeNull();
    expect(issue("2026-12-05", "2026-12-06")).toMatch(/6 Dec 2026/);
    expect(issue("2026-01-10")).toBeNull();
    expect(issue("2028-06-05")).toMatch(/year away/);
    expect(issue("0027-06-05")).toMatch(/year away/);
    expect(issue("2027-06-03")).toMatch(/Thursday and Friday/);
    expect(issue("2027-06-04")).toMatch(/Thursday and Friday/);
    expect(issue("")).toMatch(/first day/);
  });
});

describe("days of a semester", () => {
  it("leaves room for exams after the last week", () => {
    expect(semesterDays(data())).toEqual({
      min: "2027-01-02",
      max: "2027-05-28",
    });
    const issue = (date: string) => semesterDayIssue(data(), date);
    expect(issue("2026-11-15")).toMatch(/starts on Sat, 2 Jan 2027/);
    expect(issue("2027-01-02")).toBeNull();
    expect(issue("2027-05-20")).toBeNull();
    expect(issue("2027-06-20")).toMatch(/more than 8 weeks/);
  });

  it("keeps tests out of the night", () => {
    expect(examTimeIssue("07:00", "21:00")).toBeNull();
    expect(examTimeIssue("06:59", "08:00")).toMatch(/7 AM and 9 PM/);
    expect(examTimeIssue("20:30", "23:30")).toMatch(/7 AM and 9 PM/);
  });
});

describe("what to know before a semester changes", () => {
  it("says how far it is", () => {
    expect(semesterProgress(data(), "2026-12-26")).toBe(
      "It starts on Sat, 2 Jan 2027.",
    );
    expect(semesterProgress(data(), "2027-01-02")).toBe(
      "It is in week 1 of 13.",
    );
    expect(semesterProgress(data(), "2027-02-01")).toBe(
      "It is in week 5 of 13.",
    );
    expect(semesterProgress(data(), "2027-06-01")).toBe(
      "Its 13 weeks are over.",
    );
  });

  it("names what is missing", () => {
    expect(semesterGaps(data())).toEqual([
      "1 course has no teacher.",
      "Its timetable is not complete.",
      "Its timetable is not published.",
    ]);
    const { courses } = data();
    expect(
      semesterGaps(data({ courses: [courses[1]], weeklyMeetings: [] })),
    ).toEqual(["None of its courses has a teacher.", "It has no timetable."]);
  });

  it("ticks off what is done of a new semester", () => {
    const done = (over?: Partial<SemesterData>) =>
      semesterSteps(data(over))
        .filter((step) => step.done)
        .map(({ key }) => key);
    expect(done({ courses: [], weeklyMeetings: [] })).toEqual([]);
    expect(done()).toEqual(["courses"]);
    const { courses, weeklyMeetings, semester } = data();
    const ready = {
      courses: [courses[0]],
      weeklyMeetings: [{ ...weeklyMeetings[0], periodCount: 3 }],
    };
    expect(done(ready)).toEqual(["courses", "teachers", "timetable"]);
    expect(
      done({ ...ready, semester: { ...semester, routinePublishedAt: "x" } }),
    ).toHaveLength(4);
  });
});
