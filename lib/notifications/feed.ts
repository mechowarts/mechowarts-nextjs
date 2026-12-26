import {
  finishedBy,
  occurrenceId,
  semesterClasses,
} from "@/lib/schedule/attendance";
import { formatScoreCents } from "@/lib/schedule/average";
import {
  addDays,
  classTestTimeRange,
  formatShortDate,
  formatTime12,
  periodEndTime,
  periodStartTime,
  todayInDhaka,
  utcMilliseconds,
} from "@/lib/schedule/dates";
import { groupOf, groupsOverlap } from "@/lib/schedule/groups";
import { courseHref } from "@/lib/schedule/machines";
import { noteHref, NOTES } from "@/lib/notes/words";
import { questionHref, REPORT_XP, TAKEN_OUT } from "@/lib/questions/marking";
import { visibleTests } from "@/lib/schedule/overview";
import type { PrivateMark, SemesterData } from "@/lib/schedule/types";
import type { PushNotificationPayload } from "./model";
import { newsNotes, type News } from "./news";
import { className, dayHref, testHref, testName } from "./schedule-news";

const DAY = 86_400_000;
const EXAMS = "/dashboard/schedule/exam-schedule?board=";
const CALENDAR = "/dashboard/schedule/class-routine";

/** How long each kind stays in the list. */
export const KEEP_DAYS = {
  class: 2,
  chat: 7,
  schedule: 14,
  note: 14,
  question: 14,
  test: 21,
  lesson: 7,
  progress: 14,
  work: 30,
};

/** What a student can do without leaving the notification. */
export type NoteAction =
  | { type: "open"; label: string }
  | {
      type: "attendance";
      semesterId: string;
      courseId: string;
      occurrence: string;
      absent: boolean;
    }
  | { type: "marks"; testId: string; result: PrivateMark | null };

export type Note = {
  /** Stays the same for the same event, so it can be read or cleared once. */
  key: string;
  kind: keyof typeof KEEP_DAYS;
  title: string;
  body: string;
  href: string;
  /** When it happened, in milliseconds. */
  at: number;
  read: boolean;
  action: NoteAction;
  chat?: { thread: string; message: number };
};
export type Draft = Omit<Note, "read">;

export type ChatNote = {
  thread: string;
  message: number;
  at: number;
  payload: PushNotificationPayload;
};

/** A payment for a note: to check for its owner, answered for its buyer. */
export type SaleNote = {
  noteId: string;
  title: string;
  state: "waiting" | "paid" | "refused";
  price: number;
  reference: string;
  buyer: string;
  owner: string;
  at: number;
};

/** A report about a question that somebody has answered. */
export type ReportNote = {
  id: string;
  questionId: string;
  course: string;
  state: "fixed" | "kept";
  reply: string | null;
  at: number;
};

/**
 * Works out a student's notifications from the schedule and chat, so they are
 * always as current as the pages they point to. What changed in the schedule is
 * in `news.told`. `states` holds what the student has read (false) or cleared
 * (true).
 */
export function buildFeed({
  data,
  roll,
  chats,
  sales = [],
  reports = [],
  news = {},
  states,
  joined = 0,
  now,
}: {
  data: SemesterData | null;
  roll: string;
  chats: ChatNote[];
  sales?: SaleNote[];
  reports?: ReportNote[];
  news?: News;
  states: ReadonlyMap<string, boolean>;
  /** When their account was first used. */
  joined?: number;
  now: number;
}): Note[] {
  return [
    ...(data?.semester.routinePublishedAt
      ? [...classNotes(data, roll, now), ...testNotes(data, now)]
      : []),
    ...(data ? publishedNotes(data) : []),
    ...chats.map(chatNote),
    ...sales.map(saleNote),
    ...reports.map(reportNote),
    ...newsNotes(news, roll, now),
  ]
    .filter(
      (note) =>
        note.at <= now &&
        note.at > now - KEEP_DAYS[note.kind] * DAY &&
        (note.at >= joined || stillAhead(note)) &&
        !states.get(note.key),
    )
    .sort((a, b) => b.at - a.at || a.key.localeCompare(b.key))
    .map((note) => ({ ...note, read: states.has(note.key) }));
}

/** What a newcomer needs too, although it was in the list before they were. */
const stillAhead = ({ key, kind }: Draft) =>
  kind === "work" || /^(test-soon|championship):/.test(key);

function classNotes(data: SemesterData, roll: string, now: number): Draft[] {
  const group = groupOf(roll);
  const today = todayInDhaka(new Date(now));
  const oldest = addDays(today, -KEEP_DAYS.class);
  const absences = new Set(
    data.attendance
      ?.filter((row) => !row.present)
      .map((row) => row.courseId + row.occurrence),
  );
  return semesterClasses(data)
    .filter(
      (entry) =>
        entry.date >= oldest &&
        entry.date <= today &&
        groupsOverlap(group, entry.labGroup) &&
        finishedBy(entry, new Date(now)),
    )
    .map((entry) => {
      const occurrence = occurrenceId(entry);
      const absent = absences.has(entry.courseId + occurrence);
      const end = periodEndTime(entry.firstPeriod, entry.periodCount);
      return {
        key: "class:" + occurrence,
        kind: "class",
        title: className(entry) + " is over",
        body:
          `${formatShortDate(entry.date)}, ${formatTime12(periodStartTime(entry.firstPeriod))} to ${formatTime12(end)}. ` +
          `You are marked ${absent ? "absent" : "present"}.`,
        href: dayHref(entry.date),
        at: utcMilliseconds(entry.date, end),
        action: {
          type: "attendance",
          semesterId: data.semester.id,
          courseId: entry.courseId,
          occurrence,
          absent,
        },
      };
    });
}

