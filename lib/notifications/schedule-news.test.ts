import { describe, expect, it } from "vitest";
import type {
  CalendarChangeView,
  ClassTestView,
  FinalExamView,
  SemesterData,
} from "@/lib/schedule/types";
import { newsRow, scheduleChanges, type State } from "./schedule-news";

const today = "2026-12-27";
const meeting = {
  id: "mon",
  courseId: "signals",
  teacherAssignmentId: "t1",
  day: "Mon" as const,
  firstPeriod: 1,
  periodCount: 1,
  room: "Room 301",
};
const test: ClassTestView = {
  id: "ct",
  courseId: "signals",
  teacherAssignmentId: "t1",
  slotNumber: 1,
  plannedWeek: 3,
  confirmedDate: "2027-01-04",
  periodStart: 3,
  periodCount: 1,
  customStartTime: null,
  customEndTime: null,
  room: "Room 301",
  topics: null,
  state: "confirmed",
  cancellationNotice: null,
  version: 1,
};
const exam: FinalExamView = {
  id: "final",
  courseId: "signals",
  examDate: "2027-04-06",
  published: true,
  startTime: "09:00",
  endTime: "12:00",
  room: "Hall 1",
  syllabus: null,
  version: 1,
};
/** The class of Mon 28 Dec, somewhere else. */
const moved: CalendarChangeView = {
  id: "c1",
  action: "add",
  targetDate: "2026-12-29",
  weekStartDate: null,
  originalDate: "2026-12-28",
  replacesMeetingId: "mon",
  weeklyMeetingId: null,
  courseId: "signals",
  teacherAssignmentId: "t1",
  day: "Tue",
  firstPeriod: 3,
  periodCount: 1,
  room: "Room 302",
};
const off: CalendarChangeView = {
  ...moved,
  id: "c2",
  action: "remove",
  targetDate: null,
  weekStartDate: "2026-12-26",
  originalDate: null,
  replacesMeetingId: null,
  weeklyMeetingId: "mon",
};

function semester({
  semester,
  ...changes
}: Partial<SemesterData> | { semester?: object } = {}): SemesterData {
  return {
    semester: {
      id: "semester",
      seriesCode: "24",
      level: "2-2",
      academicSession: "2025-2026",
      firstTeachingDate: "2026-12-12",
      targetTeachingWeeks: 13,
      state: "active",
      routinePublishedAt: "2026-11-01T00:00:00.000Z",
      testsPublishedAt: "2026-11-01T00:00:00.000Z",
      finalsPublishedAt: null,
      vacations: [],
      version: 1,
      ...semester,
    },
    courses: [
      {
        id: "signals",
        code: "EEE 2297",
        title: "Signals",
        type: "theory",
        teachers: [
          { id: "t1", courseId: "signals", teacherName: "Dr A" },
          { id: "t2", courseId: "signals", teacherName: "Dr B" },
        ],
      },
      {
        id: "lab",
        code: "EEE 2288",
        title: "Drives Sessional",
        type: "lab",
        teachers: [{ id: "t3", courseId: "lab", teacherName: "Dr C" }],
      },
    ],
    weeklyMeetings: [meeting],
    calendarChanges: [],
    classTests: [],
    finalExams: [],
    results: [],
    ...changes,
  } as SemesterData;
}
const news = (before: object, after: object) =>
  scheduleChanges(semester(before), semester(after)).flatMap(
    (change) => newsRow(change, today) ?? [],
  );
const says = (before: object, after: object) =>
  news(before, after).map(({ title, body }) => title + ". " + body);

