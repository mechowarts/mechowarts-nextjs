import { expect, it } from "vitest";
import { TAKEN_OUT } from "@/lib/questions/marking";
import { utcMilliseconds } from "@/lib/schedule/dates";
import type { ClassTestView, SemesterData } from "@/lib/schedule/types";
import { buildFeed } from "./feed";
import { chatNotification } from "./model";

// Saturday, with one class for everyone and one lab for each half.
const test: ClassTestView = {
  id: "ct",
  courseId: "signals",
  teacherAssignmentId: "t1",
  slotNumber: 1,
  plannedWeek: 3,
  confirmedDate: "2026-12-28",
  periodStart: null,
  periodCount: null,
  customStartTime: "09:40",
  customEndTime: "10:10",
  room: "Room 301",
  topics: null,
  state: "confirmed",
  cancellationNotice: null,
  version: 1,
};
const meeting = (id: string, firstPeriod: number) => ({
  id,
  courseId: "signals",
  teacherAssignmentId: "t1",
  day: "Sat" as const,
  firstPeriod,
  periodCount: 1,
  room: "Room 301",
});
const lab = (id: string, labGroup: "first" | "second") => ({
  ...meeting(id, 4),
  courseId: "lab",
  labGroup,
});
function semester(changes: Partial<SemesterData> = {}): SemesterData {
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
      version: 1,
    },
    courses: [
      { id: "lab", code: "EEE 2288", title: "Drives Sessional", type: "lab" },
      { id: "signals", code: "EEE 2297", title: "Signals", type: "theory" },
    ].map((course) => ({ ...course, teachers: [] })) as SemesterData["courses"],
    weeklyMeetings: [meeting("sat", 1)],
    calendarChanges: [],
    classTests: [],
    finalExams: [],
    results: [],
    ...changes,
  };
}
const at = utcMilliseconds;
const feed = (
  data: SemesterData | null,
  now: number,
  extra: Partial<Parameters<typeof buildFeed>[0]> = {},
) =>
  buildFeed({
    data,
    roll: "2408001",
    chats: [],
    states: new Map(),
    now,
    ...extra,
  });

const occurrence = "weekly:sat:2026-12-26/2026-12-26";

it("reports a class once it ends and offers to mark it absent", () => {
  expect(feed(semester(), at("2026-12-26", "08:49"))).toEqual([]);
  expect(feed(semester(), at("2026-12-26", "08:50"))).toEqual([
    {
      key: "class:" + occurrence,
      kind: "class",
      title: "Signals class is over",
      body: "26 Dec, 8:00 AM to 8:50 AM. You are marked present.",
      href: "/dashboard/schedule/class-routine?view=day&week=2026-12-26",
      at: at("2026-12-26", "08:50"),
      read: false,
      action: {
        type: "attendance",
        semesterId: "semester",
        courseId: "signals",
        occurrence,
        absent: false,
      },
    },
  ]);
  const [absent] = feed(
    semester({
      attendance: [{ courseId: "signals", occurrence, present: false }],
    }),
    at("2026-12-26", "09:00"),
  );
  expect(absent.body).toContain("You are marked absent.");
  expect(absent.action).toMatchObject({ absent: true });
  // Two days later it has left the list.
  expect(feed(semester(), at("2026-12-28", "08:50"))).toEqual([]);
});

it("leaves out the other half's lab", () => {
  const data = semester({
    weeklyMeetings: [lab("a", "first"), lab("b", "second")],
  });
  const now = at("2026-12-26", "13:00");
  expect(feed(data, now).map((note) => note.key)).toEqual([
    "class:weekly:a:2026-12-26/2026-12-26",
  ]);
  expect(feed(data, now, { roll: "2408031" }).map((n) => n.key)).toEqual([
    "class:weekly:b:2026-12-26/2026-12-26",
  ]);
});

it("announces a class test the day before, then asks for the marks", () => {
  const data = semester({ weeklyMeetings: [], classTests: [test] });
  expect(feed(data, at("2026-12-27", "07:59"))).toEqual([]);
  const [soon] = feed(data, at("2026-12-27", "08:00"));
  expect(soon).toMatchObject({
    title: "EEE 2297 class test is tomorrow",
    body: "It starts at 9:40 AM in Room 301.",
    href: "/dashboard/theories?course=EEE%202297",
    action: { type: "open", label: "See topics" },
  });
  const [today] = feed(data, at("2026-12-28", "09:50"));
  expect(today.title).toBe("EEE 2297 class test is today");
  expect(today.key).toBe(soon.key);

  const [over, ...rest] = feed(data, at("2026-12-28", "10:10"));
  expect(rest).toEqual([]);
  expect(over).toMatchObject({
    title: "EEE 2297 class test is over",
    body: "Add your marks when you get them.",
    href: "/dashboard/schedule/exam-schedule?board=test&open=ct",
    action: { type: "marks", testId: "ct", result: null },
  });
  const result = {
    classTestId: "ct",
    state: "score" as const,
    scoreCents: 1550,
    version: 1,
  };
  const [marked] = feed(
    { ...data, results: [result] },
    at("2026-12-29", "10:00"),
  );
  expect(marked.body).toBe("You got 15.5 out of 20.");
});

