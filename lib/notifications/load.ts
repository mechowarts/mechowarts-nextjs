import "server-only";

import { eq, inArray } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { notificationStates, rollAccounts } from "@/db/schema";
import { GROUP, threadFor } from "@/lib/chat/model";
import { inbox, myGroups } from "@/lib/chat/queries";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { getSemesterOptions, loadSemesterData } from "@/lib/schedule/queries";
import { studentDirectory } from "@/lib/student-directory";
import { purchaseNews } from "@/lib/notes/data";
import { reportNews } from "@/lib/questions/practice";
import { buildFeed, KEEP_DAYS, type ChatNote, type SaleNote } from "./feed";
import { chatNotification } from "./model";

/** Everything the notification menu shows for the signed in student. */
export async function loadNotifications(access: ScheduleAccess) {
  const roll = access.studentId.slice("student:".length);
  const [data, chats, sales, reports, states] = await Promise.all([
    loadActiveSemester(access),
    loadChats(roll),
    loadSales(roll),
    reportNews(roll, new Date(Date.now() - KEEP_DAYS.question * 86_400_000)),
    getScheduleDb()
      .select({
        key: notificationStates.key,
        cleared: notificationStates.cleared,
      })
      .from(notificationStates)
      .where(eq(notificationStates.roll, roll)),
  ]);
  const now = Date.now();
  return {
    now,
    notes: buildFeed({
      data,
      roll,
      chats,
      sales,
      reports,
      states: new Map(states.map((row) => [row.key, row.cleared])),
      now,
    }),
  };
}

async function loadActiveSemester(access: ScheduleAccess) {
  if (!access.ownSeriesConfigured) return null;
  const options = await getSemesterOptions(access.ownSeries, false);
  const active = options.find((semester) => semester.state === "active");
  return active ? loadSemesterData(active, access.studentId, true) : null;
}

async function loadChats(me: string): Promise<ChatNote[]> {
  const since = new Date(Date.now() - KEEP_DAYS.chat * 86_400_000);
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
  const rows = await purchaseNews(
    me,
    new Date(Date.now() - KEEP_DAYS.note * 86_400_000),
  );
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
