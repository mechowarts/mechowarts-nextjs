import { visibleTests } from "@/lib/schedule/overview";
import { calendarFinals } from "@/lib/schedule/calendar";
import {
  classTestTimeRange,
  formatDateLabel,
  formatTime12,
  isDateString,
  weekStartFor,
} from "@/lib/schedule/dates";
import { alternatingLab, labLabels } from "@/lib/schedule/groups";
import { labGroups, plannedFinals } from "@/lib/schedule/lab-finals";
import { listed } from "@/lib/schedule/names";
import {
  buildRoutineBaseEntries,
  entryTimes,
  usualClass,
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
  /** How the halves take turns in a lab, so it is for both of them. */
  turns?: string | null;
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
  /** Everything of its kind that is there now. */
  present?: string[];
  was: State | null;
  now: State | null;
  /** Where a class belongs in this week, whatever was changed before. */
  usual?: Slot | null;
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
      ? [
          ...classChanges(before, after),
          // They also change when their class does, or a vacation.
          ...compare(finalItems(before), finalItems(after), "lab-finals"),
          ...vacationChanges(before, after),
        ]
      : []),
    ...compare(testItems(before), testItems(after), "test"),
    ...compare(examItems(before), examItems(after), "final"),
  ];
  return changes.filter(({ was, now }) => !same(was, now));
}

/**
 * How students know it from before this change. Most look at the bell once a
 * day, so a second change on one day starts where the first one did, and a
 * class always has its usual place.
 */
export const knownState = (
  { usual, was }: Change,
  /** Where the last news about it started. */
  last: State | null,
  today: boolean,
): State | null => usual ?? (today ? (last ?? was) : (was ?? last));

/**
 * The row for the bell, or null when it is no news for anyone. `base` is what
 * students know: how it was before the last changes, not between them.
 */
export function newsRow(
  { subject, was, now, usual, href }: Change,
  base: State | null,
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
  const states = [base, was, now].flatMap((state) => state ?? []);
  // Whoever knows an old day needs the news until that one is over too.
  const lastDay =
    states
      .map((state) => ("name" in state ? state.end : state.day))
      .filter(isDateString)
      .sort()
      .at(-1) ?? null;
  if (lastDay && lastDay < today) return null;
  const halves = new Set(
    states.map((state) => ("what" in state && state.half) || null),
  );
  const labGroup = halves.size === 1 ? [...halves][0] : null;
  // What is back where it was is only different from the last change.
  const back = same(base, now);
  const from = back ? was : base;
  const text =
    states[0] && "name" in states[0]
      ? vacationWords(
          from as Vacation | null,
          was as Vacation | null,
          now as Vacation | null,
        )
      : slotWords({
          base: base as Slot | null,
          from: from as Slot | null,
          was: was as Slot | null,
          now: now as Slot | null,
          back,
          usual: !!usual,
          both: !labGroup,
        });
  if (!text) return null;
  const [title, body] = text;
  return { subject, title, body, href, labGroup, lastDay, was: base };
}

const FACTS = [
  "what",
  "day",
  "start",
  "end",
  "room",
  "teacher",
  "half",
  "turns",
  "off",
];

export function same(a: State | null, b: State | null) {
  if (!a || !b) return a === b;
  const fact = (state: State, key: string) =>
    (state as Record<string, unknown>)[key] || null;
  return FACTS.every((key) => fact(a, key) === fact(b, key));
}

/** What students can see, by its subject, and where each is shown. */
type Items = Map<string, { slot: Slot; href: string }>;

/** Pairs what is there before and after. What is gone comes first. */
function compare(before: Items, after: Items, board: string): Change[] {
  const present = [...after.keys()];
  return [...new Set([...before.keys(), ...present])].map((subject) => {
    const [was, now] = [before.get(subject), after.get(subject)];
    return {
      subject,
      present,
      was: was?.slot ?? null,
      now: now?.slot ?? null,
      href: now?.href ?? EXAMS + board,
    };
  });
}

/* ─────────────────────────────── Classes ─────────────────────────────── */

export const dayHref = (day: string) => `${CALENDAR}?view=day&week=${day}`;