it("reminds again when the day, time or room of a class test changes", () => {
  const key = (change: Partial<ClassTestView>) =>
    feed(
      semester({ classTests: [{ ...test, ...change }] }),
      at(change.confirmedDate ?? "2026-12-27", "08:00"),
    ).find((note) => note.key.startsWith("test-soon:"))!.key;
  const keys = [
    {},
    { confirmedDate: "2026-12-29" },
    { customStartTime: "11:40", customEndTime: "12:10" },
    { room: "Room 302" },
  ].map(key);
  expect(new Set(keys).size).toBe(4);
  expect(key({ topics: "Sampling" })).toBe(keys[0]);
});

it("leaves out what happened before a student joined", () => {
  const data = semester({
    classTests: [
      { ...test, id: "over", confirmedDate: "2026-12-26" },
      { ...test, confirmedDate: "2026-12-28" },
    ],
  });
  data.semester.finalsPublishedAt = "2026-12-26T06:00:00.000Z";
  const now = at("2026-12-27", "12:00");
  const keys = (joined?: number) =>
    feed(data, now, { joined }).map(({ key }) => key.split(":")[0]);
  expect(keys()).toEqual(["test-soon", "published", "test-done", "class"]);
  // The test of tomorrow is still to come.
  expect(keys(at("2026-12-27", "11:00"))).toEqual(["test-soon"]);
});

it("keeps tests and classes hidden until they are published", () => {
  const data = semester({ classTests: [test] });
  const now = at("2026-12-28", "11:00");
  const hidden = { ...data.semester, testsPublishedAt: null };
  expect(
    feed({ ...data, semester: hidden }, now).filter((n) => n.kind === "test"),
  ).toEqual([]);
  expect(
    feed({ ...data, semester: { ...hidden, routinePublishedAt: null } }, now),
  ).toEqual([]);
});

it("announces each published section for two weeks", () => {
  const data = semester({ weeklyMeetings: [] });
  data.semester.finalsPublishedAt = "2026-12-20T06:00:00.000Z";
  const now = Date.parse("2026-12-21T06:00:00Z");
  expect(feed(data, now)).toMatchObject([
    {
      title: "Semester exam dates are published",
      body: "Semester 2-2, 24 Series.",
      href: "/dashboard/schedule/exam-schedule?board=final",
    },
  ]);
  expect(feed(data, now + 14 * 86_400_000)).toEqual([]);
});

it("puts the newest first, and drops what was cleared", () => {
  const now = at("2026-12-26", "09:30");
  const chats = [7, 9].map((message) => ({
    thread: "240800" + message,
    message,
    at: now - message * 60_000,
    payload: chatNotification({
      senderName: "Niloy",
      body: "Are you coming?",
      recipientThread: "240800" + message,
    }),
  }));
  const keys = (states = new Map<string, boolean>()) =>
    feed(semester(), now, { chats, states }).map((n) => [n.key, n.read]);
  expect(keys()).toEqual([
    ["chat:2408007:7", false],
    ["chat:2408009:9", false],
    ["class:" + occurrence, false],
  ]);
  expect(
    keys(
      new Map([
        ["chat:2408007:7", true],
        ["class:" + occurrence, false],
      ]),
    ),
  ).toEqual([
    ["chat:2408009:9", false],
    ["class:" + occurrence, true],
  ]);
});

it("tells the owner of a note to check a payment, and the buyer the answer", () => {
  const now = at("2026-12-26", "10:00");
  const sale = {
    noteId: "n1",
    title: "Fourier series",
    state: "waiting" as const,
    price: 50,
    reference: "BLP4X7K2QM",
    buyer: "Rafi",
    owner: "Nadia",
    at: now - 1000,
  };
  const [check] = feed(null, now, { sales: [sale] });
  expect(check).toMatchObject({
    kind: "note",
    title: "Rafi paid for your notes",
    href: "/dashboard/notes?view=yours",
    action: { type: "open", label: "Check payment" },
  });
  const [paid] = feed(null, now, { sales: [{ ...sale, state: "paid" }] });
  expect(paid.href).toBe("/dashboard/notes?note=n1");
  expect(paid.key).not.toBe(check.key);
  const [refused] = feed(null, now, { sales: [{ ...sale, state: "refused" }] });
  expect(refused.body).toContain(
    "Nadia did not find transaction ID BLP4X7K2QM",
  );
});

it("tells a student how their report about a question ended", () => {
  const now = at("2026-12-26", "10:00");
  const report = {
    id: "r1",
    questionId: "q1",
    course: "Signals",
    state: "fixed" as const,
    reply: null,
    at: now - 1000,
  };
  const [fixed] = feed(null, now, { reports: [report] });
  expect(fixed).toMatchObject({
    kind: "question",
    title: "Your report was right",
    href: "/dashboard/questions?question=q1",
  });
  expect(fixed.body).toContain("15 XP");
  const [kept] = feed(null, now, {
    reports: [{ ...report, state: "kept", reply: "See page 40." }],
  });
  expect(kept.title).toBe("The question you reported is right");
  expect(kept.body).toContain("See page 40.");
  const [gone] = feed(null, now, {
    reports: [{ ...report, state: "kept", reply: TAKEN_OUT }],
  });
  expect(gone.title).toBe("The question you reported is gone");
  expect(gone.body).toBe("Signals. It was taken out of the bank.");
});
