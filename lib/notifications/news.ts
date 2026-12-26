import { badges, type BadgeId } from "@/lib/badges/list";
import { CHAMPIONSHIP, fridayHref, MINUTES } from "@/lib/championship/rules";
import { ordinal, tierName } from "@/lib/leagues/rules";
import {
  addDays,
  formatDateLabel,
  formatTime12,
  periodStartTime,
  todayInDhaka,
  utcMilliseconds,
  weekStartFor,
} from "@/lib/schedule/dates";
import { groupOf, groupsOverlap } from "@/lib/schedule/groups";
import { courseHref } from "@/lib/schedule/machines";
import { counted, listed } from "@/lib/schedule/names";
import {
  buildRoutineBaseEntries,
  cancelledEntries,
  teachingWeekStarts,
} from "@/lib/schedule/routine";
import type { CourseView, SemesterData } from "@/lib/schedule/types";
import type { Draft } from "./feed";

/** What happened outside the schedule. Everything missing is no news. */
export type News = {
  championship?: {
    open: { day: string; opensAt: number; closesAt: number } | null;
    results: {
      day: string;
      count: number;
      marks: number;
      place: number | null;
      xp: number;
      at: number;
    }[];
  };
  /** A finished week that moved this student to another league. */
  league?: { week: string; tier: number; nextTier: number; place: number };
  badges?: { badge: BadgeId; at: Date }[];
  /** Finished lessons that came back, and the day they did. */
  lessons?: {
    course: Pick<CourseView, "code" | "title" | "type"> & { level: string };
    lesson: string;
    title: string;
    due: string;
  }[];
  /** Open reports of the courses this person looks after. */
  reports?: { code: string; course: string; count: number; at: number }[];
  /** Students who wait until this person approves them, newest first. */
  waiting?: { roll: string; name: string; at: number }[];
};

export function newsNotes(news: News, now: number): Draft[] {
  return [
    ...championshipNotes(news),
    ...leagueNotes(news),
    ...badgeNotes(news),
    ...lessonNotes(news),
    ...workNotes(news, now),
  ];
}

const open = (label: string) => ({ type: "open" as const, label });
/** "Mon 28 Dec" */
const dayName = (date: string) =>
  formatDateLabel(date)
    .replace(",", "")
    .replace(/ \d{4}$/, "");

function championshipNotes({ championship }: News): Draft[] {
  if (!championship) return [];
  const { open: current, results } = championship;
  return [
    ...(current
      ? [
          {
            key: "championship:" + current.day,
            kind: "progress" as const,
            title: "The championship is open",
            body: `Start before 10 PM. You have ${MINUTES} minutes once you start.`,
            href: CHAMPIONSHIP,
            at: current.opensAt,
            action: open("Take part"),
          },
        ]
      : []),
    ...results.map(({ day, count, marks, place, xp, at }) => ({
      key: "championship-results:" + day,
      kind: "progress" as const,
      title: "Championship results are ready",
      body:
        `You got ${marks} of ${count}` +
        (place ? ` and came ${ordinal(place)}` : "") +
        `. You earned ${xp.toLocaleString("en")} XP.`,
      href: fridayHref(day),
      at,
      action: open("See answers"),
    })),
  ];
}

function leagueNotes({ league }: News): Draft[] {
  if (!league || league.tier === league.nextTier) return [];
  const { week, tier, nextTier, place } = league;
  const up = nextTier > tier;
  return [
    {
      key: "league:" + week,
      kind: "progress",
      title: up
        ? `You moved up to the ${tierName(nextTier)} league`
        : `You are back in the ${tierName(nextTier)} league`,
      body: `You came ${ordinal(place)} last week. A new week has started.`,
      href: "/dashboard/leagues",
      at: utcMilliseconds(addDays(week, 7), "00:00"),
      action: open("See league"),
    },
  ];
}

/** Badges that were given together are one piece of news. */
function badgeNotes({ badges: earned = [] }: News): Draft[] {
  const together = Map.groupBy(earned, ({ at }) => at.getTime());
  return [...together].map(([at, those]) => {
    const names = badges
      .filter(({ id }) => those.some(({ badge }) => badge === id))
      .map(({ name }) => name);
    return {
      key: "badge:" + at,
      kind: "progress",
      title:
        names.length === 1
          ? `You earned the badge ${names[0]}`
          : `You earned ${names.length} badges`,
      body:
        names.length === 1
          ? "It is on your profile, with the ones still to earn."
          : listed(names) + ".",
      href: "/dashboard/profile#badges-title",
      at,
      action: open("See badges"),
    };
  });
}

