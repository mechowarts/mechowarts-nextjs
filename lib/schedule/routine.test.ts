import { describe, expect, it } from "vitest";

import {
  applyTestReplacements,
  buildRoutineBaseEntries,
  buildWeekEntries,
  getTeachingWeekSummary,
  weekHasTeachingClass,
} from "./routine";
import type { SemesterData } from "./types";

function baseData(overrides: Partial<SemesterData> = {}): SemesterData {
  return {
    semester: {
      id: "sem-1",
      seriesCode: "24",
      level: "2",
      academicSession: "2025-2026",
      firstTeachingDate: "2026-12-12",
      targetTeachingWeeks: 13,
      state: "active",
      routinePublishedAt: "2026-12-15T00:00:00.000Z",
      testsPublishedAt: "2026-12-15T00:00:00.000Z",
      finalsPublishedAt: "2026-12-15T00:00:00.000Z",
      version: 1,
    },
    courses: [
      {
        id: "c1",
        code: "MTE 2101",
        title: "Thermodynamics",
        type: "theory",
        teachers: [
          { id: "t1", courseId: "c1", teacherName: "Dr. Farhana Rahman" },
          { id: "t2", courseId: "c1", teacherName: "Md. Shahriar Kabir" },
        ],
      },
      {
        id: "c2",
        code: "MTE 2102",
        title: "Thermodynamics Lab",
        type: "lab",
        teachers: [{ id: "t3", courseId: "c2", teacherName: "Nusrat Jahan" }],
      },
    ],
    weeklyMeetings: [
      {
        id: "m1",
        courseId: "c1",
        teacherAssignmentId: "t1",
        day: "Sat",
        firstPeriod: 1,
        periodCount: 2,
        room: "Room 301",
      },
      {
        id: "m2",
        courseId: "c1",
        teacherAssignmentId: "t2",
        day: "Sun",
        firstPeriod: 3,
        periodCount: 1,
        room: "Room 302",
      },
      {
        id: "m3",
        courseId: "c2",
        teacherAssignmentId: "t3",
        day: "Mon",
        firstPeriod: 4,
        periodCount: 2,
        room: "Lab 2",
      },
    ],
    calendarChanges: [],
    classTests: [],
    finalExams: [],
    results: [],
    ...overrides,
  };
}

const confirmedTest = {
  id: "ct1",
  courseId: "c1",
  teacherAssignmentId: "t1",
  slotNumber: 1,
  plannedWeek: 1,
  confirmedDate: "2026-12-13",
  periodStart: 3,
  periodCount: 1,
  customStartTime: null,
  customEndTime: null,
  room: "Room 302",
  topics: "First law",
  state: "confirmed" as const,
  cancellationNotice: null,
  version: 1,
};

describe("buildRoutineBaseEntries (AC-2)", () => {
  it("places each weekly meeting on its own day of the week", () => {
    const entries = buildRoutineBaseEntries("2026-12-12", baseData());

    expect(
      entries.map((entry) => `${entry.key}:${entry.date}:${entry.firstPeriod}`),
    ).toEqual([
      "weekly:m1:2026-12-12:2026-12-12:1",
      "weekly:m2:2026-12-13:2026-12-13:3",
      "weekly:m3:2026-12-14:2026-12-14:4",
    ]);
    expect(entries[0]).toMatchObject({
      kind: "class",
      courseCode: "MTE 2101",
      teacherName: "Dr. Farhana Rahman",
      room: "Room 301",
      periodCount: 2,
    });
    expect(entries[2].kind).toBe("lab");
  });

  it("drops the rest of the block when a whole week is removed", () => {
    const data = baseData({
      calendarChanges: [
        {
          id: "ch1",
          targetDate: null,
          weekStartDate: "2026-12-19",
          action: "remove",
          weeklyMeetingId: "m1",
          courseId: null,
          teacherAssignmentId: null,
          day: null,
          firstPeriod: null,
          periodCount: null,
          room: null,
        },
      ],
    });

    expect(
      buildRoutineBaseEntries("2026-12-19", data).some((entry) =>
        entry.key.includes("m1"),
      ),
    ).toBe(false);
    expect(
      buildRoutineBaseEntries("2026-12-12", data).some((entry) =>
        entry.key.includes("m1"),
      ),
    ).toBe(true);
  });

  it("drops a meeting only on the date it names", () => {
    const data = baseData({
      calendarChanges: [
        {
          id: "ch2",
          targetDate: "2026-12-13",
          weekStartDate: null,
          action: "remove",
          weeklyMeetingId: "m2",
          courseId: null,
          teacherAssignmentId: null,
          day: null,
          firstPeriod: null,
          periodCount: null,
          room: null,
        },
      ],
    });

    expect(
      buildRoutineBaseEntries("2026-12-12", data).some((entry) =>
        entry.key.includes("m2"),
      ),
    ).toBe(false);
    expect(
      buildRoutineBaseEntries("2026-12-19", data).some((entry) =>
        entry.key.includes("m2"),
      ),
    ).toBe(true);
  });

  it("adds a replacement class saved against a week or a date", () => {
    const weekChange = {
      id: "ch3",
      targetDate: null,
      weekStartDate: "2026-12-12",
      action: "add" as const,
      weeklyMeetingId: null,
      courseId: "c1",
      teacherAssignmentId: "t2",
      day: "Tue" as const,
      firstPeriod: 5,
      periodCount: 1,
      room: "Room 305",
    };

    const entries = buildRoutineBaseEntries(
      "2026-12-12",
      baseData({ calendarChanges: [weekChange] }),
    );
    expect(entries).toHaveLength(4);
    expect(entries[3]).toMatchObject({
      key: "change:ch3",
      source: "calendar",
      day: "Tue",
      date: "2026-12-15",
      firstPeriod: 5,
      room: "Room 305",
    });

    expect(
      buildRoutineBaseEntries(
        "2026-12-19",
        baseData({ calendarChanges: [weekChange] }),
      ),
    ).toHaveLength(3);
  });

  it("ignores a date change that lands on Thursday or Friday", () => {
    const thursdayChange = {
      id: "ch4",
      targetDate: "2026-12-17",
      weekStartDate: null,
      action: "add" as const,
      weeklyMeetingId: null,
      courseId: "c1",
      teacherAssignmentId: "t1",
      day: "Thu" as never,
      firstPeriod: 1,
      periodCount: 1,
      room: "Room 101",
    };

    expect(
      buildRoutineBaseEntries(
        "2026-12-12",
        baseData({ calendarChanges: [thursdayChange] }),
      ),
    ).toHaveLength(3);
  });
});

