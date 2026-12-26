import { visibleTests } from "@/lib/schedule/overview";
import { calendarFinals } from "@/lib/schedule/calendar";
import {
  classTestTimeRange,
  formatDateLabel,
  formatTime12,
  isDateString,
  weekStartFor,
} from "@/lib/schedule/dates";
import { labLabels } from "@/lib/schedule/groups";
import {
  buildRoutineBaseEntries,
  cancelledEntries,
  entryTimes,
  weeklyTemplateEntries,
} from "@/lib/schedule/routine";
import type {
  CalendarChangeView,
  CourseView,
  RoutineGridEntry,
  SemesterData,
  Vacation,
} from "@/lib/schedule/types";

const CALENDAR = "/dashboard/schedule/class-routine";
const EXAMS = "/dashboard/schedule/exam-schedule?board=";

/** When and where a class, a class test or an exam is. */
export type Slot = {
  /** "Signals class" */
  what: string;
  /** A date, or "Mon" for a class on the weekly timetable. */
  day: string;
  start: string;
  end: string;
  room: string | null;
  teacher?: string;
  /** The half of the series it is for. Empty means everyone. */
  half?: "first" | "second" | null;
  /** The place it has on the weekly timetable. */
  usual?: boolean;
  /** Cancelled, and why. */
  off?: boolean;
  reason?: string | null;
};
export type State = Slot | Vacation;

export type Change = {
  /** What it is about. The bell shows the newest news of each subject. */
  subject: string;
  /** The subject it had until now. */
  formerly?: string;
  was: State | null;
  now: State | null;
  href: string;
};

/**
 * What is different for students after somebody saved the schedule. Only what
 * they can see counts: an active semester, and the parts that are published.
 */
export function scheduleChanges(
  before: SemesterData,
  after: SemesterData,
): Change[] {
  if (after.semester.state !== "active") return [];
  const changes = [
    ...(before.semester.routinePublishedAt
      ? [...classChanges(before, after), ...vacationChanges(before, after)]
      : []),
    ...testChanges(before, after),
    ...examChanges(before, after),
  ];
  return changes.filter(({ was, now }) => !same(was, now));
}

/** The row for the bell, or null when it is no news for anyone. */
export function newsRow(
  { subject, was, now, href }: Change,
  today: string,
): {
  subject: string;
  title: string;
  body: string;
  href: string;
  labGroup: "first" | "second" | null;
  lastDay: string | null;
  was: State | null;
} | null {
  const text = same(was, now) ? null : words(was, now);
  if (!text) return null;
  const days = [was, now].flatMap((state) => {
    const day = state && ("name" in state ? state.end : state.day);
    return day && isDateString(day) ? [day] : [];
  });
  // Whoever knows the old day needs the news until that one is over too.
  const lastDay = days.sort().at(-1) ?? null;
  if (lastDay && lastDay < today) return null;
  const halves = [was, now].flatMap((state) =>
    state && "what" in state ? [state.half ?? null] : [],
  );
  const [title, body] = text;
  return {
    subject,
    title,
    body,
    href,
    labGroup: halves.every((half) => half === halves[0])
      ? (halves[0] ?? null)
      : null,
    lastDay,
    was,
  };
}

const FACTS = ["what", "day", "start", "end", "room", "teacher", "half", "off"];

function same(a: State | null, b: State | null) {
  if (!a || !b) return a === b;
  const fact = (state: State, key: string) =>
    (state as Record<string, unknown>)[key] || null;
  return FACTS.every((key) => fact(a, key) === fact(b, key));
}

/** Pairs what is there before and after by its subject. */
function compare(
  before: Map<string, Slot>,
  after: Map<string, Slot>,
  href: (subject: string, gone: boolean) => string,
): Change[] {
  return [...new Set([...before.keys(), ...after.keys()])].map((subject) => {
    const was = before.get(subject) ?? null;
    const now = after.get(subject) ?? null;
    return { subject, was, now, href: href(subject, !now) };
  });
}

/* ─────────────────────────────── Classes ─────────────────────────────── */

export const dayHref = (day: string) => `${CALENDAR}?view=day&week=${day}`;

function classChanges(before: SemesterData, after: SemesterData): Change[] {
  const weekly = compare(
    weeklySlots(before),
    weeklySlots(after),
    () => EXAMS + "classes",
  ).filter(({ was, now }) => !same(was, now));
  // Taking a class off the timetable also removes what was changed about it.
  if (weekly.length) return weekly;

  const rows = (data: SemesterData) =>
    new Map(data.calendarChanges.map((row) => [JSON.stringify(row), row]));
  const [old, fresh] = [rows(before), rows(after)];
  const touched = [
    ...[...old].filter(([key]) => !fresh.has(key)),
    ...[...fresh].filter(([key]) => !old.has(key)),
  ];
  const subjects = new Set(touched.map(([, row]) => classSubject(row)));
  return [...subjects].flatMap((subject): Change[] => {
    const was = classSlot(before, subject);
    // An extra class that is gone was cancelled.
    const now =
      classSlot(after, subject) ??
      (was && subject.startsWith("extra:") ? { ...was, off: true } : null);
    return now ? [{ subject, was, now, href: dayHref(now.day) }] : [];
  });
}

