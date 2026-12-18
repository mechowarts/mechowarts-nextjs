import { describe, expect, it } from "vitest";

import { buildExamView } from "./exam";
import type { SemesterData } from "./types";

const NOW = Date.parse("2026-12-15T06:00:00+06:00");

function data(overrides: Partial<SemesterData> = {}): SemesterData {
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
    weeklyMeetings: [],
    calendarChanges: [],
    classTests: [
      {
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
        state: "confirmed",
        cancellationNotice: null,
        version: 1,
      },
      {
        id: "ct2",
        courseId: "c1",
        teacherAssignmentId: "t2",
        slotNumber: 1,
        plannedWeek: 2,
        confirmedDate: "2026-12-22",
        periodStart: 3,
        periodCount: 1,
        customStartTime: null,
        customEndTime: null,
        room: "Room 401",
        topics: "Entropy",
        state: "confirmed",
        cancellationNotice: null,
        version: 1,
      },
      {
        id: "ct3",
        courseId: "c1",
        teacherAssignmentId: "t1",
        slotNumber: 2,
        plannedWeek: 4,
        confirmedDate: "2026-12-27",
        periodStart: null,
        periodCount: null,
        customStartTime: "09:00",
        customEndTime: "10:30",
        room: "Room 402",
        topics: "Rankine cycle",
        state: "confirmed",
        cancellationNotice: null,
        version: 1,
      },
      {
        id: "ct4",
        courseId: "c1",
        teacherAssignmentId: "t2",
        slotNumber: 2,
        plannedWeek: 4,
        confirmedDate: null,
        periodStart: 5,
        periodCount: 1,
        customStartTime: null,
        customEndTime: null,
        room: "Room 305",
        topics: "Heat exchanger",
        state: "planned",
        cancellationNotice: null,
        version: 1,
      },
      {
        id: "ct5",
        courseId: "c1",
        teacherAssignmentId: "t1",
        slotNumber: 3,
        plannedWeek: 5,
        confirmedDate: null,
        periodStart: null,
        periodCount: null,
        customStartTime: null,
        customEndTime: null,
        room: "Room 303",
        topics: "Carnot",
        state: "cancelled",
        cancellationNotice: "The teacher was on leave",
        version: 1,
      },
    ],
    finalExams: [
      {
        id: "f1",
        courseId: "c1",
        examDate: "2026-12-19",
        startTime: "09:00",
        endTime: "12:00",
        room: "Exam Hall 1",
        syllabus: "Chapters 1 to 5",
        version: 1,
      },
      {
        id: "f2",
        courseId: "c2",
        examDate: "2026-12-10",
        startTime: "09:00",
        endTime: "11:00",
        room: "Lab 2",
        syllabus: null,
        version: 1,
      },
    ],
    results: [
      { classTestId: "ct1", state: "score", scoreCents: 1850, version: 1 },
      { classTestId: "ct2", state: "absent", scoreCents: null, version: 1 },
      { classTestId: "ct3", state: "score", scoreCents: 1525, version: 1 },
      { classTestId: "ct5", state: "score", scoreCents: 1200, version: 1 },
    ],
    ...overrides,
  };
}

describe("buildExamView upcoming and past (AC-4)", () => {
  it("orders confirmed assessments by date and time", () => {
    const view = buildExamView(data(), NOW);
    expect(view.upcoming.map((item) => item.id)).toEqual(["f1", "ct2", "ct3"]);
    expect(view.upcoming[0]).toMatchObject({
      kind: "final",
      dateLabel: "Sat, 19 Dec 2026",
      timeLabel: "9:00 AM – 12:00 PM",
      room: "Exam Hall 1",
    });
  });

  it("folds a final and a test into the past after their end time", () => {
    const view = buildExamView(data(), NOW);
    expect(view.past.map((item) => item.id)).toEqual(["ct1", "f2"]);
  });

  it("moves a final to the past only after its end time", () => {
    const before = buildExamView(
      data(),
      Date.parse("2026-12-19T11:59:00+06:00"),
    );
    const after = buildExamView(
      data(),
      Date.parse("2026-12-19T12:00:01+06:00"),
    );

    expect(before.upcoming.some((item) => item.id === "f1")).toBe(true);
    expect(after.past.some((item) => item.id === "f1")).toBe(true);
  });

  it("carries the countdown inputs for each upcoming item", () => {
    const view = buildExamView(data(), NOW);
    const final = view.upcoming.find((item) => item.id === "f1");
    expect(final?.startMs).toBe(Date.parse("2026-12-19T03:00:00.000Z"));
    expect(final?.endMs).toBe(Date.parse("2026-12-19T06:00:00.000Z"));
  });
});