describe("a class", () => {
  const changed = (...calendarChanges: CalendarChangeView[]) => ({
    calendarChanges,
  });

  it("says where it went, and to look until both days are over", () => {
    expect(news({}, changed(moved))).toEqual([
      {
        subject: "class:mon:2026-12-26",
        title: "Signals class has moved to Tue 29 Dec",
        body: "It is at 9:40 AM in Room 302, not on Mon 28 Dec at 8:00 AM.",
        href: "/dashboard/schedule/class-routine?view=day&week=2026-12-29",
        labGroup: null,
        lastDay: "2026-12-29",
        was: expect.objectContaining({ day: "2026-12-28", start: "08:00" }),
      },
    ]);
  });

  it("tells about a second change, and about one that was taken back", () => {
    const wednesday = {
      ...moved,
      targetDate: "2026-12-30",
      day: "Wed" as const,
    };
    expect(says(changed(moved), changed(wednesday))).toEqual([
      "Signals class has moved to Wed 30 Dec. It is at 9:40 AM in Room 302, not on Tue 29 Dec at 9:40 AM.",
    ]);
    expect(says(changed(moved), {})).toEqual([
      "Signals class has moved back to Mon 28 Dec. It is at 8:00 AM in Room 301, not on Tue 29 Dec at 9:40 AM.",
    ]);
  });

  it("is cancelled for one day, never as a whole course", () => {
    expect(says({}, changed(off))).toEqual([
      "Signals class on Mon 28 Dec is cancelled. It was at 8:00 AM in Room 301.",
    ]);
    // Some know the day it had moved to, others only the first one.
    expect(says(changed(moved), changed(off))).toEqual([
      "Signals class on Tue 29 Dec is cancelled. It was at 9:40 AM in Room 302, moved from Mon 28 Dec.",
    ]);
    expect(says(changed(off), {})).toEqual([
      "Signals class on Mon 28 Dec is not cancelled any more. It is at 8:00 AM in Room 301.",
    ]);
  });

  it("names the time, the room or the teacher when that is what changed", () => {
    const here = {
      ...moved,
      targetDate: "2026-12-28",
      day: "Mon" as const,
      firstPeriod: 1,
      room: "Room 301",
    };
    const change = (fields: object) =>
      says({}, changed({ ...here, ...fields }));
    expect(change({ firstPeriod: 3 })).toEqual([
      "Signals class on Mon 28 Dec has a new time. It is at 9:40 AM in Room 301, not at 8:00 AM.",
    ]);
    expect(change({ room: "Room 9" })).toEqual([
      "Signals class on Mon 28 Dec has a new room. It is at 8:00 AM in Room 9, not in Room 301.",
    ]);
    expect(change({ periodCount: 2 })).toEqual([
      "Signals class on Mon 28 Dec ends at 9:40 AM. It is at 8:00 AM in Room 301.",
    ]);
    expect(change({ teacherAssignmentId: "t2" })).toEqual([
      "Signals class on Mon 28 Dec has another teacher. It is at 8:00 AM in Room 301, with Dr B, not Dr A.",
    ]);
    expect(says(changed({ ...here, room: "Room 9" }), {})).toEqual([
      "Signals class on Mon 28 Dec is as usual again. It is at 8:00 AM in Room 301, not in Room 9.",
    ]);
    expect(change({})).toEqual([]);
  });

  it("can be an extra one", () => {
    const extra = { ...moved, replacesMeetingId: null };
    expect(says({}, changed(extra))).toEqual([
      "Extra Signals class is on Tue 29 Dec. It is at 9:40 AM in Room 302, with Dr A.",
    ]);
    expect(says(changed(extra), {})).toEqual([
      "Extra Signals class on Tue 29 Dec is cancelled. It was at 9:40 AM in Room 302.",
    ]);
  });

  it("is news for the half whose lab it is", () => {
    const lab = {
      ...moved,
      courseId: "lab",
      teacherAssignmentId: "t3",
      replacesMeetingId: null,
      labGroup: "second" as const,
    };
    expect(news({}, changed(lab))).toMatchObject([
      {
        title: "Extra Drives Sessional is on Tue 29 Dec",
        labGroup: "second",
      },
    ]);
    expect(
      news(changed(lab), changed({ ...lab, labGroup: "first" })),
    ).toMatchObject([
      {
        title: "Extra Drives Sessional on Tue 29 Dec is for the 1st 30",
        labGroup: null,
      },
    ]);
  });

  it("can change on the weekly timetable", () => {
    const weekly = (...weeklyMeetings: object[]) => ({ weeklyMeetings });
    expect(
      says(
        weekly(meeting),
        weekly({ ...meeting, day: "Tue", firstPeriod: 3, room: "Room 302" }),
      ),
    ).toEqual([
      "Signals class has moved to Tue from now on. It is at 9:40 AM in Room 302, not on Mon at 8:00 AM.",
    ]);
    expect(says(weekly(), weekly(meeting))).toEqual([
      "Signals class is on Mon from now on. It is at 8:00 AM in Room 301, with Dr A.",
    ]);
    // What was changed about its days goes with it, and is not news too.
    expect(says({ ...weekly(meeting), ...changed(off) }, weekly())).toEqual([
      "Signals class is no longer on Mon. It was at 8:00 AM in Room 301.",
    ]);
  });

  it("is no news in the past, in a draft or before it is published", () => {
    const late = { ...off, weekStartDate: "2026-12-19" };
    expect(news({}, changed(late))).toEqual([]);
    for (const semester of [{ state: "draft" }, { routinePublishedAt: null }])
      expect(news({ semester }, { semester, ...changed(off) })).toEqual([]);
  });
});

