import {
  addDays,
  classTestTimeRange,
  daysBetween,
  formatDayPhrase,
  formatTime12,
  todayInDhaka,
  utcMilliseconds,
} from "./dates";
import { courseHref, courseTopics, type LearnedTopics } from "./machines";
import { questionsHref } from "@/lib/questions/marking";
import { visibleTests, type AgendaItem } from "./overview";
import type { SemesterData } from "./types";

type Action = { label: string; href: string };

/** The one message at the top of Today. */
export type TodayPlan = {
  title: string;
  detail: string;
  progress: { done: number; total: number } | null;
  /** The next topic, when its name is too long for the button. */
  nextTopic: string | null;
  button: Action | null;
  link: Action | null;
  /** When this message goes out of date, in milliseconds. */
  until: number;
};

const LONGEST_BUTTON_TOPIC = 36;
/** "Definition" or "Linearity" could be about anything. */
const LONGEST_BARE_TOPIC = 20;
const focus = { label: "Start a focus session", href: "/dashboard/pomodoro" };

export function planToday({
  data,
  learned,
  agenda,
  next,
  questions,
  learnAt = courseHref,
  asked,
  over,
  now,
}: {
  data: SemesterData | null;
  learned: LearnedTopics;
  agenda: AgendaItem[];
  next: { date: string; items: AgendaItem[] } | null;
  /** How many past questions each course has, by its code. */
  questions?: ReadonlyMap<string, number>;
  /** Where a topic can be learned. */
  learnAt?: (course: Course, topicKey: string) => string;
  /** Past class tests asked about a topic, so it comes before the others. */
  asked?: (course: Course, topicKey: string) => boolean;
  /** The semester that ended, when the next one has not started. */
  over?: string;
  now: number;
}): TodayPlan {
  const today = todayInDhaka(new Date(now));
  const midnight = utcMilliseconds(addDays(today, 1), "00:00");
  const plan = {
    progress: null,
    nextTopic: null,
    link: null,
    until: midnight,
  };
  if (!data && over)
    return {
      ...plan,
      title: `Semester ${over} is over`,
      detail:
        "Your classes and topics will appear here when the next one starts.",
      button: { label: "Add your results", href: "/dashboard/semesters" },
    };
  if (!data)
    return {
      ...plan,
      title: "Your semester has not started yet",
      detail: "Your classes and topics will appear here when it does.",
      button: null,
    };

  const test = nextTest(data, now);
  if (test)
    return {
      ...plan,
      ...planTest(test, learned, today, now, learnAt, asked, questions),
    };

  const upcoming = nextItem(agenda, next, today, now);
  if (!upcoming)
    return {
      ...plan,
      title: "Nothing is scheduled yet",
      detail: data.semester.routinePublishedAt
        ? "New classes and tests will appear here."
        : "Your timetable has not been published yet.",
      button: focus,
    };
  const { item, date, start, end } = upcoming;
  const name =
    item.kind === "Class" || item.kind === "Lab"
      ? item.title
      : item.code + " " + item.kind.toLowerCase();
  const live = start <= now;
  return {
    ...plan,
    title: live
      ? "Now: " + name
      : "Next: " +
        name +
        (date === today ? "" : " " + formatDayPhrase(today, date)) +
        " at " +
        formatTime12(item.time),
    detail: [
      live && item.end && "It ends at " + formatTime12(item.end) + ".",
      item.room && "It is in " + item.room + ".",
      "You have no class test coming up.",
    ]
      .filter(Boolean)
      .join(" "),
    button: focus,
    until: Math.min(midnight, live ? end : start),
  };
}

type Course = SemesterData["courses"][number];
type NextTest = {
  course: Course;
  topicKeys: string[];
  date: string;
  time: string | null;
  room: string | null;
  start: number;
  end: number;
};

/** The earliest confirmed test a student can see that has not ended. */
function nextTest(data: SemesterData, now: number): NextTest | undefined {
  return visibleTests(data)
    .flatMap((test) => {
      const course = data.courses.find((c) => c.id === test.courseId);
      const date = test.confirmedDate;
      if (test.state !== "confirmed" || !date || !course) return [];
      const range = classTestTimeRange(test);
      const start = utcMilliseconds(date, range?.startTime ?? "00:00");
      // Without a time, the test counts until its day is over.
      const end = range
        ? utcMilliseconds(date, range.endTime)
        : utcMilliseconds(addDays(date, 1), "00:00");
      if (end <= now) return [];
      return {
        course,
        topicKeys: test.topicKeys ?? [],
        date,
        time: range?.startTime ?? null,
        room: test.room,
        start,
        end,
      };
    })
    .sort((a, b) => a.start - b.start)[0];
}

