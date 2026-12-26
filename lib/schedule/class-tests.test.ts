import { expect, it } from "vitest";

import {
  classTestIssue,
  marksIssue,
  missingTests,
  testDate,
} from "./class-tests";
import type { ClassTestView, SemesterData } from "./types";

const test: ClassTestView = {
  id: "t",
  courseId: "a",
  teacherAssignmentId: "frb",
  slotNumber: 1,
  plannedWeek: null,
  confirmedDate: "2026-11-22",
  periodStart: 1,
  periodCount: 1,
  customStartTime: null,
  customEndTime: null,
  room: null,
  topics: null,
  state: "confirmed",
  cancellationNotice: null,
  version: 1,
};
const data: SemesterData = {
  semester: {
    id: "s",
    seriesCode: "24",
    level: "2-2",
    academicSession: "2024-2025",
    firstTeachingDate: "2026-11-14",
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
      code: "MTE 2201",
      title: "Drives",
      type: "theory",
      teachers: [{ id: "frb", courseId: "a", teacherName: "FRB" }],
    },
    {
      id: "b",
      code: "MTE 2203",
      title: "Signals",
      type: "theory",
      teachers: [],
    },
    {
      id: "c",
      code: "MTE 2202",
      title: "Drives Sessional",
      type: "lab",
      teachers: [{ id: "mhr", courseId: "c", teacherName: "MHR" }],
    },
  ],
  weeklyMeetings: [],
  calendarChanges: [],
  classTests: [test],
  finalExams: [],
  results: [],
};

it("lets one class test be published and names what is missing", () => {
  expect(classTestIssue(data)).toBeNull();
  expect(missingTests(data)).toEqual([
    "MTE 2201 · FRB (1/2)",
    "MTE 2203 (no teacher)",
  ]);
  expect(classTestIssue({ ...data, classTests: [] })).toMatch(/at least one/);
  // A lab quiz or a cancelled test does not count.
  for (const other of [
    { ...test, courseId: "c", teacherAssignmentId: "mhr" },
    { ...test, state: "cancelled" as const },
  ])
    expect(classTestIssue({ ...data, classTests: [other] })).toMatch(
      /at least one/,
    );
});

it("keeps marks away until the day of the test", () => {
  expect(testDate(data, test)).toBe("2026-11-22");
  const planned = {
    ...test,
    confirmedDate: null,
    plannedWeek: 2,
    plannedDay: "Mon" as const,
  };
  expect(testDate(data, planned)).toBe("2026-11-23");
  expect(testDate(data, { ...planned, plannedWeek: null })).toBeNull();
  expect(marksIssue("2026-11-22", "2026-11-21")).toContain("Sun, 22 Nov 2026");
  expect(marksIssue("2026-11-22", "2026-11-22")).toBeNull();
  expect(marksIssue(null, "2026-11-22")).toMatch(/no date/);
});
