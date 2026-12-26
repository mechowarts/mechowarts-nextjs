import { describe, expect, it } from "vitest";
import { utcMilliseconds as at } from "@/lib/schedule/dates";
import { buildFeed } from "./feed";
import { ROLE_NEWS, type News } from "./news";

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

describe("news that was written down", () => {
  const told = (row: object = {}, roll = "2408001") =>
    buildFeed({
      data: null,
      roll,
      chats: [],
      news: {
        told: [
          {
            id: "n1",
            subject: "class:mon:2026-12-26",
            title: "Signals class on Mon 28 Dec is cancelled",
            body: "It was at 8:00 AM in Room 301.",
            href: "/dashboard/schedule/class-routine?view=day&week=2026-12-28",
            labGroup: null,
            lastDay: "2026-12-28",
            at: now - 1000,
            ...row,
          },
        ],
      },
      states: new Map(),
      now,
    });

  it("shows until its day is over, and only to the half it is for", () => {
    expect(told()).toMatchObject([
      {
        key: "news:n1",
        kind: "schedule",
        title: "Signals class on Mon 28 Dec is cancelled",
        action: { type: "open", label: "See day" },
      },
    ]);
    expect(told({ lastDay: "2026-12-27" })).toHaveLength(1);
    expect(told({ lastDay: "2026-12-26" })).toEqual([]);
    expect(told({ lastDay: null })).toHaveLength(1);
    expect(told({ at: now - 14 * 86_400_000 })).toEqual([]);
    expect(told({ labGroup: "second" })).toEqual([]);
    expect(told({ labGroup: "second" }, "2408031")).toHaveLength(1);
  });

  it("only offers to open what is still there", () => {
    const test = { subject: "test:t", lastDay: null };
    const board = "/dashboard/schedule/exam-schedule?board=test";
    expect(told({ ...test, href: board + "&open=t" })).toMatchObject([
      { action: { label: "See test" } },
    ]);
    expect(told({ ...test, href: board })).toMatchObject([
      { action: { label: "See class tests" } },
    ]);
  });

  it("tells the owner that their note is gone", () => {
    expect(told({ subject: "note:n", lastDay: null })).toMatchObject([
      { kind: "note", action: { label: "See notes" } },
    ]);
  });

  it("tells somebody that they lost a role, so that their tabs change", () => {
    expect(told({ subject: "role:cr:24", lastDay: null })).toMatchObject([
      { key: ROLE_NEWS + "n1", kind: "work", action: { label: "See profile" } },
    ]);
  });
});

it("tells somebody about a new role, also when they are new themselves", () => {
  const roles = [
    { role: "cr" as const, series: "24", at: now - 2000 },
    { role: "cm" as const, series: "23", at: now - 3000 },
  ];
  const notes = buildFeed({
    data: null,
    roll: "2408001",
    chats: [],
    news: { roles },
    states: new Map(),
    joined: now - 1000,
    now,
  });
  expect(notes).toMatchObject([
    {
      title: "You are now class representative of 24 Series",
      href: "/dashboard/admin/semesters",
    },
    {
      title: "You are now content manager of 23 Series",
      href: "/dashboard/admin/questions",
    },
  ]);
});