/** One for each course and day, so ten lessons are not ten notifications. */
function lessonNotes({ lessons = [] }: News): Draft[] {
  const groups = Map.groupBy(
    lessons,
    ({ course, due }) => course.code + ":" + due,
  );
  return [...groups].map(([key, those]) => {
    const [{ course, lesson, due }] = those;
    const page = `${courseHref(course)}&level=${course.level}`;
    const one = those.length === 1;
    return {
      key: "lesson:" + key,
      kind: "lesson",
      title: one
        ? "Go over a lesson again"
        : `Go over ${those.length} lessons again`,
      body: `${listed(those.map(({ title }) => title))}. ${course.title}.`,
      href: one ? `${page}&lesson=${lesson}&again=1` : page,
      at: utcMilliseconds(due, "08:00"),
      action: open(one ? "Start" : "Open course"),
    };
  });
}

function workNotes({ reports = [], waiting = [] }: News, now: number): Draft[] {
  const [newest] = waiting;
  return [
    ...reports.map(({ code, course, count, at }) => ({
      // One more report is news again.
      key: `reports:${code}:${at}`,
      kind: "work" as const,
      title: counted(count, "report") + " to check",
      body: `${course}. Someone says a question is wrong.`,
      href: "/dashboard/admin/questions?course=" + encodeURIComponent(code),
      at,
      action: open("Check"),
    })),
    ...(newest
      ? [
          {
            key: `waiting:${newest.roll}:${newest.at}`,
            kind: "work" as const,
            title:
              counted(waiting.length, "student") +
              (waiting.length === 1 ? " waits" : " wait") +
              " for approval",
            body:
              listed(
                waiting.length > 3
                  ? [
                      ...waiting.slice(0, 2).map(({ name }) => name),
                      waiting.length - 2 + " more",
                    ]
                  : waiting.map(({ name, roll }) => `${name} (${roll})`),
              ) + ".",
            href: "/dashboard/admin/roll-access",
            at: Math.min(newest.at, now),
            action: open("Review"),
          },
        ]
      : []),
  ];
}

/** Classes still to come that were moved, called off or added. */
export function changeNotes(
  data: SemesterData,
  roll: string,
  now: number,
): Draft[] {
  const today = todayInDhaka(new Date(now));
  const teaching = teachingWeekStarts(data);
  const published = Date.parse(data.semester.routinePublishedAt ?? "");
  return data.calendarChanges.flatMap((change): Draft[] => {
    const at = Date.parse(change.createdAt ?? "");
    const day = change.weekStartDate ?? change.targetDate;
    // What was there from the start came with the timetable.
    if (!day || !(at > published)) return [];
    const week = weekStartFor(day);
    const off = change.action === "remove";
    const entry = off
      ? cancelledEntries(week, data, [], teaching).find(
          ({ cancelled }) => cancelled === change.id,
        )
      : buildRoutineBaseEntries(week, data, teaching).find(
          ({ key }) => key === "change:" + change.id,
        );
    if (!entry || entry.date < today) return [];
    if (!groupsOverlap(groupOf(roll), entry.labGroup)) return [];
    const { courseTitle: course, room, teacherName } = entry;
    const time = (date: string, period: number) =>
      `${dayName(date)} at ${formatTime12(periodStartTime(period))}`;
    const place = `${time(entry.date, entry.firstPeriod)} in ${room}`;
    const before = data.weeklyMeetings.find(
      ({ id }) => id === change.replacesMeetingId,
    );
    const [title, body] = off
      ? [
          `${course} is cancelled`,
          `There is no class on ${time(entry.date, entry.firstPeriod)}.`,
        ]
      : before && change.originalDate
        ? change.originalDate === entry.date &&
          before.firstPeriod === entry.firstPeriod
          ? [`${course} has changed`, `${place}, with ${teacherName}.`]
          : [
              `${course} has moved`,
              `It is on ${place}, not on ${time(change.originalDate, before.firstPeriod)}.`,
            ]
        : [`${course} has an extra class`, `It is on ${place}.`];
    return [
      {
        key: "change:" + change.id,
        kind: "schedule",
        title,
        body,
        href: "/dashboard/schedule/class-routine?week=" + week,
        at,
        action: open("See week"),
      },
    ];
  });
}