describe("applyTestReplacements (AC-4)", () => {
  it("puts a confirmed class test in the place of the lecture it overlaps", () => {
    const data = baseData({ classTests: [confirmedTest] });
    const entries = buildWeekEntries("2026-12-12", data);

    const sunday = entries.filter((entry) => entry.date === "2026-12-13");
    expect(sunday).toHaveLength(1);
    expect(sunday[0]).toMatchObject({
      kind: "test",
      courseCode: "MTE 2101",
      firstPeriod: 3,
      topics: "First law",
    });
  });

  it("leaves the repeating lecture in place on every later week", () => {
    const data = baseData({ classTests: [confirmedTest] });
    const nextWeek = buildWeekEntries("2026-12-19", data);

    expect(nextWeek.some((entry) => entry.kind === "test")).toBe(false);
    expect(nextWeek.some((entry) => entry.key === "weekly:m2:2026-12-20")).toBe(
      true,
    );
  });

  it("replaces only the overlapping periods of the same date", () => {
    const data = baseData({
      weeklyMeetings: [
        {
          id: "m4",
          courseId: "c2",
          teacherAssignmentId: "t3",
          day: "Sun",
          firstPeriod: 5,
          periodCount: 1,
          room: "Room 303",
        },
        ...baseData().weeklyMeetings,
      ],
      classTests: [confirmedTest],
    });

    const sunday = buildWeekEntries("2026-12-12", data).filter(
      (entry) => entry.date === "2026-12-13",
    );
    expect(sunday.map((entry) => entry.firstPeriod).sort()).toEqual([3, 5]);
  });

  it("ignores a planned test with no confirmed date", () => {
    const data = baseData({
      classTests: [{ ...confirmedTest, state: "planned", confirmedDate: null }],
    });
    expect(
      buildWeekEntries("2026-12-12", data).some(
        (entry) => entry.kind === "test",
      ),
    ).toBe(false);
  });

  it("ignores a cancelled test", () => {
    const data = baseData({
      classTests: [{ ...confirmedTest, state: "cancelled" }],
    });
    const entries = applyTestReplacements(
      buildRoutineBaseEntries("2026-12-12", data),
      "2026-12-12",
      data,
    );
    expect(entries.filter((entry) => entry.date === "2026-12-13")).toHaveLength(
      1,
    );
    expect(entries.some((entry) => entry.kind === "test")).toBe(false);
  });
});

describe("weekHasTeachingClass and getTeachingWeekSummary (AC-2)", () => {
  it("counts a week with at least one class or lab", () => {
    expect(weekHasTeachingClass("2026-12-12", baseData())).toBe(true);
  });

  it("does not count a week whose classes were all removed", () => {
    const data = baseData({
      calendarChanges: baseData().weeklyMeetings.map((meeting) => ({
        id: `remove-${meeting.id}`,
        targetDate: null,
        weekStartDate: "2026-12-19",
        action: "remove" as const,
        weeklyMeetingId: meeting.id,
        courseId: null,
        teacherAssignmentId: null,
        day: null,
        firstPeriod: null,
        periodCount: null,
        room: null,
      })),
    });

    expect(weekHasTeachingClass("2026-12-19", data)).toBe(false);
    const summary = getTeachingWeekSummary(data, "2026-12-19");
    expect(summary.weekIndex).toBe(2);
    expect(summary.isTeachingWeek).toBe(false);
    expect(summary.teachingWeeksCounted).toBe(12);
    expect(summary.targetTeachingWeeks).toBe(13);
  });

  it("counts every week in the target when the routine repeats", () => {
    const summary = getTeachingWeekSummary(baseData(), "2026-12-12");
    expect(summary).toMatchObject({
      weekIndex: 1,
      isTeachingWeek: true,
      teachingWeekOrdinal: 1,
      teachingWeeksCounted: 13,
      targetTeachingWeeks: 13,
    });
  });

  it("skips a hole in the week numbering for the ordinal", () => {
    const data = baseData({
      calendarChanges: baseData().weeklyMeetings.map((meeting) => ({
        id: `remove-${meeting.id}`,
        targetDate: null,
        weekStartDate: "2026-12-19",
        action: "remove" as const,
        weeklyMeetingId: meeting.id,
        courseId: null,
        teacherAssignmentId: null,
        day: null,
        firstPeriod: null,
        periodCount: null,
        room: null,
      })),
    });

    const thirdWeek = getTeachingWeekSummary(data, "2026-12-26");
    expect(thirdWeek.weekIndex).toBe(3);
    expect(thirdWeek.teachingWeekOrdinal).toBe(2);
  });

  it("marks a week before the semester as outside it", () => {
    const summary = getTeachingWeekSummary(baseData(), "2026-12-05");
    expect(summary.weekIndex).toBe(0);
    expect(summary.isTeachingWeek).toBe(false);
    expect(summary.teachingWeekOrdinal).toBe(0);
  });
});