describe("buildExamView tentative tests (AC-4)", () => {
  it("groups a planned test by teaching week without a countdown", () => {
    const view = buildExamView(data(), NOW);
    expect(view.tentativeGroups).toHaveLength(1);
    const [group] = view.tentativeGroups;
    expect(group.label).toBe("Teaching week 4");
    expect(group.tests[0]).toMatchObject({
      id: "ct4",
      dateLabel: null,
      timeLabel: "11:40 AM – 12:30 PM",
      teacherName: "Md. Shahriar Kabir",
    });
  });

  it("groups a planned test with no week last", () => {
    const view = buildExamView(
      data({
        classTests: [
          { ...data().classTests[3], id: "ct6", plannedWeek: null },
          { ...data().classTests[3], id: "ct7", plannedWeek: 2 },
        ],
      }),
      NOW,
    );
    expect(view.tentativeGroups.map((group) => group.label)).toEqual([
      "Teaching week 2",
      "Teaching week not set",
    ]);
  });
});

describe("buildExamView cancellations (AC-4, AC-5)", () => {
  it("lists a cancelled test with its notice and keeps the saved result", () => {
    const view = buildExamView(data(), NOW);
    expect(view.cancelledTests).toHaveLength(1);
    expect(view.cancelledTests[0]).toMatchObject({
      id: "ct5",
      cancellationNotice: "The teacher was on leave",
      result: { state: "score", scoreCents: 1200 },
    });
  });

  it("keeps a cancelled test out of the upcoming list and the average", () => {
    const view = buildExamView(data(), NOW);
    expect(view.upcoming.some((item) => item.id === "ct5")).toBe(false);
    const marks = view.markGroups[0];
    expect(marks.cancelledTests.map((test) => test.id)).toEqual(["ct5"]);
    expect(marks.tests.map((test) => test.id)).toEqual([
      "ct1",
      "ct3",
      "ct2",
      "ct4",
    ]);
  });
});

describe("buildExamView marks (AC-5)", () => {
  it("shows a provisional best three average for the course", () => {
    const view = buildExamView(data(), NOW);
    const marks = view.markGroups[0];
    expect(marks.courseCode).toBe("MTE 2101");
    expect(marks.average).toMatchObject({
      status: "provisional",
      displayAverage: "11.25",
      counted: 3,
      recordedCount: 3,
      activeCount: 4,
    });
  });

  it("attaches each saved result to its own test", () => {
    const view = buildExamView(data(), NOW);
    const tests = view.markGroups[0].tests;
    expect(tests.find((test) => test.id === "ct1")?.result).toMatchObject({
      scoreCents: 1850,
    });
    expect(tests.find((test) => test.id === "ct2")?.result).toMatchObject({
      state: "absent",
    });
    expect(tests.find((test) => test.id === "ct4")?.result).toBeNull();
  });

  it("skips a course that has no class tests", () => {
    const view = buildExamView(data(), NOW);
    expect(view.markGroups.some((group) => group.courseId === "c2")).toBe(
      false,
    );
  });

  it("filters results by the student who owns them", () => {
    const view = buildExamView(data({ results: [] }), NOW);
    expect(view.markGroups[0].average).toMatchObject({
      status: "not_enough",
      displayAverage: null,
      recordedCount: 0,
    });
  });
});

it("sorts tentative tests by teaching day without inventing confirmed dates", () => {
  const semester = data({ finalExams: [] });
  const first = semester.classTests[0];
  semester.classTests = (["Wed", "Sat", "Mon"] as const).map(
    (plannedDay, i) => ({
      ...first,
      id: String(i),
      state: "planned",
      confirmedDate: null,
      plannedDay,
      plannedWeek: 4,
      periodStart: null,
      periodCount: null,
    }),
  );
  const view = buildExamView(semester, NOW);
  expect(view.tentativeGroups[0].tests.map((t) => t.plannedDay)).toEqual([
    "Sat",
    "Mon",
    "Wed",
  ]);
  expect(view.upcoming).toHaveLength(0);
});
