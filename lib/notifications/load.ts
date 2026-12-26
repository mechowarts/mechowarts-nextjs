import "server-only";

import {
  and,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNull,
  min,
  ne,
  notExists,
  or,
  sql,
} from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  bellNews,
  curriculum,
  leagueWeeks,
  notificationStates,
  rollAccounts,
  semesters,
  studentDataLinks,
  studentRoles,
} from "@/db/schema";
import { awardBadges, badgeNews } from "@/lib/badges/data";
import { championshipNews } from "@/lib/championship/data";
import { settleDue } from "@/lib/championship/settle";
import { GROUP, threadFor } from "@/lib/chat/model";
import { inbox, myGroups } from "@/lib/chat/queries";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { getSemesterOptions, loadSemesterData } from "@/lib/schedule/queries";
import { guestMode } from "@/lib/guest-rules";
import { studentDirectory } from "@/lib/student-directory";
import { purchaseNews } from "@/lib/notes/data";
import { dueLessons } from "@/lib/lessons/reviews";
import { countReports } from "@/lib/questions/manage";
import { reportNews } from "@/lib/questions/practice";
import { addDays, todayInDhaka } from "@/lib/schedule/dates";
import { groupOf } from "@/lib/schedule/groups";
import { buildFeed, KEEP_DAYS, type ChatNote, type SaleNote } from "./feed";
import { chatNotification } from "./model";
import type { News } from "./news";

/** Everything the notification menu shows for the signed in student. */
export async function loadNotifications(access: ScheduleAccess) {
  const roll = access.studentId.slice("student:".length);
  const [data, chats, sales, reports, news, states, joined] = await Promise.all(
    [
      loadActiveSemester(access),
      loadChats(roll),
      loadSales(roll),
      reportNews(roll, daysAgo(KEEP_DAYS.question)),
      loadNews(access, roll).catch((error): News => {
        // Classes, tests and messages are still worth showing.
        console.error(
          "Loading news failed:",
          error instanceof Error ? error.message : "unknown error",
        );
        return {};
      }),
      getScheduleDb()
        .select({
          key: notificationStates.key,
          cleared: notificationStates.cleared,
        })
        .from(notificationStates)
        .where(eq(notificationStates.roll, roll)),
      loadJoined(roll),
    ],
  );
  const now = Date.now();
  return {
    now,
    notes: buildFeed({
      data,
      roll,
      chats,
      sales,
      reports,
      news,
      states: new Map(states.map((row) => [row.key, row.cleared])),
      joined,
      now,
    }),
  };
}

/** When this student first came in. A guest is shown what a student sees. */
async function loadJoined(roll: string) {
  if (guestMode()) return 0;
  const [{ at }] = await getScheduleDb()
    .select({ at: min(studentDataLinks.linkedAt) })
    .from(studentDataLinks)
    .where(eq(studentDataLinks.roll, roll));
  return at?.getTime() ?? 0;
}

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

/** How long until a student is looked at for new badges again. */
const BADGES_EVERY_MS = 10 * 60_000;
const awarded = new Map<string, number>();

async function loadNews(access: ScheduleAccess, roll: string): Promise<News> {
  // Results, XP and badges exist once a championship is marked, and somebody
  // has to be the first to come by.
  await settleDue(access.ownSeries);
  if ((awarded.get(roll) ?? 0) < Date.now() - BADGES_EVERY_MS) {
    awarded.set(roll, Date.now());
    await awardBadges(roll);
  }
  const since = daysAgo(KEEP_DAYS.progress);
  const [told, roles, championship, league, badges, lessons, reports, waiting] =
    await Promise.all([
      loadTold(access.ownSeries, roll),
      loadRoles(roll),
      championshipNews(access, since),
      loadLeagueMove(roll, since),
      badgeNews(roll, since),
      loadLessons(roll),
      countReports(access, daysAgo(KEEP_DAYS.work)),
      loadWaiting(access),
    ]);
  return {
    told,
    roles,
    championship,
    league,
    badges,
    lessons,
    reports,
    waiting,
  };
}

/** The newest news of each subject, for the current semester or this student. */
async function loadTold(series: string, roll: string): Promise<News["told"]> {
  const db = getScheduleDb();
  const current = db
    .select({ id: semesters.id })
    .from(semesters)
    .where(
      and(eq(semesters.seriesCode, series), eq(semesters.state, "active")),
    );
  const rows = await db
    .selectDistinctOn([bellNews.subject], {
      id: bellNews.id,
      subject: bellNews.subject,
      title: bellNews.title,
      body: bellNews.body,
      href: bellNews.href,
      labGroup: bellNews.labGroup,
      lastDay: bellNews.lastDay,
      at: bellNews.createdAt,
    })
    .from(bellNews)
    .where(
      and(
        or(inArray(bellNews.semesterId, current), eq(bellNews.roll, roll)),
        // The newest may only be for the other half.
        or(isNull(bellNews.labGroup), eq(bellNews.labGroup, groupOf(roll))),
        gt(bellNews.createdAt, daysAgo(KEEP_DAYS.schedule)),
      ),
    )
    .orderBy(bellNews.subject, desc(bellNews.createdAt));
  return rows.map(({ at, ...row }) => ({ ...row, at: at.getTime() }));
}

async function loadRoles(roll: string): Promise<News["roles"]> {
  const rows = await getScheduleDb()
    .select({
      role: studentRoles.role,
      series: studentRoles.seriesCode,
      at: studentRoles.createdAt,
    })
    .from(studentRoles)
    .where(
      and(
        eq(studentRoles.roll, roll),
        gt(studentRoles.createdAt, daysAgo(KEEP_DAYS.work)),
      ),
    );
  return rows.map(({ at, ...row }) => ({ ...row, at: at.getTime() }));
}

