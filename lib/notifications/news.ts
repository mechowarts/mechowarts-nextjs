import { badges, type BadgeId } from "@/lib/badges/list";
import { CHAMPIONSHIP, fridayHref, MINUTES } from "@/lib/championship/rules";
import { ordinal, tierName } from "@/lib/leagues/rules";
import { addDays, todayInDhaka, utcMilliseconds } from "@/lib/schedule/dates";
import { groupOf, groupsOverlap } from "@/lib/schedule/groups";
import { courseHref } from "@/lib/schedule/machines";
import { counted, listed } from "@/lib/schedule/names";
import type { CourseView, LabGroup, StudentRole } from "@/lib/schedule/types";
import type { Draft } from "./feed";

/** What the schedule and the chat don't show. Everything missing is no news. */
export type News = {
  /** What was written down when it happened, the newest of each subject. */
  told?: {
    id: string;
    subject: string;
    title: string;
    body: string;
    href: string;
    labGroup: LabGroup | null;
    lastDay: string | null;
    at: number;
  }[];
  /** What this person may do for a series. */
  roles?: { role: StudentRole; series: string; at: number }[];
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

export function newsNotes(news: News, roll: string, now: number): Draft[] {
  return [
    ...toldNotes(news, roll, now),
    ...championshipNotes(news),
    ...leagueNotes(news),
    ...badgeNotes(news),
    ...lessonNotes(news),
    ...workNotes(news, now),
  ];
}

/** How the key of a new or lost role starts. The tabs change with it. */
export const ROLE_NEWS = "role:";

const open = (label: string) => ({ type: "open" as const, label });

/** What the button says for each kind of subject in `bell_news`. */
const toldLabels: Record<string, string> = {
  class: "See day",
  extra: "See day",
  weekly: "See timetable",
  vacation: "See week",
  test: "See test",
  exam: "See exam",
  "lab-final": "See lab finals",
  viva: "See lab finals",
  note: "See notes",
  role: "See profile",
};
/** What is gone has no panel to open, only the board it was on. */
const boardLabels: Record<string, string> = {
  test: "See class tests",
  exam: "See exams",
};
/** What is not about the schedule. */
const toldKinds: Record<string, Draft["kind"]> = { note: "note", role: "work" };

function toldNotes({ told = [] }: News, roll: string, now: number): Draft[] {
  const today = todayInDhaka(new Date(now));
  return told
    .filter(
      ({ labGroup, lastDay }) =>
        groupsOverlap(groupOf(roll), labGroup) &&
        (!lastDay || lastDay >= today),
    )
    .map(({ id, subject, title, body, href, at }) => {
      const [about] = subject.split(":");
      return {
        // Every change has a row of its own, so it is unread again.
        key: (about === "role" ? ROLE_NEWS : "news:") + id,
        kind: toldKinds[about] ?? "schedule",
        title,
        body,
        href,
        at,
        action: open(
          (!href.includes("&open=") && boardLabels[about]) ||
            (toldLabels[about] ?? "See it"),
        ),
      };
    });
}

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

function workNotes(
  { roles = [], reports = [], waiting = [] }: News,
  now: number,
): Draft[] {
  const [newest] = waiting;
  return [
    ...roles.map(({ role, series, at }) => ({
      key: `${ROLE_NEWS}${role}:${series}:${at}`,
      kind: "work" as const,
      ...(role === "cr"
        ? {
            title: `You are now class representative of ${series} Series`,
            body: "You can change the timetable, class tests and exams, and approve new students.",
            href: "/dashboard/admin/semesters",
            action: open("Open Semesters"),
          }
        : {
            title: `You are now content manager of ${series} Series`,
            body: "You can add slides and books, and look after the questions.",
            href: "/dashboard/admin/questions",
            action: open("Open Questions"),
          }),
      at,
    })),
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