function testNotes(data: SemesterData, now: number): Draft[] {
  const today = todayInDhaka(new Date(now));
  return visibleTests(data).flatMap((test): Draft[] => {
    const course = data.courses.find((c) => c.id === test.courseId);
    const date = test.confirmedDate;
    if (test.state !== "confirmed" || !date || !course) return [];
    const range = classTestTimeRange(test);
    // Without a time, the test counts until its day is over.
    const end = range
      ? utcMilliseconds(date, range.endTime)
      : utcMilliseconds(addDays(date, 1), "00:00");
    const name = testName(course);
    const id = test.id + ":" + date;
    if (end > now) {
      const details = [
        range && "It starts at " + formatTime12(range.startTime),
        test.room && (range ? "in " : "It is in ") + test.room,
      ].filter(Boolean);
      return [
        {
          // Another day, time or room is a reminder of its own.
          key: ["test-soon", id, range?.startTime, test.room].join(":"),
          kind: "test",
          title: `${name} is ${date === today ? "today" : "tomorrow"}`,
          body: details.length
            ? details.join(" ") + "."
            : "The time has not been set yet.",
          href: courseHref(course),
          at: utcMilliseconds(addDays(date, -1), "08:00"),
          action: { type: "open", label: "See topics" },
        },
      ];
    }
    const result =
      data.results.find((row) => row.classTestId === test.id) ?? null;
    return [
      {
        key: "test-done:" + id,
        kind: "test",
        title: name + " is over",
        body: !result
          ? "Add your marks when you get them."
          : result.state === "absent"
            ? "You are marked absent."
            : `You got ${formatScoreCents(result.scoreCents ?? 0)} out of 20.`,
        href: testHref(test.id),
        at: end,
        action: { type: "marks", testId: test.id, result },
      },
    ];
  });
}

function publishedNotes({ semester }: SemesterData): Draft[] {
  return (
    [
      ["routine", semester.routinePublishedAt, "Timetable", CALENDAR],
      ["tests", semester.testsPublishedAt, "Class test dates", EXAMS + "test"],
      [
        "finals",
        semester.finalsPublishedAt,
        "Semester exam dates",
        EXAMS + "final",
      ],
    ] as const
  ).flatMap(([section, time, name, href]) =>
    time
      ? [
          {
            key: `published:${section}:${semester.id}:${Date.parse(time)}`,
            kind: "schedule" as const,
            title:
              name + (section === "routine" ? " is" : " are") + " published",
            body: `Semester ${semester.level}, ${semester.seriesCode} Series.`,
            href,
            at: Date.parse(time),
            action: { type: "open" as const, label: "View" },
          },
        ]
      : [],
  );
}

function chatNote({ thread, message, at, payload }: ChatNote): Draft {
  return {
    key: `chat:${thread}:${message}`,
    kind: "chat",
    title: payload.title,
    body: payload.body,
    href: payload.url,
    at,
    action: { type: "open", label: "Reply" },
    chat: { thread, message },
  };
}

function saleNote(sale: SaleNote): Draft {
  const { noteId, title, state, price, reference, buyer, owner, at } = sale;
  const open = noteHref(noteId);
  const [name, body, href, label] =
    state === "waiting"
      ? [
          `${buyer} paid for your notes`,
          `Look for ${price} taka with transaction ID ${reference} in your bKash. ${title}.`,
          NOTES + "?view=yours",
          "Check payment",
        ]
      : state === "paid"
        ? [title + " is open", owner + " confirmed your payment.", open, "Read"]
        : [
            "Your payment was not found",
            `${owner} did not find transaction ID ${reference}. ${title}.`,
            open,
            "Correct it",
          ];
  return {
    // A corrected transaction ID, or another answer, is news again.
    key: `note:${noteId}:${buyer}:${reference}:${state}`.slice(0, 200),
    kind: "note",
    title: name,
    body,
    href,
    at,
    action: { type: "open", label },
  };
}

function reportNote({
  id,
  questionId,
  course,
  state,
  reply,
  at,
}: ReportNote): Draft {
  const fixed = state === "fixed";
  return {
    key: `question:${id}:${state}`,
    kind: "question",
    title: fixed
      ? "Your report was right"
      : reply === TAKEN_OUT
        ? "The question you reported is gone"
        : "The question you reported is right",
    body: fixed
      ? `A question on ${course} is fixed. A fixed report earns ${REPORT_XP} XP, up to five a day.`
      : `${course}. ${reply ?? "Someone checked it."}`,
    href: questionHref(questionId),
    at,
    action: { type: "open", label: "See it" },
  };
}
