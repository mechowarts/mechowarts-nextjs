import { describe, expect, it } from "vitest";
import { utcMilliseconds as at } from "@/lib/schedule/dates";
import type {
  CalendarChangeView,
  LabGroup,
  SemesterData,
} from "@/lib/schedule/types";
import { buildFeed } from "./feed";
import type { News } from "./news";

const now = at("2026-12-27", "10:00");
const feed = (news: News) =>
  buildFeed({
    data: null,
    roll: "2408001",
    chats: [],
    news,
    states: new Map(),
    now,
  });

it("says when a championship is open, and how it went", () => {
  const friday = "2026-12-25";
  const [results, open] = feed({
    championship: {
      open: {
        day: friday,
        opensAt: at(friday, "20:00"),
        closesAt: at(friday, "22:00"),
      },
      results: [
        {
          day: friday,
          count: 20,
          marks: 14,
          place: 2,
          xp: 1060,
          at: at(friday, "22:00"),
        },
      ],
    },
  });
  expect(open).toMatchObject({
    title: "The championship is open",
    href: "/dashboard/championship",
    action: { label: "Take part" },
  });
  expect(results).toMatchObject({
    title: "Championship results are ready",
    body: "You got 14 of 20 and came 2nd. You earned 1,060 XP.",
    href: "/dashboard/championship?day=2026-12-25",
  });
});

it("leaves the place out when nobody had one", () => {
  const [{ body }] = feed({
    championship: {
      open: null,
      results: [
        { day: "2026-12-25", count: 20, marks: 0, place: null, xp: 0, at: now },
      ],
    },
  });
  expect(body).toBe("You got 0 of 20. You earned 0 XP.");
});

it("tells a student that they moved to another league", () => {
  const week = { week: "2026-12-19", place: 1 };
  expect(feed({ league: { ...week, tier: 1, nextTier: 2 } })).toMatchObject([
    {
      title: "You moved up to the Steel league",
      body: "You came 1st last week. A new week has started.",
      at: at("2026-12-26", "00:00"),
    },
  ]);
  expect(feed({ league: { ...week, tier: 2, nextTier: 1 } })[0].title).toBe(
    "You are back in the Aluminium league",
  );
});

it("puts badges that came together in one notification", () => {
  const [both, one] = feed({
    badges: [
      { badge: "contender", at: new Date(now - 1000) },
      { badge: "first-fit", at: new Date(now - 1000) },
      { badge: "ten-hours", at: new Date(now - 9000) },
    ],
  });
  expect(both).toMatchObject({
    title: "You earned 2 badges",
    body: "First fit and Contender.",
  });
  expect(one.title).toBe("You earned the badge Ten hours");
});

it("groups the lessons of one course and day, and opens a single one", () => {
  const signals = {
    code: "EEE 2297",
    title: "Signals",
    type: "theory" as const,
    level: "2-2",
  };
  const lab = { ...signals, code: "EEE 2288", title: "Drives", type: "lab" };
  const [two, one] = feed({
    lessons: [
      { course: signals, lesson: "a", title: "Sampling", due: "2026-12-27" },
      { course: signals, lesson: "b", title: "Filters", due: "2026-12-27" },
      {
        course: lab as typeof signals,
        lesson: "c",
        title: "Slip",
        due: "2026-12-26",
      },
    ],
  });
  expect(two).toMatchObject({
    title: "Go over 2 lessons again",
    body: "Sampling and Filters. Signals.",
    href: "/dashboard/theories?course=EEE%202297&level=2-2",
  });
  expect(one).toMatchObject({
    title: "Go over a lesson again",
    href: "/dashboard/sessionals?course=EEE%202288&level=2-2&lesson=c&again=1",
  });
});

it("tells whoever looks after things what waits for them", () => {
  const people = [1, 2, 3, 4].map((n) => ({
    roll: "240800" + n,
    name: "Student " + n,
    at: now - n * 1000,
  }));
  const [waiting, reports] = feed({
    reports: [{ code: "ME 2255", course: "Heat", count: 2, at: now - 60_000 }],
    waiting: people,
  });
  expect(waiting).toMatchObject({
    title: "4 students wait for approval",
    body: "Student 1, Student 2 and 2 more.",
    href: "/dashboard/admin/roll-access",
  });
  expect(reports).toMatchObject({
    title: "2 reports to check",
    href: "/dashboard/admin/questions?course=ME%202255",
  });
  expect(feed({ waiting: people.slice(0, 1) })[0]).toMatchObject({
    title: "1 student waits for approval",
    body: "Student 1 (2408001).",
  });
});

describe("a class that changes", () => {
  const change: CalendarChangeView = {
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
    createdAt: "2026-12-26T06:00:00.000Z",
  };
  const news = (
    changes: Partial<CalendarChangeView>,
    { roll = "2408001", labGroup = null as LabGroup | null } = {},
  ) => {
    const data = {
      semester: {
        id: "semester",
        seriesCode: "24",
        level: "2-2",
        academicSession: "2025-2026",
        firstTeachingDate: "2026-12-12",
        targetTeachingWeeks: 13,
        state: "active",
        routinePublishedAt: "2026-11-01T00:00:00.000Z",
        testsPublishedAt: null,
        finalsPublishedAt: null,
        version: 1,
      },
      courses: [
        {
          id: "signals",
          code: "EEE 2297",
          title: "Signals",
          type: "theory",
          teachers: [{ id: "t1", teacherName: "Dr A" }],
        },
      ],
      weeklyMeetings: [
        {
          id: "mon",
          courseId: "signals",
          teacherAssignmentId: "t1",
          day: "Mon",
          firstPeriod: 1,
          periodCount: 1,
          room: "Room 301",
          labGroup,
        },
      ],
      calendarChanges: [{ ...change, labGroup, ...changes }],
      classTests: [],
      finalExams: [],
      results: [],
    } as unknown as SemesterData;
    return buildFeed({ data, roll, chats: [], states: new Map(), now }).filter(
      ({ key }) => key.startsWith("change:"),
    );
  };

  it("says where a moved class went", () => {
    expect(news({})).toMatchObject([
      {
        title: "Signals has moved",
        body: "It is on Tue 29 Dec at 9:40 AM in Room 302, not on Mon 28 Dec at 8:00 AM.",
        href: "/dashboard/schedule/class-routine?week=2026-12-26",
      },
    ]);
  });

  it("says what is new when only the room changed", () => {
    expect(news({ targetDate: "2026-12-28", firstPeriod: 1 })).toMatchObject([
      {
        title: "Signals has changed",
        body: "Mon 28 Dec at 8:00 AM in Room 302, with Dr A.",
      },
    ]);
  });

  it("tells about an extra and a cancelled class", () => {
    expect(
      news({ replacesMeetingId: null, originalDate: "2026-12-29" })[0].title,
    ).toBe("Signals has an extra class");
    expect(
      news({
        action: "remove",
        replacesMeetingId: null,
        originalDate: null,
        targetDate: "2026-12-28",
        weeklyMeetingId: "mon",
      }),
    ).toMatchObject([
      {
        title: "Signals is cancelled",
        body: "There is no class on Mon 28 Dec at 8:00 AM.",
      },
    ]);
  });

  it("is quiet about the other half, the past, and the time before the timetable", () => {
    expect(news({}, { labGroup: "second" })).toEqual([]);
    expect(news({}, { labGroup: "second", roll: "2408031" })).toHaveLength(1);
    expect(news({ targetDate: "2026-12-26" })).toEqual([]);
    expect(news({ createdAt: "2026-10-30T06:00:00.000Z" })).toEqual([]);
  });
});