function classChanges(before: SemesterData, after: SemesterData): Change[] {
  const weekly = compare(
    weeklyItems(before),
    weeklyItems(after),
    "classes",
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
    const now = classSlot(after, subject) ?? (was && { ...was, off: true });
    if (!now) return [];
    return [
      {
        subject,
        present: after.calendarChanges.map(classSubject),
        was,
        now,
        usual: usualSlot(after, subject),
        href: dayHref(now.day),
      },
    ];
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

function usualSlot(data: SemesterData, subject: string): Slot | null {
  const [, meeting, week] = subject.split(":");
  const entry = week ? usualClass(data, meeting, week) : null;
  return entry && slotOf(entry, entry.date);
}

function classSlot(data: SemesterData, subject: string): Slot | null {
  const rows = data.calendarChanges.filter(
    (row) => classSubject(row) === subject,
  );
  const change = rows.find(({ action }) => action === "add");
  const usual = usualSlot(data, subject);
  if (!change) return usual && { ...usual, off: rows.length > 0 };
  const day = change.targetDate ?? change.weekStartDate;
  const entry =
    day &&
    buildRoutineBaseEntries(weekStartFor(day), data).find(
      ({ key }) => key === "change:" + change.id,
    );
  if (!entry) return null;
  const slot = slotOf(entry, entry.date);
  return usual ? slot : { ...slot, what: "Extra " + slot.what };
}

function weeklyItems(data: SemesterData): Items {
  return new Map(
    weeklyTemplateEntries(data).map((entry) => {
      const course = data.courses.find(({ id }) => id === entry.courseId);
      const turns = alternatingLab(course) || course?.labSwitchAfterWeek;
      const slot = slotOf(entry, entry.day);
      return [
        "weekly:" + entry.weeklyMeetingId,
        {
          slot: turns
            ? { ...slot, half: null, turns: `${slot.half} ${turns}` }
            : slot,
          href: EXAMS + "classes",
        },
      ];
    }),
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
  const { labGroup } = entry;
  return {
    what: className(entry),
    day,
    ...entryTimes(entry),
    room: entry.room || null,
    teacher: listed(entry.teacherNames),
    half: labGroup === "first" || labGroup === "second" ? labGroup : null,
  };
}

/* ─────────────────────────── Tests and exams ─────────────────────────── */

function finalItems(data: SemesterData): Items {
  const items: Items = new Map();
  const href = EXAMS + "lab-finals";
  for (const { courseId, group, entry } of plannedFinals(data))
    items.set(`lab-final:${courseId}:${group}`, {
      slot: {
        ...slotOf(entry, entry.date),
        what: entry.courseCode + " lab final",
        teacher: undefined,
        half: group,
      },
      href,
    });
  const viva = data.semester.labFinals?.viva;
  for (const half of viva ? labGroups : [])
    items.set("viva:" + half, {
      slot: {
        what: "Lab viva",
        day: viva!.date,
        start: viva![half],
        end: "",
        room: viva!.room,
        half,
      },
      href,
    });
  return items;
}

function testItems(data: SemesterData): Items {
  return new Map(
    visibleTests(data).flatMap((test) => {
      const course = data.courses.find(({ id }) => id === test.courseId);
      const range = classTestTimeRange(test);
      // Until a test has a date and a time there is nothing to tell.
      if (!course || !range || !test.confirmedDate || test.state === "planned")
        return [];
      const slot: Slot = {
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
      };
      return [["test:" + test.id, { slot, href: testHref(test.id) }] as const];
    }),
  );
}

/** Opens the panel of one test, with its topics and the student's marks. */
export const testHref = (id: string) => `${EXAMS}test&open=${id}`;

/** "EEE 2297 class test" */
export const testName = (course: Pick<CourseView, "code" | "type">) =>
  course.code + (course.type === "lab" ? " lab quiz" : " class test");

function examItems(data: SemesterData): Items {
  return new Map(
    calendarFinals(data, false).map((exam) => {
      const { code } = data.courses.find(({ id }) => id === exam.courseId)!;
      const slot: Slot = {
        what: code + " semester exam",
        day: exam.examDate,
        start: exam.startTime,
        end: exam.endTime,
        room: exam.room,
      };
      // A course has one exam, so a new one is the old one on another day.
      return [
        "exam:" + exam.courseId,
        { slot, href: `${EXAMS}final&open=${exam.id}` },
      ];
    }),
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
    present: [...fresh.keys()].map((start) => "vacation:" + start),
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

type Words = [title: string, body: string] | null;

function vacationWords(
  from: Vacation | null,
  was: Vacation | null,
  now: Vacation | null,
): Words {
  const span = ({ start, end }: Vacation) =>
    start === end
      ? "on " + dayName(start)
      : `from ${dayName(start)} to ${dayName(end)}`;
  if (!now)
    return (
      was && [was.name + " is cancelled", `There are classes ${span(was)}.`]
    );
  if (!from) return ["No classes " + span(now), now.name + "."];
  return [now.name + " has new dates", `There are no classes ${span(now)}.`];
}

/**
 * Always with the day, so that nobody thinks the whole course is cancelled, and
 * with what students know from before when that is no longer true.
 */
function slotWords({
  base,
  from,
  was,
  now,
  back,
  usual,
  both,
}: {
  base: Slot | null;
  from: Slot | null;
  was: Slot | null;
  now: Slot | null;
  back: boolean;
  /** One day of a class that is on the weekly timetable. */
  usual: boolean;
  /** It is told to everyone, not to one half. */
  both: boolean;
}): Words {
  const moved = (day: string) =>
    base && base.day !== day ? `, moved from ${dayName(base.day)}` : "";
  if (!now || now.off) {
    const it = now ?? was;
    // Nobody waits for something that was cancelled before.
    if (!it || !was || was.off) return null;
    const day = dayName(it.day);
    return [
      now
        ? `${it.what} on ${day} is cancelled`
        : `${it.what} is no longer on ${day}`,
      [
        `It was ${place(it)}${moved(it.day)}.`,
        // Some have read that it was moved, and that is off too.
        now && usual && "There is no new day for it.",
        !now && isDateString(it.day) && "There is no new date yet.",
        now?.reason,
      ]
        .filter(Boolean)
        .join(" "),
    ];
  }
  const it = `${now.what} on ${dayName(now.day)}`;
  const later = isDateString(now.day) ? "" : " from now on";
  const teacher =
    now.teacher && now.teacher !== from?.teacher ? ", with " + now.teacher : "";
  const turns = !!from && !!now.turns && from.turns !== now.turns;
  const say = (title: string, instead = ""): Words => [
    title + later,
    `It is ${place(now)}${teacher}${instead}.` +
      (both && now.half
        ? ` The ${labLabels[now.half === "first" ? "second" : "first"]} do not have it.`
        : "") +
      (turns ? " The calendar shows the new weeks of each half." : ""),
  ];
  if (back && usual) return say(it + " is as usual again");
  if (!from) return say(`${now.what} is on ${dayName(now.day)}`);
  if (from.off) return say(it + " is not cancelled any more");
  if (from.what !== now.what)
    return say(
      `${it} instead of ${from.what}` +
        (from.day === now.day ? "" : " on " + dayName(from.day)),
    );
  if (from.day !== now.day)
    return say(
      `${now.what} has moved ${back ? "back " : ""}to ${dayName(now.day)}`,
      `, not on ${dayName(from.day)} at ${time(from.start)}`,
    );
  if (from.start !== now.start)
    return say(it + " has a new time", `, not at ${time(from.start)}`);
  if (from.end !== now.end) return say(`${it} ends at ${time(now.end)}`);
  if (from.room !== now.room)
    return say(
      it + (now.room ? " has a new room" : " has no room yet"),
      from.room ? ", not in " + from.room : "",
    );
  if (from.half !== now.half)
    return say(
      `${it} is for ${now.half ? "the " + labLabels[now.half] : "everyone"}`,
    );
  if (turns) return say(it + " has new weeks for the two halves");
  return say(it + " has another teacher", ", not " + from.teacher);
}
