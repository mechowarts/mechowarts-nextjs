import { describe, expect, it } from "vitest";
import { overview } from "./overview";
import type { ClassTestView, SemesterData } from "./types";

const test: ClassTestView = {
  id: "ct",
  courseId: "theory",
  teacherAssignmentId: "t1",
  slotNumber: 1,
  plannedWeek: 1,
  // A Thursday, when the weekly routine has no classes.
  confirmedDate: "2026-12-17",
  periodStart: null,
  periodCount: null,
  customStartTime: "10:00",
  customEndTime: "10:45",
  room: "Room 3",
  topics: null,
  state: "confirmed",
  cancellationNotice: null,
  version: 1,
};
function data(classTests: ClassTestView[] = []): SemesterData {
  return {
    semester: {
      id: "semester",
      seriesCode: "24",
      level: "2-2",
      academicSession: "2025-2026",
      firstTeachingDate: "2026-12-12",
      targetTeachingWeeks: 13,
      state: "active",
      routinePublishedAt: "2026-12-10T00:00:00.000Z",
      testsPublishedAt: "2026-12-10T00:00:00.000Z",
      finalsPublishedAt: null,
      version: 1,
    },
    courses: [
      {
        id: "theory",
        code: "MTE 2205",
        title: "Sensors",
        type: "theory",
        teachers: [{ id: "t1", courseId: "theory", teacherName: "A. Karim" }],
      },
    ],
    weeklyMeetings: [
      {
        id: "sat",
        courseId: "theory",
        teacherAssignmentId: "t1",
        day: "Sat",
        firstPeriod: 2,
        periodCount: 2,
        room: "Room 1",
      },
    ] as SemesterData["weeklyMeetings"],
    calendarChanges: [],
    classTests,
    finalExams: [],
    results: [],
  };
}

describe("overview agenda", () => {
  it("gives each class its start and end time", () => {
    const { agenda } = overview(data(), "2408020", "2026-12-12");
    expect(agenda).toMatchObject([
      { code: "MTE 2205", kind: "Class", time: "08:50", end: "10:30" },
    ]);
  });

  it("finds the next day with classes when today has none", () => {
    const { agenda, next } = overview(data(), "2408020", "2026-12-13");
    expect(agenda).toEqual([]);
    expect(next?.date).toBe("2026-12-19");
    expect(next?.items).toHaveLength(1);
  });

  it("lists a class test held outside the teaching week, once", () => {
    const thursday = overview(data([test]), "2408020", "2026-12-17");
    expect(thursday.agenda).toMatchObject([
      { kind: "Class test", time: "10:00", end: "10:45", title: "Sensors" },
    ]);
    const saturday = overview(
      data([
        {
          ...test,
          confirmedDate: "2026-12-12",
          customStartTime: null,
          customEndTime: null,
          periodStart: 2,
          periodCount: 1,
        },
      ]),
      "2408020",
      "2026-12-12",
    );
    expect(saturday.agenda.map((e) => e.kind)).toEqual(["Class test"]);
  });

  it("has nothing to show before the routine is published", () => {
    const draft = data([test]);
    draft.semester.routinePublishedAt = null;
    const result = overview(draft, "2408020", "2026-12-12");
    expect(result.agenda).toEqual([]);
    expect(result.next).toBeNull();
    expect(overview(null, "2408020", "2026-12-12").next).toBeNull();
  });
});