describe("a class test", () => {
  const tests = (change: Partial<ClassTestView> = {}) => ({
    classTests: [{ ...test, ...change }],
  });

  it("is set, moved, cancelled, restored and removed", () => {
    expect(news({}, tests())).toMatchObject([
      {
        subject: "test:ct",
        title: "EEE 2297 class test is on Mon 4 Jan",
        body: "It is at 9:40 AM in Room 301, with Dr A.",
        href: "/dashboard/schedule/exam-schedule?board=test&open=ct",
        lastDay: "2027-01-04",
      },
    ]);
    expect(says(tests(), tests({ confirmedDate: "2027-01-05" }))).toEqual([
      "EEE 2297 class test has moved to Tue 5 Jan. It is at 9:40 AM in Room 301, not on Mon 4 Jan at 9:40 AM.",
    ]);
    const cancelled = tests({
      state: "cancelled",
      cancellationNotice: "The teacher is away.",
    });
    expect(says(tests(), cancelled)).toEqual([
      "EEE 2297 class test on Mon 4 Jan is cancelled. It was at 9:40 AM in Room 301. The teacher is away.",
    ]);
    expect(says(cancelled, tests())).toEqual([
      "EEE 2297 class test on Mon 4 Jan is not cancelled any more. It is at 9:40 AM in Room 301.",
    ]);
    expect(news(tests(), {})).toMatchObject([
      {
        title: "EEE 2297 class test is no longer on Mon 4 Jan",
        body: "There is no new date yet.",
        href: "/dashboard/schedule/exam-schedule?board=test",
      },
    ]);
    // Everybody knows that it does not take place.
    expect(says(cancelled, {})).toEqual([]);
  });

  it("is quiet about topics, plans and tests nobody can see", () => {
    expect(says(tests(), tests({ topics: "Sampling" }))).toEqual([]);
    expect(says({}, tests({ state: "planned" }))).toEqual([]);
    const semester = { testsPublishedAt: null };
    expect(says({ semester }, { semester, ...tests() })).toEqual([]);
  });
});

it("tells about the day of a semester exam", () => {
  const exams = (change: Partial<FinalExamView> = {}) => ({
    finalExams: [{ ...exam, ...change }],
  });
  expect(news({}, exams())).toMatchObject([
    {
      subject: "exam:signals",
      title: "EEE 2297 semester exam is on Tue 6 Apr",
      body: "It is at 9:00 AM in Hall 1.",
      href: "/dashboard/schedule/exam-schedule?board=final&open=final",
    },
  ]);
  expect(says(exams(), exams({ examDate: "2027-04-10" }))).toEqual([
    "EEE 2297 semester exam has moved to Sat 10 Apr. It is at 9:00 AM in Hall 1, not on Tue 6 Apr at 9:00 AM.",
  ]);
  expect(says(exams(), {})).toEqual([
    "EEE 2297 semester exam is no longer on Tue 6 Apr. There is no new date yet.",
  ]);
});

it("tells about vacations, also when their first day changes", () => {
  const vacations = (...vacations: object[]) => ({ semester: { vacations } });
  const winter = {
    name: "Winter break",
    start: "2027-01-10",
    end: "2027-01-14",
  };
  expect(news({}, vacations(winter))).toMatchObject([
    {
      title: "No classes from Sun 10 Jan to Thu 14 Jan",
      body: "Winter break.",
      lastDay: "2027-01-14",
      href: "/dashboard/schedule/class-routine?week=2027-01-10",
    },
  ]);
  const later = { ...winter, start: "2027-01-11" };
  expect(
    scheduleChanges(semester(vacations(winter)), semester(vacations(later))),
  ).toMatchObject([
    { subject: "vacation:2027-01-11", formerly: "vacation:2027-01-10" },
  ]);
  expect(says(vacations(winter), vacations(later))).toEqual([
    "Winter break has new dates. There are no classes from Mon 11 Jan to Thu 14 Jan, not from Sun 10 Jan to Thu 14 Jan.",
  ]);
  expect(says(vacations(winter), {})).toEqual([
    "Winter break is cancelled. There are classes from Sun 10 Jan to Thu 14 Jan.",
  ]);
  expect(
    says(vacations(winter), vacations({ ...winter, name: "Break" })),
  ).toEqual([]);
});

it("says nothing when something is back where it started", () => {
  const [{ was, ...change }] = scheduleChanges(
    semester(),
    semester({ calendarChanges: [moved] }),
  );
  // It comes from the database, which has its own order of keys.
  const stored = Object.fromEntries(Object.entries(was!).reverse()) as State;
  expect(newsRow({ ...change, was: stored, now: was }, today)).toBeNull();
});