function planTest(
  test: NextTest,
  learned: LearnedTopics,
  today: string,
  now: number,
  learnAt: (course: Course, topicKey: string) => string,
  asked?: (course: Course, topicKey: string) => boolean,
  questions?: ReadonlyMap<string, number>,
) {
  const { course, date, time } = test;
  const day = formatDayPhrase(today, date);
  const at = time ? " at " + formatTime12(time) : "";
  const started = !!time && test.start <= now;
  const midnight = utcMilliseconds(addDays(today, 1), "00:00");
  const until = Math.min(midnight, started || !time ? test.end : test.start);
  const title = "Next: " + course.code + " class test " + day;
  const href = courseHref(course);
  const past = questions?.get(course.code) ?? 0;
  const practise = past
    ? {
        label:
          past === 1
            ? "Practise its past question"
            : `Practise ${past} past questions`,
        href: questionsHref({ course: course.code }),
      }
    : null;
  // Reading from the syllabus keeps its order, and ignores topics removed
  // from it since the test was set.
  const keys = new Set(test.topicKeys);
  const topics = courseTopics(course).filter((topic) => keys.has(topic.key));
  if (!topics.length)
    return {
      title,
      detail:
        "Its topics have not been added yet." +
        (started
          ? " It started" + at + "."
          : at &&
            " It starts" + at + (test.room ? " in " + test.room : "") + "."),
      ...(practise
        ? { button: practise, link: { label: "Open the course", href } }
        : { button: { label: "Open the course", href } }),
      until,
    };

  const known = learned.get(course.id);
  const left = topics.filter((topic) => !known?.has(topic.key));
  const total = topics.length;
  const done = total - left.length;
  const progress = { done, total };
  if (!left.length)
    return {
      title: "You are ready for " + course.code,
      detail:
        (total === 1
          ? "Its one topic is ready."
          : `All ${total} topics are ready.`) +
        (started
          ? " The class test started" + at + "."
          : " The class test is " + day + at + "."),
      progress,
      ...(practise
        ? { button: practise, link: { label: "Review the topics", href } }
        : { button: { label: "Review the topics", href } }),
      until,
    };

  const ready = `${done} of ${total} ${done === 1 || total === 1 ? "topic is" : "topics are"} ready.`;
  const days = daysBetween(today, date);
  const rest = left.length === 1 ? "the last one" : "the other " + left.length;
  const nearest = left.find(({ key }) => asked?.(course, key)) ?? left[0];
  // The last topic of a syllabus sentence keeps its full stop.
  const topic = nearest.text.replace(/\.$/, "");
  const short = topic.length <= LONGEST_BUTTON_TOPIC;
  const bare =
    topic.length <= LONGEST_BARE_TOPIC && topic.split(" ").length < 3;
  return {
    title,
    detail:
      ready +
      (started
        ? " The test started" + at + "."
        : days === 0
          ? " Go over " +
            rest +
            (time ? " before " + formatTime12(time) : "") +
            "."
          : ` Do ${Math.ceil(left.length / days)} today and you will finish on time.`),
    progress,
    nextTopic: short ? null : topic,
    button: {
      label:
        "Study " +
        (short ? topic : "the next topic") +
        (bare ? " in " + course.code : ""),
      href: learnAt(course, nearest.key),
    },
    link: { ...focus, href: focus.href + "?course=" + course.id },
    until,
  };
}

/** What is on now, or the first thing after it. */
function nextItem(
  agenda: AgendaItem[],
  next: { date: string; items: AgendaItem[] } | null,
  today: string,
  now: number,
) {
  for (const [date, items] of [
    [today, agenda],
    [next?.date, next?.items],
  ] as const)
    for (const item of items ?? []) {
      // Tests have their own message, which knows when they really end.
      if (!date || item.kind === "Class test") continue;
      const start = utcMilliseconds(date, item.time);
      const end = item.end ? utcMilliseconds(date, item.end) : start;
      if (end > now) return { item, date, start, end };
    }
  return null;
}
