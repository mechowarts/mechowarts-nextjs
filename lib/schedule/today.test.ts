import { describe, expect, it } from "vitest";
import { utcMilliseconds } from "./dates";
import { buildMachine, courseTopics } from "./machines";
import { overview } from "./overview";
import { splitSyllabus } from "./syllabus";
import { planToday } from "./today";
import type { ClassTestView, RoutineGridEntry, SemesterData } from "./types";

const chapters = splitSyllabus(
  "Signals: Energy, Step, Linearity, Convolution, Steady state, Switching.",
);
const keys = chapters.flatMap((c) => c.topics.map((t) => t.key));
// Saturday. The test is on Monday.
const saturday = "2026-12-26";
const at = (date: string, time: string) => utcMilliseconds(date, time);

const test: ClassTestView = {
  id: "ct",
  courseId: "signals",
  teacherAssignmentId: "t1",
  slotNumber: 1,
  plannedWeek: 1,
  confirmedDate: "2026-12-28",
  periodStart: null,
  periodCount: null,
  customStartTime: "09:40",
  customEndTime: "10:10",
  room: "Room 301",
  topics: null,
  // Stored in any order. The syllabus decides which topic comes next.
  topicKeys: [...keys].reverse(),
  state: "confirmed",
  cancellationNotice: null,
  version: 1,
};

function data(classTests: ClassTestView[] = [test]): SemesterData {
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
        id: "lab",
        code: "EEE 2288",
        title: "Drives Sessional",
        type: "lab",
        teachers: [],
        chapters: [],
      },
      {
        id: "signals",
        code: "EEE 2297",
        title: "Signals and Linear Systems",
        type: "theory",
        teachers: [{ id: "t1", courseId: "signals", teacherName: "A. Karim" }],
        chapters,
      },
    ],
    weeklyMeetings: [
      {
        id: "sat",
        courseId: "signals",
        teacherAssignmentId: "t1",
        day: "Sat",
        firstPeriod: 2,
        periodCount: 2,
        room: "Room 301",
      },
    ],
    calendarChanges: [],
    classTests,
    finalExams: [],
    results: [],
  };
}
const learn = (count: number, course = "signals") =>
  new Map([[course, new Set(keys.slice(0, count))]]);
function plan(
  source: SemesterData | null,
  learned = learn(0),
  date = saturday,
  time = "07:00",
) {
  const { agenda, next } = overview(source, "2408020", date);
  return planToday({
    data: source,
    learned,
    agenda,
    next,
    learnAt: (_, topic) => "/learn/" + topic,
    now: at(date, time),
  });
}

describe("Today with a class test ahead", () => {
  it("says how many topics are ready and how many to do today", () => {
    expect(plan(data(), learn(3))).toMatchObject({
      title: "Next: EEE 2297 class test on Monday",
      detail:
        "3 of 6 topics are ready. Do 2 today and you will finish on time.",
      progress: { done: 3, total: 6 },
      button: {
        // The name alone could be about any course.
        label: "Study Convolution in EEE 2297",
        href: "/learn/" + keys[3],
      },
      link: {
        label: "Start a focus session",
        href: "/dashboard/pomodoro?course=signals",
      },
    });
  });

  it("begins with what class tests asked before", () => {
    const source = data();
    const { agenda, next } = overview(source, "2408020", saturday);
    const { button } = planToday({
      data: source,
      learned: learn(1),
      agenda,
      next,
      learnAt: (_, topic) => "/learn/" + topic,
      // The first one is learned already.
      asked: (_, topic) => [keys[0], keys[3], keys[4]].includes(topic),
      now: at(saturday, "07:00"),
    });
    expect(button?.href).toBe("/learn/" + keys[3]);
  });

  it("leaves the course out when the topic says enough", () => {
    const source = data();
    source.courses[1].chapters = splitSyllabus("Sampling of a signal.");
    const topicKeys = courseTopics(source.courses[1]).map((t) => t.key);
    source.classTests = [{ ...test, topicKeys }];
    expect(plan(source).button?.label).toBe("Study Sampling of a signal");
  });

  it("asks for at least one topic a day", () => {
    const later = { ...test, confirmedDate: "2027-01-12" };
    const { title, detail } = plan(data([later]), learn(5));
    expect(title).toBe("Next: EEE 2297 class test on 12 January");
    expect(detail).toContain("Do 1 today");
  });

  it("asks for everything left on the test day, until it starts", () => {
    const before = plan(data(), learn(4), "2026-12-28", "08:00");
    expect(before.title).toBe("Next: EEE 2297 class test today");
    expect(before.detail).toBe(
      "4 of 6 topics are ready. Go over the other 2 before 9:40 AM.",
    );
    expect(before.until).toBe(at("2026-12-28", "09:40"));
    const during = plan(data(), learn(4), "2026-12-28", "09:50");
    expect(during.detail).toContain("The test started at 9:40 AM.");
    expect(during.until).toBe(at("2026-12-28", "10:10"));
  });

  it("moves on when the test ends", () => {
    const after = plan(data(), learn(4), "2026-12-28", "10:10");
    expect(after.title).not.toContain("class test");
    expect(after.progress).toBeNull();
  });

  it("picks the earliest confirmed test a student can see", () => {
    const early = { ...test, id: "early", confirmedDate: "2026-12-27" };
    expect(plan(data([test, early])).title).toContain("tomorrow");
    expect(
      plan(data([test, { ...early, state: "cancelled" }])).title,
    ).toContain("on Monday");
    const hidden = data([{ ...early, published: false }]);
    hidden.semester.testsPublishedAt = null;
    expect(plan(hidden).title).not.toContain("class test");
  });

  it("ignores the same topic learned in another course", () => {
    expect(plan(data(), learn(3, "lab")).progress?.done).toBe(0);
  });

  it("ignores topics that have left the syllabus", () => {
    const stale = { ...test, topicKeys: ["removed", keys[0]] };
    expect(plan(data([stale]), learn(1)).title).toBe(
      "You are ready for EEE 2297",
    );
  });

  it("keeps a long topic name out of the button", () => {
    const source = data();
    const name = "Representation of a signal using the impulse function";
    source.courses[1].chapters = splitSyllabus(name + ".");
    const topicKeys = courseTopics(source.courses[1]).map((t) => t.key);
    source.classTests = [{ ...test, topicKeys }];
    expect(plan(source)).toMatchObject({
      nextTopic: name,
      button: { label: "Study the next topic" },
    });
  });
});