/** The last finished week, when it moved this student to another league. */
async function loadLeagueMove(roll: string, since: Date) {
  const [last] = await getScheduleDb()
    .select({
      week: leagueWeeks.week,
      tier: leagueWeeks.tier,
      nextTier: leagueWeeks.nextTier,
      place: leagueWeeks.place,
    })
    .from(leagueWeeks)
    .where(
      and(
        eq(leagueWeeks.roll, roll),
        ne(leagueWeeks.tier, leagueWeeks.nextTier),
        // The news comes when the week is over.
        gte(leagueWeeks.week, addDays(todayInDhaka(since), -7)),
      ),
    )
    .orderBy(desc(leagueWeeks.week))
    .limit(1);
  return last;
}

async function loadLessons(roll: string): Promise<News["lessons"]> {
  const due = await dueLessons(roll);
  if (!due.length) return [];
  const courses = await getScheduleDb()
    .select({
      code: curriculum.code,
      title: curriculum.title,
      type: curriculum.type,
      level: curriculum.level,
    })
    .from(curriculum)
    .where(
      inArray(curriculum.code, [...new Set(due.map((d) => d.lesson.course))]),
    );
  return due.flatMap(({ lesson, due }) => {
    const course = courses.find(({ code }) => code === lesson.course);
    return course
      ? [{ course, lesson: lesson.id, title: lesson.title, due }]
      : [];
  });
}

/** Students who asked for an account and wait for this person to say yes. */
async function loadWaiting(access: ScheduleAccess): Promise<News["waiting"]> {
  if (!access.editableSeries.length) return [];
  const rows = await getScheduleDb()
    .select({
      roll: rollAccounts.roll,
      name: rollAccounts.fullName,
      at: rollAccounts.createdAt,
    })
    .from(rollAccounts)
    .where(
      and(
        isNull(rollAccounts.approvedBy),
        inArray(rollAccounts.seriesCode, access.editableSeries),
        gt(rollAccounts.createdAt, daysAgo(KEEP_DAYS.work)),
        // Somebody whose login was taken away does not wait, as `isWaiting` says.
        notExists(
          getScheduleDb()
            .select({ roll: studentDataLinks.roll })
            .from(studentDataLinks)
            .where(
              eq(
                studentDataLinks.accountId,
                sql`'roll:' || ${rollAccounts.id}`,
              ),
            ),
        ),
      ),
    )
    .orderBy(desc(rollAccounts.createdAt));
  return rows.map(({ at, ...row }) => ({ ...row, at: at.getTime() }));
}

async function loadActiveSemester(access: ScheduleAccess) {
  if (!access.ownSeriesConfigured) return null;
  const options = await getSemesterOptions(access.ownSeries, false);
  const active = options.find((semester) => semester.state === "active");
  return active ? loadSemesterData(active, access.studentId, true) : null;
}

async function loadChats(me: string): Promise<ChatNote[]> {
  const since = daysAgo(KEEP_DAYS.chat);
  // A conversation the student answered last has nothing new in it.
  const latest = (await inbox(me, since)).filter((m) => m.sender !== me);
  if (!latest.length) return [];
  const [names, groups] = await Promise.all([
    namesFor(latest.map((message) => message.sender)),
    latest.some((message) => message.groupId) ? myGroups(me) : [],
  ]);
  return latest.map((message) => {
    const thread = threadFor(message, me);
    return {
      thread,
      message: message.id,
      at: Date.parse(message.createdAt),
      payload: chatNotification({
        senderName: names.get(message.sender) ?? message.sender,
        body: message.body,
        recipientThread: thread,
        groupName:
          thread === GROUP
            ? me.slice(0, 2) + " Series"
            : groups.find((group) => group.roll === thread)?.name,
      }),
    };
  });
}

async function loadSales(me: string): Promise<SaleNote[]> {
  const rows = await purchaseNews(me, daysAgo(KEEP_DAYS.note));
  if (!rows.length) return [];
  const names = await namesFor(rows.flatMap((row) => [row.buyer, row.owner]));
  return rows.map((row) => ({
    ...row,
    buyer: names.get(row.buyer) ?? row.buyer,
    owner: names.get(row.owner) ?? row.owner,
    at: Date.parse(row.at),
  }));
}

// The menu asks every minute and names rarely change, so remember them instead
// of asking the sign in service each time.
const NAME_TTL_MS = 60 * 60_000;
const names = new Map<string, { name: string; until: number }>();

async function namesFor(rolls: string[]) {
  const wanted = [...new Set(rolls)];
  const now = Date.now();
  const remember = (roll: string, name: string) =>
    names.set(roll, { name, until: now + NAME_TTL_MS });
  const unknown = () =>
    wanted.filter((roll) => (names.get(roll)?.until ?? 0) <= now);
  let missing = unknown();
  if (missing.length) {
    const rows = await getScheduleDb()
      .select({ roll: rollAccounts.roll, name: rollAccounts.fullName })
      .from(rollAccounts)
      .where(inArray(rollAccounts.roll, missing));
    for (const row of rows) remember(row.roll, row.name.trim() || row.roll);
    missing = unknown();
  }
  if (missing.length) {
    const { people, incomplete } = await studentDirectory();
    for (const roll of missing) {
      const name = people.find((person) => person.roll === roll)?.name;
      // Ask again next time when the directory only answered in part.
      if (name || !incomplete) remember(roll, name ?? roll);
    }
  }
  return new Map(
    wanted.flatMap((roll) => {
      const known = names.get(roll);
      return known ? [[roll, known.name] as const] : [];
    }),
  );
}