/** One class in one week, or a class that is not on the weekly timetable. */
function classSubject(row: CalendarChangeView) {
  const meeting =
    row.action === "remove" ? row.weeklyMeetingId : row.replacesMeetingId;
  const day =
    row.action === "remove"
      ? (row.weekStartDate ?? row.targetDate)
      : row.originalDate;
  return meeting && day
    ? `class:${meeting}:${weekStartFor(day)}`
    : "extra:" + row.id;
}

function classSlot(data: SemesterData, subject: string): Slot | null {
  const [, meeting, ownWeek] = subject.split(":");
  const change = data.calendarChanges.find(
    (row) => row.action === "add" && classSubject(row) === subject,
  );
  const moved = change && (change.targetDate ?? change.weekStartDate);
  const week = moved ? weekStartFor(moved) : ownWeek;
  if (!week) return null;
  const entry = [
    ...buildRoutineBaseEntries(week, data),
    ...cancelledEntries(week, data, []),
  ].find((entry) =>
    change
      ? entry.key === "change:" + change.id
      : entry.source === "weekly" && entry.weeklyMeetingId === meeting,
  );
  if (!entry) return null;
  const slot = slotOf(entry, entry.date);
  return ownWeek ? slot : { ...slot, what: "Extra " + slot.what };
}

function weeklySlots(data: SemesterData) {
  return new Map(
    weeklyTemplateEntries(data).map((entry) => [
      "weekly:" + entry.weeklyMeetingId,
      { ...slotOf(entry, entry.day), usual: false },
    ]),
  );
}

/** "Signals class", because the course itself is not over or cancelled. */
export function className({ courseTitle, kind }: RoutineGridEntry) {
  if (kind !== "lab") return courseTitle + " class";
  return /sessional$/i.test(courseTitle)
    ? courseTitle
    : courseTitle + " sessional";
}

function slotOf(entry: RoutineGridEntry, day: string): Slot {
  const { start, end } = entryTimes(entry);
  const { labGroup } = entry;
  return {
    what: className(entry),
    day,
    start,
    end,
    room: entry.room || null,
    teacher: entry.teacherName,
    half: labGroup === "first" || labGroup === "second" ? labGroup : null,
    usual: entry.source === "weekly" && !entry.cancelled,
    off: !!entry.cancelled,
  };
}

/* ─────────────────────────── Tests and exams ─────────────────────────── */

function testChanges(before: SemesterData, after: SemesterData) {
  return compare(testSlots(before), testSlots(after), (subject, gone) =>
    gone ? EXAMS + "test" : testHref(subject.split(":")[1]),
  );
}

function testSlots(data: SemesterData) {
  return new Map(
    visibleTests(data).flatMap((test): [string, Slot][] => {
      const course = data.courses.find(({ id }) => id === test.courseId);
      const range = classTestTimeRange(test);
      // Until a test has a date and a time there is nothing to tell.
      if (!course || !range || !test.confirmedDate || test.state === "planned")
        return [];
      return [
        [
          "test:" + test.id,
          {
            what: testName(course),
            day: test.confirmedDate,
            start: range.startTime,
            end: range.endTime,
            room: test.room,
            teacher: course.teachers.find(
              ({ id }) => id === test.teacherAssignmentId,
            )?.teacherName,
            off: test.state === "cancelled",
            reason: test.cancellationNotice,
          },
        ],
      ];
    }),
  );
}

/** Opens the panel of one test, with its topics and the student's marks. */
export const testHref = (id: string) => `${EXAMS}test&open=${id}`;

/** "EEE 2297 class test" */
export const testName = (course: Pick<CourseView, "code" | "type">) =>
  course.code + (course.type === "lab" ? " lab quiz" : " class test");

function examChanges(before: SemesterData, after: SemesterData) {
  const id = (subject: string) =>
    after.finalExams.find((exam) => "exam:" + exam.courseId === subject)?.id;
  return compare(
    examSlots(before),
    examSlots(after),
    (subject, gone) => EXAMS + "final" + (gone ? "" : "&open=" + id(subject)),
  );
}

function examSlots(data: SemesterData) {
  return new Map(
    calendarFinals(data, false).map((exam): [string, Slot] => [
      // A course has one exam, so a new one is the old one on another day.
      "exam:" + exam.courseId,
      {
        what:
          data.courses.find(({ id }) => id === exam.courseId)!.code +
          " semester exam",
        day: exam.examDate,
        start: exam.startTime,
        end: exam.endTime,
        room: exam.room,
      },
    ]),
  );
}

/* ────────────────────────────── Vacations ────────────────────────────── */

