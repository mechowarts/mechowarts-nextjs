import { timetableIssue } from "./timetable";
import {
  courseSessions,
  finishedBy,
  attendanceStats,
  labsAttended,
  occurrenceId,
  ownClasses,
  semesterClasses,
} from "./attendance";
import {
  calendarDate,
  matchesFilters,
  calendarFinals,
  weekLabel,
} from "./calendar";
import { overviewWeeks, teachingWeekStarts, classTestSlot } from "./calendar";
import { weekStartFor } from "./dates";
import { labFinalIssue, labFinalOptions, plannedFinals } from "./lab-finals";
import { describe, expect, it } from "vitest";

import {
  applyTestReplacements,
  buildRoutineBaseEntries,
  buildWeekEntries,
  cancelledEntries,
  sameAsWeekly,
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

describe("personal attendance", () => {
  const today = "2026-12-19";
  const future = { id: "next", date: "2026-12-20" };
  const attended = { id: "first", date: today, present: true };
  const missed = { id: "second", date: today, present: false };

  it("counts each scheduled entry once, even across multiple periods", () => {
    const data = baseData();
    data.semester.targetTeachingWeeks = 2;
    data.semester.vacations = [
      { name: "Break", start: "2026-12-12", end: "2026-12-18" },
    ];
    const classes = semesterClasses(data);
    expect(classes).toHaveLength(6);
    expect(classes.every((entry) => entry.date >= today)).toBe(true);
  });

  it("rounds the final target up, not the recorded percentage", () => {
    expect(
      attendanceStats([attended, missed, future], today, 50),
    ).toMatchObject({ rate: 0.5, needed: 1, canMiss: 0 });
    expect(attendanceStats([attended, future], today, 50)).toMatchObject({
      needed: 0,
      canMiss: 1,
    });
  });

  it("counts classes as present by default through today", () => {
    expect(
      attendanceStats([{ id: "unknown", date: today }, future], today, 75),
    ).toMatchObject({
      rate: 1,
      unmarked: 0,
      needed: 1,
      future: 1,
      canMiss: 0,
    });
  });
  it("gives a student the classes of their own half, whoever looks", () => {
    const data = baseData();
    data.semester.targetTeachingWeeks = 1;
    const lab = data.weeklyMeetings[2];
    data.weeklyMeetings = [
      data.weeklyMeetings[0],
      { ...lab, labGroup: "first" },
      { ...lab, id: "m4", day: "Tue", labGroup: "second" },
    ];
    const days = (roll: string) =>
      ownClasses(data, roll).map((entry) => entry.day);
    expect(days("2408030")).toEqual(["Sat", "Mon"]);
    expect(days("2408031")).toEqual(["Sat", "Tue"]);
    data.semester.routinePublishedAt = null;
    expect(ownClasses(data, "2408030")).toEqual([]);
  });

  it("offers a lab from its start and counts it from its end", () => {
    const data = baseData();
    data.semester.targetTeachingWeeks = 2;
    const classes = ownClasses(data, "2408001");
    const at = (time: string) => new Date("2026-12-14T" + time + "+06:00");
    // Monday, P4 and P5: 10:50 AM to 12:30 PM.
    const first = (time: string) =>
      courseSessions(data, "c2", classes, at(time))[0];
    expect(first("10:49")).toMatchObject({ started: false, finished: false });
    expect(first("10:50")).toMatchObject({ started: true, finished: false });
    expect(labsAttended(data, "c2", classes, at("10:50"))).toEqual({
      done: 0,
      total: 2,
    });
    const { id } = first("12:30");
    expect(labsAttended(data, "c2", classes, at("12:30")).done).toBe(1);
    data.attendance = [{ courseId: "c2", occurrence: id, present: false }];
    expect(labsAttended(data, "c2", classes, at("12:30")).done).toBe(0);
  });

  it("waits for the last period of a lab before counting it", () => {
    const lab = { date: today, firstPeriod: 1, periodCount: 3 };
    const finished = finishedBy(lab, new Date(today + "T10:29:00+06:00"));
    expect(finished).toBe(false);
    expect(
      attendanceStats([missed, { ...attended, finished }], today, 75),
    ).toMatchObject({ recorded: 1, attended: 0, rate: 0 });
    expect(finishedBy(lab, new Date(today + "T10:30:00+06:00"))).toBe(true);
  });
  it("ignores future sessions in the recorded rate", () => {
    const stats = attendanceStats([future], today, 75);
    expect(stats).toMatchObject({
      attended: 0,
      recorded: 0,
      rate: null,
      future: 1,
    });
  });
});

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
      teacherNames: ["Dr. Farhana Rahman"],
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

  it("shows a test outside the periods with its time, beside every class", () => {
    const evening = {
      ...confirmedTest,
      periodStart: null,
      periodCount: null,
      customStartTime: "17:15",
      customEndTime: "18:00",
    };
    const sunday = buildWeekEntries(
      "2026-12-12",
      baseData({ classTests: [evening] }),
    ).filter((entry) => entry.date === "2026-12-13");
    expect(sunday.map(({ kind }) => kind).sort()).toEqual(["class", "test"]);
    expect(sunday.find(({ kind }) => kind === "test")).toMatchObject({
      startTime: "17:15",
      endTime: "18:00",
      firstPeriod: 0,
      periodCount: 0,
    });
  });

  it("keeps a cancelled class in its place, until something replaces it", () => {
    const data = baseData({
      calendarChanges: [
        {
          id: "off",
          weekStartDate: "2026-12-12",
          action: "remove",
          weeklyMeetingId: "m2",
        } as SemesterData["calendarChanges"][number],
      ],
    });
    const week = (weekStart: string) => {
      const entries = buildWeekEntries(weekStart, data);
      return cancelledEntries(weekStart, data, entries);
    };
    expect(week("2026-12-12")).toMatchObject([
      { cancelled: "off", date: "2026-12-13", firstPeriod: 3 },
    ]);
    expect(week("2026-12-19")).toEqual([]);
    // It is not a class any more, so attendance never sees it.
    data.semester.targetTeachingWeeks = 1;
    expect(ownClasses(data, "2408001")).toHaveLength(2);
    data.classTests = [confirmedTest];
    expect(week("2026-12-12")).toEqual([]);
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

describe("Shared teaching slots", () => {
  it("lists both teachers unless a switch is set and skips a fully cancelled week", () => {
    const data = baseData();
    const meeting = data.weeklyMeetings[0];
    meeting.secondTeacherAssignmentId = "t2";
    expect(buildWeekEntries("2027-01-23", data)[0].teacherNames).toEqual([
      "Dr. Farhana Rahman",
      "Md. Shahriar Kabir",
    ]);
    meeting.switchWeek = 7;
    expect(buildWeekEntries("2027-01-16", data)[0].teacherNames).toEqual([
      "Dr. Farhana Rahman",
    ]);
    expect(buildWeekEntries("2027-01-23", data)[0].teacherNames).toEqual([
      "Md. Shahriar Kabir",
    ]);
    data.calendarChanges = data.weeklyMeetings.map((m) => ({
      id: "remove-" + m.id,
      action: "remove",
      weeklyMeetingId: m.id,
      weekStartDate: "2026-12-19",
      targetDate: null,
      courseId: null,
      teacherAssignmentId: null,
      firstPeriod: null,
      periodCount: null,
      day: null,
      room: null,
    }));
    expect(buildWeekEntries("2027-01-23", data)[0].teacherNames).toEqual([
      "Dr. Farhana Rahman",
    ]);
    expect(buildWeekEntries("2027-01-30", data)[0].teacherNames).toEqual([
      "Md. Shahriar Kabir",
    ]);
  });
  it("starts on the first teaching date and preserves each lab group", () => {
    const data = baseData();
    data.semester.firstTeachingDate = "2026-12-14";
    data.weeklyMeetings[2].labGroup = "first";
    data.weeklyMeetings.push({
      ...data.weeklyMeetings[2],
      id: "m4",
      labGroup: "second",
    });
    expect(buildWeekEntries("2026-12-12", data).map((e) => e.labGroup)).toEqual(
      ["first", "second"],
    );
  });
});

it("pauses teaching and rotations during vacation and extends the semester", () => {
  const data = baseData();
  data.semester.vacations = [
    { name: "Break", start: "2026-12-19", end: "2026-12-25" },
  ];
  data.weeklyMeetings[0].secondTeacherAssignmentId = "t2";
  data.weeklyMeetings[0].switchWeek = 3;
  expect(buildWeekEntries("2026-12-19", data)).toHaveLength(0);
  expect(getTeachingWeekSummary(data, "2026-12-26").teachingWeekOrdinal).toBe(
    2,
  );
  expect(buildWeekEntries("2026-12-26", data)[0].teacherNames).toEqual([
    "Dr. Farhana Rahman",
  ]);
  expect(buildWeekEntries("2027-01-02", data)[0].teacherNames).toEqual([
    "Md. Shahriar Kabir",
  ]);
  const weeks = overviewWeeks(data, "semester", "2026-12-12");
  expect(weeks).toHaveLength(14);
  expect(weeks[1].label).toBe("Vacation");
  expect(weeks.at(-1)?.label).toBe("Week 13");
});
it("resumes immediately after a partial vacation and keeps confirmed assessments", () => {
  const data = baseData({ classTests: [confirmedTest] });
  data.semester.vacations = [
    { name: "Break", start: "2026-12-12", end: "2026-12-13" },
  ];
  expect(
    buildWeekEntries("2026-12-12", data)
      .map((e) => e.kind)
      .sort(),
  ).toEqual(["lab", "test"]);
  expect(getTeachingWeekSummary(data, "2026-12-12").teachingWeekOrdinal).toBe(
    1,
  );
  expect(overviewWeeks(data, "month", "2026-12-18")).toHaveLength(5);
});

it("skips the RUET weekend only when hidden", () => {
  expect(calendarDate("2026-12-16", 1, false)).toBe("2026-12-19");
  expect(calendarDate("2026-12-19", -1, false)).toBe("2026-12-16");
  expect(calendarDate("2026-12-16", 1, true)).toBe("2026-12-17");
});
it("combines course, type and exact teacher filters on shared periods", () => {
  const data = baseData();
  data.weeklyMeetings[0].secondTeacherAssignmentId = "t2";
  const entry = buildWeekEntries("2026-12-12", data)[0];
  const filter = {
    weekends: false,
    teacher: "Md. Shahriar Kabir",
    kind: "class",
    course: "c1",
  };
  expect(matchesFilters(entry, filter)).toBe(true);
  for (const patch of [
    { kind: "test" },
    { teacher: "Kabir" },
    { course: "c2" },
  ])
    expect(matchesFilters(entry, { ...filter, ...patch })).toBe(false);
});

it("rotates 0.75-credit labs by teaching week and skips full vacations", () => {
  const data = baseData();
  data.courses[1].credits = "0.75";
  data.weeklyMeetings[2].labGroup = "second";
  const lab = (date: string) =>
    buildWeekEntries(date, data).find((e) => e.kind === "lab");
  expect(lab("2027-01-09")?.labGroup).toBe("first");
  expect(lab("2027-01-16")?.labGroup).toBe("second");
  data.semester.vacations = [
    { name: "Break", start: "2027-01-16", end: "2027-01-22" },
  ];
  expect(lab("2027-01-16")).toBeUndefined();
  expect(lab("2027-01-23")?.labGroup).toBe("second");
  expect(lab("2027-01-30")?.labGroup).toBe("first");
  data.courses[1].credits = "1.50";
  expect(lab("2027-01-30")?.labGroup).toBe("second");
});

it("resolves test dates by teaching week, honoring the planned weekday and skipping vacations", () => {
  const data = baseData();
  data.semester.vacations = [
    { start: "2026-12-19", end: "2026-12-25", name: "Break" },
    { start: "2026-12-26", end: "2026-12-26", name: "Holiday" },
  ];
  const weeks = teachingWeekStarts(data);
  expect(weeks[1]).toBe("2026-12-26");
  expect(classTestSlot(data, weeks[1], "c1", null)?.date).toBe("2026-12-27");
  expect(classTestSlot(data, weeks[1], "c1", "Tue")?.date).toBe("2026-12-29");
  expect(classTestSlot(data, weeks[1], "c1", "Sat")).toBeNull();
  expect(classTestSlot(data, weeks[99], "c1", null)).toBeNull();
});

it("prefers the selected teacher's class and respects an explicit weekday", () => {
  const data = baseData();
  expect(
    classTestSlot(data, "2026-12-12", "c1", null, "t2")?.meeting,
  ).toMatchObject({ day: "Sun", firstPeriod: 3, room: "Room 302" });
  expect(
    classTestSlot(data, "2026-12-12", "c1", "Sat", "t2")?.meeting,
  ).toMatchObject({ day: "Sat", firstPeriod: 1, periodCount: 2 });
});

it("requires three theory periods and swaps both lab slots after the selected teaching week", () => {
  const data = baseData();
  const lab = data.courses[1];
  lab.credits = "1.50";
  const slot = data.weeklyMeetings[2];
  slot.labGroup = "first";
  slot.periodCount = 3;
  // A double and a single period, then two singles
  expect(timetableIssue(data)).not.toContain("periods)");
  data.weeklyMeetings[0].periodCount = 1;
  expect(timetableIssue(data)).toContain("2/3");
  data.weeklyMeetings.push({
    ...data.weeklyMeetings[1],
    id: "extra",
    day: "Wed",
  });
  expect(timetableIssue(data)).toContain(lab.code);
  data.weeklyMeetings.push({
    ...slot,
    id: "other",
    day: "Tue",
    labGroup: "second",
  });
  expect(timetableIssue(data)).toContain("swap week");
  lab.labSwitchAfterWeek = 2;
  expect(timetableIssue(data)).toBeNull();
  slot.firstPeriod = 2;
  expect(timetableIssue(data)).toContain("P1, P4 or P7");
  slot.firstPeriod = 4;
  slot.periodCount = 2;
  expect(timetableIssue(data)).toContain("three periods");
  slot.periodCount = 3;
  const groups = (week: string) =>
    buildWeekEntries(week, data)
      .filter((e) => e.kind === "lab")
      .map((e) => e.labGroup);
  expect(groups("2026-12-19")).toEqual(["first", "second"]);
  expect(groups("2026-12-26")).toEqual(["second", "first"]);
  lab.credits = "0.75";
  expect(timetableIssue(data)).toContain("one alternating slot");
  data.weeklyMeetings.pop();
  expect(timetableIssue(data)).toBeNull();
});

it("says what changed on a day, and where a moved class went", () => {
  const data = baseData();
  const [first] = data.weeklyMeetings;
  const change = (
    over: Partial<SemesterData["calendarChanges"][number]> = {},
  ) => ({
    id: "exception",
    action: "add" as const,
    weeklyMeetingId: null,
    replacesMeetingId: first.id,
    originalDate: "2026-12-12",
    targetDate: "2026-12-15",
    weekStartDate: null,
    courseId: first.courseId,
    teacherAssignmentId: first.teacherAssignmentId,
    secondTeacherAssignmentId: null,
    day: "Tue" as const,
    firstPeriod: 5,
    periodCount: 2,
    room: first.room,
    ...over,
  });
  const look = (over?: Parameters<typeof change>[0]) => {
    data.calendarChanges = [change(over)];
    const week = (start: string) => {
      const entries = buildWeekEntries(start, data);
      return [...entries, ...cancelledEntries(start, data, entries)];
    };
    const all = [...week("2026-12-12"), ...week("2026-12-19")];
    return {
      changed: all.find((entry) => entry.changed)?.changed,
      old: all.find((entry) => entry.cancelled),
    };
  };
  expect(look()).toMatchObject({
    changed: "Moved from Sat 8:00 AM",
    old: {
      cancelled: "exception",
      movedTo: "Tue 11:40 AM",
      date: "2026-12-12",
      firstPeriod: 1,
    },
  });
  expect(look({ targetDate: "2026-12-20", day: "Sun" })).toMatchObject({
    changed: "Moved from Sat 12 Dec, 8:00 AM",
    old: { movedTo: "Sun 20 Dec, 11:40 AM" },
  });
  // Another room or teacher leaves nothing behind at the old place.
  const here = { targetDate: "2026-12-12", day: "Sat" as const };
  expect(
    look({ ...here, firstPeriod: 1, room: "Lab 9", teacherAssignmentId: "t2" }),
  ).toEqual({ changed: "New room, another teacher", old: undefined });
  expect(look({ replacesMeetingId: null }).changed).toBe("Extra class");

  // Another course has its own room and teacher.
  const other = { courseId: "c2", teacherAssignmentId: "t3", room: "Lab 2" };
  expect(look({ ...here, ...other, firstPeriod: 1 })).toEqual({
    changed: "Instead of MTE 2101",
    old: undefined,
  });
  // Its own course did not move to Tuesday with it.
  const gone = look(other);
  expect(gone.changed).toBe("Instead of MTE 2101, Sat 8:00 AM");
  expect(gone.old?.cancelled).toBe("exception");
  expect(gone.old?.movedTo).toBeUndefined();

  // Back at its own time and room, there is no change left.
  const [weekly] = buildWeekEntries("2026-12-12", baseData());
  expect(sameAsWeekly(weekly, change({ ...here, firstPeriod: 1 }))).toBe(true);
  expect(sameAsWeekly(weekly, change(here))).toBe(false);
  expect(
    sameAsWeekly(weekly, change({ ...here, firstPeriod: 1, room: "Lab 9" })),
  ).toBe(false);
});

it("calls a lab off for the half that does not have it this time", () => {
  const data = baseData();
  const lab = data.weeklyMeetings[2];
  const give = (from: "second" | null, to: "first") => {
    lab.labGroup = from;
    data.calendarChanges = [
      {
        id: "given",
        action: "add",
        weeklyMeetingId: null,
        replacesMeetingId: lab.id,
        originalDate: "2026-12-14",
        targetDate: "2026-12-15",
        weekStartDate: null,
        courseId: lab.courseId,
        teacherAssignmentId: lab.teacherAssignmentId,
        day: "Tue",
        firstPeriod: 4,
        periodCount: 2,
        room: lab.room,
        labGroup: to,
      },
    ];
    const entries = buildWeekEntries("2026-12-12", data);
    return [
      ...entries.filter(({ changed }) => changed),
      ...cancelledEntries("2026-12-12", data, entries),
    ].map(({ labGroup, changed, movedTo }) => [labGroup, changed ?? movedTo]);
  };
  expect(give("second", "first")).toEqual([
    ["first", "Moved from Mon 10:50 AM, for the 1st 30 this time"],
    ["second", undefined],
  ]);
  expect(give(null, "first")).toEqual([
    ["first", "Moved from Mon 10:50 AM, for the 1st 30 this time"],
    ["first", "Tue 10:50 AM"],
    ["second", undefined],
  ]);
});

it("keeps a cancelled class test in the calendar, crossed out", () => {
  const cancelled = {
    ...confirmedTest,
    state: "cancelled" as const,
    cancellationNotice: "The teacher is away.",
  };
  const data = baseData({ classTests: [cancelled] });
  const look = () => {
    const week = weekStartFor(cancelled.confirmedDate!);
    const entries = buildWeekEntries(week, data);
    expect(entries.some(({ kind }) => kind === "test")).toBe(false);
    return cancelledEntries(week, data, entries);
  };
  // The class it had replaced is back, so the test is above the periods.
  expect(look()).toMatchObject([
    {
      key: "test:" + cancelled.id,
      cancelled: cancelled.id,
      reason: "The teacher is away.",
      firstPeriod: 0,
      startTime: expect.any(String),
    },
  ]);
  data.weeklyMeetings = [];
  expect(look()).toMatchObject([{ firstPeriod: cancelled.periodStart }]);
});

describe("a lab final", () => {
  const slot = "weekly:m3:2026-12-14";
  const planned = (over: Partial<SemesterData> = {}) => {
    const data = baseData(over);
    data.semester.labFinals = {
      finals: [{ courseId: "c2", group: "first", slot }],
      viva: null,
    };
    return data;
  };
  const days = (data: SemesterData) =>
    [
      ...buildWeekEntries("2026-12-12", data),
      ...buildWeekEntries("2027-03-20", data),
    ].flatMap((entry) => (entry.labFinal ? [entry.date] : []));
  const move = (targetDate: string) => ({
    id: "moved",
    action: "add" as const,
    weeklyMeetingId: null,
    replacesMeetingId: "m3",
    originalDate: "2026-12-14",
    targetDate,
    weekStartDate: null,
    courseId: "c2",
    teacherAssignmentId: "t3",
    day: "Tue" as const,
    firstPeriod: 4,
    periodCount: 2,
    room: "Lab 9",
  });

  it("moves with its class, on one day and on the timetable", () => {
    expect(days(planned())).toEqual(["2026-12-14"]);
    const moved = planned({ calendarChanges: [move("2026-12-15")] });
    expect(days(moved)).toEqual(["2026-12-15"]);
    expect(plannedFinals(moved)).toMatchObject([{ entry: { room: "Lab 9" } }]);
    const weekly = planned();
    weekly.weeklyMeetings[2] = {
      ...weekly.weeklyMeetings[2],
      day: "Wed",
      firstPeriod: 1,
    };
    expect(days(weekly)).toEqual(["2026-12-16"]);
  });

  it("follows into a week after the last classes", () => {
    const late = planned({ calendarChanges: [move("2027-03-23")] });
    expect(teachingWeekStarts(late)).not.toContain("2027-03-20");
    expect(days(late)).toEqual(["2027-03-23"]);
    expect(plannedFinals(late)).toHaveLength(1);
    expect(
      labFinalIssue(labFinalOptions(late), late.semester.labFinals!),
    ).toBeNull();
  });

  it("is gone when its class is cancelled", () => {
    const off = planned({
      calendarChanges: [
        {
          ...move(""),
          action: "remove",
          weeklyMeetingId: "m3",
          replacesMeetingId: null,
          originalDate: null,
          targetDate: null,
          weekStartDate: "2026-12-12",
        },
      ],
    });
    expect(days(off)).toEqual([]);
    expect(plannedFinals(off)).toEqual([]);
  });
});

it("keeps a moved calendar occurrence independent of later timetable edits", () => {
  const data = baseData();
  const meeting = data.weeklyMeetings[0];
  const original = buildWeekEntries("2026-12-12", data).find(
    (e) => e.weeklyMeetingId === meeting.id,
  )!;
  data.calendarChanges.push({
    id: "exception",
    action: "add",
    weeklyMeetingId: null,
    replacesMeetingId: meeting.id,
    originalDate: "2026-12-12",
    targetDate: "2026-12-15",
    weekStartDate: null,
    courseId: meeting.courseId,
    teacherAssignmentId: "t2",
    secondTeacherAssignmentId: "t1",
    day: "Tue",
    firstPeriod: 5,
    periodCount: 1,
    room: "Extra room",
  });
  meeting.room = "Updated room";
  meeting.day = "Wed";
  meeting.firstPeriod = 7;
  const week = buildWeekEntries("2026-12-12", data);
  expect(week.some((e) => e.weeklyMeetingId === meeting.id)).toBe(false);
  expect(occurrenceId(week.find((e) => e.source === "calendar")!)).toBe(
    occurrenceId(original),
  );
  expect(week.find((e) => e.source === "calendar")).toMatchObject({
    date: "2026-12-15",
    room: "Extra room",
    firstPeriod: 5,
    teacherAssignmentId: "t2",
    secondTeacherAssignmentId: "t1",
  });
  expect(
    buildWeekEntries("2026-12-19", data).find(
      (e) => e.weeklyMeetingId === meeting.id,
    ),
  ).toMatchObject({ day: "Wed", firstPeriod: 7, room: "Updated room" });
  data.calendarChanges[0].targetDate = "2026-12-22";
  expect(
    buildWeekEntries("2026-12-12", data).some(
      (e) => e.weeklyMeetingId === meeting.id,
    ),
  ).toBe(false);
  expect(
    buildWeekEntries("2026-12-19", data).filter(
      (e) => e.courseId === meeting.courseId,
    ),
  ).toHaveLength(3);
});
it("accepts one all-rolls 1.5-credit lab without a switch week", () => {
  const data = baseData();
  const lab = data.courses[1];
  data.courses = [lab];
  lab.credits = "1.50";
  const slot = { ...data.weeklyMeetings[2], periodCount: 3, labGroup: null };
  data.weeklyMeetings = [slot];
  expect(timetableIssue(data)).toBeNull();
  data.weeklyMeetings.push({
    ...slot,
    id: "extra",
    day: "Wed",
    labGroup: "second",
  });
  expect(timetableIssue(data)).toContain(lab.code);
});

it("stops repeating after the last teaching week while retaining dated changes", () => {
  const data = baseData();
  data.semester.targetTeachingWeeks = 2;
  data.semester.vacations = [
    { name: "Break", start: "2026-12-19", end: "2026-12-25" },
  ];
  expect(buildWeekEntries("2026-12-26", data)).toHaveLength(3);
  expect(buildWeekEntries("2027-01-02", data)).toEqual([]);
  expect(weekHasTeachingClass("2027-01-02", data)).toBe(false);
  expect(getTeachingWeekSummary(data, "2027-01-02").teachingWeekOrdinal).toBe(
    0,
  );
  data.calendarChanges.push({
    id: "extra",
    action: "add",
    courseId: "c1",
    teacherAssignmentId: "t1",
    targetDate: "2027-01-03",
    weekStartDate: null,
    weeklyMeetingId: null,
    firstPeriod: 1,
    periodCount: 1,
    day: "Sun",
    room: "301",
  });
  expect(buildWeekEntries("2027-01-02", data).map((e) => e.key)).toEqual([
    "change:extra",
  ]);
});

it("includes visible theory exams in the semester and week picker without extending attendance", () => {
  const data = baseData();
  data.semester.targetTeachingWeeks = 2;
  data.semester.finalsPublishedAt = null;
  const exam = {
    id: "final",
    courseId: "c1",
    examDate: "2027-01-03",
    startTime: "14:00",
    endTime: "17:00",
    room: "Hall",
    version: 1,
    syllabus: null,
  };
  data.finalExams = [
    exam,
    { ...exam, id: "lab", courseId: "c2", published: true },
  ];
  expect(calendarFinals(data, false)).toEqual([]);
  expect(calendarFinals(data, true)).toEqual([exam]);
  data.semester.finalsPublishedAt = "2026-12-19";
  data.finalExams = calendarFinals(data, false);
  expect(overviewWeeks(data, "semester", "2026-12-12").at(-1)).toEqual({
    week: "2027-01-02",
    label: "Week 4",
  });
  expect(weekLabel(data, "2027-01-02")).toBe("Week 4");
  expect(semesterClasses(data)).toHaveLength(6);
});
