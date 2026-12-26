import { expect, it } from "vitest";

import { classClashes, plannedBetween, testClashes } from "./clashes";
import type { SemesterData } from "./types";

const teacher = (id: string, courseId: string, teacherName: string) => ({
  id,
  courseId,
  teacherName,
});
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
      teachers: [teacher("ta", "a", "FRB")],
    },
    {
      id: "b",
      code: "MTE 2202",
      title: "Drives Sessional",
      type: "lab",
      teachers: [teacher("tb", "b", "MHR")],
    },
  ],
  weeklyMeetings: [
    {
      id: "m1",
      courseId: "a",
      teacherAssignmentId: "ta",
      day: "Sun",
      firstPeriod: 1,
      periodCount: 1,
      room: "Room 302",
    },
    {
      id: "m2",
      courseId: "b",
      teacherAssignmentId: "tb",
      day: "Mon",
      firstPeriod: 1,
      periodCount: 3,
      room: "Lab 1",
      labGroup: "first",
    },
  ],
  calendarChanges: [],
  classTests: [],
  finalExams: [],
  results: [],
  elsewhere: [
    {
      what: "MTE 1105 of 25 Series",
      teachers: ["frb"],
      room: "R-302",
      day: "Tue",
      start: "08:00",
      end: "08:50",
    },
    {
      what: "The class test in MTE 1105 of 25 Series",
      teachers: ["ASH"],
      room: "Hall",
      day: "Wed",
      date: "2026-11-25",
      start: "14:30",
      end: "15:20",
    },
  ],
};
const slot = {
  teachers: ["FRB"],
  room: "302",
  day: "Tue",
  start: "08:00",
  end: "08:50",
};

it("names the class of another series with the same teacher and room", () => {
  expect(classClashes(data, slot)).toEqual([
    "MTE 1105 of 25 Series has frb and R-302 at this time.",
  ]);
  expect(classClashes(data, { ...slot, start: "08:50", end: "09:40" })).toEqual(
    [],
  );
  // On one date the weekly class of the other series counts as well.
  expect(classClashes(data, { ...slot, date: "2026-11-24" })).toHaveLength(1);
});

it("names a class of the same series, but not the class itself", () => {
  const lab = {
    teachers: ["MHR"],
    room: "Lab 2",
    day: "Mon",
    start: "08:00",
    end: "10:30",
  };
  expect(classClashes(data, lab)).toEqual(["MTE 2202 has MHR at this time."]);
  expect(classClashes(data, lab, "m2")).toEqual([]);
  expect(classClashes(data, { ...lab, date: "2026-11-23" }, "m2")).toEqual([]);
});

it("compares a test only on its own day, and says which class gives way", () => {
  const test = {
    teachers: ["MHR"],
    room: "hall",
    day: "Wed",
    date: "2026-11-25",
    start: "15:00",
    end: "16:00",
  };
  expect(testClashes(data, test, "b")).toEqual([
    "The class test in MTE 1105 of 25 Series has Hall at this time.",
  ]);
  expect(testClashes(data, { ...test, date: "2026-12-02" }, "b")).toEqual([]);
  const sunday = {
    ...test,
    day: "Sun",
    date: "2026-11-22",
    start: "08:00",
    end: "08:50",
  };
  expect(testClashes(data, sunday, "b")).toEqual([
    "MTE 2201 is left out that day, for this test.",
  ]);
  expect(testClashes(data, sunday, "a")).toEqual([]);
});

it("names what stays inside a vacation", () => {
  const test = {
    id: "t",
    courseId: "a",
    teacherAssignmentId: "ta",
    slotNumber: 1,
    plannedWeek: 2,
    confirmedDate: "2026-11-22",
    periodStart: 1,
    periodCount: 1,
    customStartTime: null,
    customEndTime: null,
    room: null,
    topics: null,
    state: "confirmed" as const,
    cancellationNotice: null,
    version: 1,
  };
  const planned: SemesterData = {
    ...data,
    semester: {
      ...data.semester,
      labFinals: {
        finals: [
          { courseId: "b", group: "first", slot: "weekly:m2:2026-11-23" },
        ],
        viva: null,
      },
    },
    classTests: [test, { ...test, id: "u", state: "planned" }],
  };
  expect(plannedBetween(planned, "2026-11-21", "2026-11-24")).toEqual([
    "MTE 2201 CT 1 on Sun, 22 Nov 2026",
    "the lab final of MTE 2202 on Mon, 23 Nov 2026",
  ]);
  expect(plannedBetween(planned, "2026-11-24", "2026-11-30")).toEqual([]);
});