function vacationChanges(before: SemesterData, after: SemesterData): Change[] {
  const rows = (data: SemesterData) =>
    new Map((data.semester.vacations ?? []).map((v) => [v.start, v]));
  const [old, fresh] = [rows(before), rows(after)];
  const change = (was: Vacation | null, now: Vacation | null): Change => ({
    subject: "vacation:" + (now ?? was)!.start,
    ...(was && now && was.start !== now.start
      ? { formerly: "vacation:" + was.start }
      : {}),
    was,
    now,
    href: `${CALENDAR}?week=${(now ?? was)!.start}`,
  });
  const gone = [...old.values()].filter(({ start }) => !fresh.has(start));
  const added = [...fresh.values()].filter(({ start }) => !old.has(start));
  const [from, to] = [gone[0], added[0]];
  return [
    ...[...fresh.values()].flatMap((now) => {
      const was = old.get(now.start);
      return was ? [change(was, now)] : [];
    }),
    ...(gone.length === 1 && added.length === 1
      ? [change(from, to)]
      : [
          ...gone.map((was) => change(was, null)),
          ...added.map((now) => change(null, now)),
        ]),
  ];
}

/* ─────────────────────────────── Words ───────────────────────────────── */

/** "Mon 28 Dec", or "Mon". */
const dayName = (day: string) =>
  isDateString(day)
    ? formatDateLabel(day)
        .replace(",", "")
        .replace(/ \d{4}$/, "")
    : day;
const time = formatTime12;
/** "at 8:00 AM in Room 301" */
const place = ({ start, room }: Slot) =>
  `at ${time(start)}` + (room ? " in " + room : "");

function words(was: State | null, now: State | null): [string, string] | null {
  const any = now ?? was;
  if (!any) return null;
  return "name" in any
    ? vacationWords(was as Vacation | null, now as Vacation | null)
    : slotWords(was as Slot | null, now as Slot | null);
}

function vacationWords(
  was: Vacation | null,
  now: Vacation | null,
): [string, string] | null {
  const span = ({ start, end }: Vacation) =>
    start === end
      ? "on " + dayName(start)
      : `from ${dayName(start)} to ${dayName(end)}`;
  if (!now)
    return (
      was && [was.name + " is cancelled", `There are classes ${span(was)}.`]
    );
  if (!was) return ["No classes " + span(now), now.name + "."];
  return [
    now.name + " has new dates",
    `There are no classes ${span(now)}, not ${span(was)}.`,
  ];
}

/**
 * Always with the day, so that nobody thinks the whole course is cancelled, and
 * with what it was before when that is no longer true.
 */
function slotWords(
  was: Slot | null,
  now: Slot | null,
): [string, string] | null {
  if (!now)
    return was && !was.off
      ? [
          `${was.what} is no longer on ${dayName(was.day)}`,
          isDateString(was.day)
            ? "There is no new date yet."
            : `It was ${place(was)}.`,
        ]
      : null;
  const it = `${now.what} on ${dayName(now.day)}`;
  if (now.off)
    return was && !was.off
      ? [
          `${now.what} on ${dayName(was.day)} is cancelled`,
          `It was ${place(was)}` +
            (was.day === now.day ? "." : `, moved from ${dayName(now.day)}.`) +
            (now.reason ? " " + now.reason : ""),
        ]
      : null;
  const later = isDateString(now.day) ? "" : " from now on";
  const here = `It is ${place(now)}`;
  if (!was)
    return [
      `${now.what} is on ${dayName(now.day)}${later}`,
      here + (now.teacher ? `, with ${now.teacher}.` : "."),
    ];
  if (was.off) return [it + " is not cancelled any more", here + "."];
  if (was.what !== now.what)
    return [`${it} instead of ${was.what}${later}`, here + "."];
  if (was.day !== now.day)
    return [
      `${now.what} has moved ${now.usual ? "back " : ""}to ${dayName(now.day)}${later}`,
      `${here}, not on ${dayName(was.day)} at ${time(was.start)}.`,
    ];
  const before =
    was.start !== now.start
      ? `, not at ${time(was.start)}`
      : was.room && was.room !== now.room
        ? `, not in ${was.room}`
        : "";
  if (now.usual) return [it + " is as usual again", `${here}${before}.`];
  if (was.start !== now.start)
    return [`${it} has a new time${later}`, `${here}${before}.`];
  if (was.end !== now.end)
    return [`${it} ends at ${time(now.end)}${later}`, here + "."];
  if (was.room !== now.room)
    return [
      it + (now.room ? " has a new room" + later : " has no room yet"),
      `${here}${before}.`,
    ];
  if (was.half !== now.half)
    return [
      `${it} is for ${now.half ? "the " + labLabels[now.half] : "everyone"}${later}`,
      here + ".",
    ];
  return [
    `${it} has another teacher${later}`,
    `${here}, with ${now.teacher}, not ${was.teacher}.`,
  ];
}