describe("Today without a test to prepare for", () => {
  it("opens the course when the test has no topics yet", () => {
    expect(plan(data([{ ...test, topicKeys: [] }]))).toMatchObject({
      title: "Next: EEE 2297 class test on Monday",
      progress: null,
      button: {
        label: "Open the course",
        href: "/dashboard/theories?course=EEE%202297",
      },
    });
  });

  it("offers a review when every topic is ready", () => {
    expect(plan(data(), learn(6))).toMatchObject({
      title: "You are ready for EEE 2297",
      detail: "All 6 topics are ready. The class test is on Monday at 9:40 AM.",
      button: { label: "Review the topics" },
    });
  });

  it("offers past questions before a test, when its course has some", () => {
    const questions = new Map([["EEE 2297", 273]]);
    const ask = (classTests: ClassTestView[], known: number) =>
      planToday({
        data: data(classTests),
        learned: learn(known),
        agenda: [],
        next: null,
        questions,
        now: at(saturday, "08:00"),
      });
    const button = {
      label: "Practise 273 past questions",
      href: "/dashboard/questions?course=EEE+2297",
    };
    expect(ask([{ ...test, topicKeys: [] }], 0)).toMatchObject({
      button,
      link: { label: "Open the course" },
    });
    expect(ask([test], 6)).toMatchObject({
      button,
      link: { label: "Review the topics" },
    });
    // Learning what is left comes first.
    expect(ask([test], 2).button?.label).toMatch(/^Study /);
  });

  it("shows the next class, with its time", () => {
    const button = { label: "Start a focus session" };
    expect(plan(data([]))).toMatchObject({
      title: "Next: Signals and Linear Systems at 8:50 AM",
      button,
      until: at(saturday, "08:50"),
    });
    const live = plan(data([]), learn(0), saturday, "09:00");
    expect(live.title).toBe("Now: Signals and Linear Systems");
    expect(live.until).toBe(at(saturday, "10:30"));
    expect(plan(data([]), learn(0), saturday, "12:00").title).toBe(
      "Next: Signals and Linear Systems on 2 January at 8:50 AM",
    );
  });

  it("explains an unpublished timetable", () => {
    const source = data();
    source.semester.routinePublishedAt = null;
    expect(plan(source)).toMatchObject({
      title: "Nothing is scheduled yet",
      detail: "Your timetable has not been published yet.",
    });
  });

  it("has no button before the semester starts", () => {
    expect(plan(null)).toMatchObject({
      title: "Your semester has not started yet",
      button: null,
    });
  });

  it("says that a semester is over until the next one starts", () => {
    expect(
      planToday({
        data: null,
        learned: new Map(),
        agenda: [],
        next: null,
        over: "3-2",
        now: at(saturday, "12:00"),
      }),
    ).toMatchObject({
      title: "Semester 3-2 is over",
      button: { href: "/dashboard/semesters" },
    });
  });
});

describe("machine", () => {
  const now = new Date(at(saturday, "12:00"));
  const labOn = (date: string, more?: Partial<RoutineGridEntry>) =>
    ({
      key: "weekly:" + date,
      kind: "lab",
      courseId: "lab",
      date,
      firstPeriod: 1,
      periodCount: 3,
      ...more,
    }) as RoutineGridEntry;

  it("lists numbered parts first, then every other course", () => {
    const source = data();
    source.courses[0].code = "EEE 9999";
    expect(buildMachine(source, learn(3), [], now)).toMatchObject({
      topics: { done: 3, total: 6 },
      labs: { done: 0, total: 0 },
      rows: [
        { number: 3, name: "Controller", code: "EEE 2297", done: 3, total: 6 },
        { number: null, name: "Drives Sessional", done: 0, total: 0 },
      ],
    });
  });

  it("fills a sessional with the labs the student attended", () => {
    const source = data();
    source.attendance = [
      {
        courseId: "lab",
        occurrence: "weekly:2026-12-19/2026-12-19",
        present: false,
      },
    ];
    const classes = [
      labOn("2026-12-12"),
      labOn("2026-12-19"),
      // Still going on at noon, so it doesn't count yet.
      labOn(saturday, { firstPeriod: 4 }),
      labOn("2027-01-02"),
      labOn("2027-01-09", { labFinal: true }),
    ];
    const machine = buildMachine(source, learn(0), classes, now);
    expect(machine.labs).toEqual({ done: 1, total: 4 });
    expect(machine.rows[1]).toMatchObject({
      number: 8,
      name: "Motor drive",
      unit: "labs",
      done: 1,
      total: 4,
    });
  });

  it("uses course titles for a semester without a drawing", () => {
    const source = data();
    source.semester.level = "3-1";
    expect(buildMachine(source, learn(0), [], now).rows).toMatchObject([
      { number: null, name: "Drives Sessional" },
      { number: null, name: "Signals and Linear Systems" },
    ]);
  });
});
