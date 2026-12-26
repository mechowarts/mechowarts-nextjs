import "server-only";
import {
  and,
  inArray,
  desc,
  eq,
  gte,
  isNotNull,
  lt,
  or,
  sql,
} from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  chatGroups,
  chatMembers,
  chatMessages as messages,
  studentPresence,
} from "@/db/schema";
import { getStudentSession } from "@/lib/student-session";
import { studentRoll } from "@/lib/student-directory";
import { guestMode } from "@/lib/guest-rules";
import { GROUP, type ChatMessage } from "./model";

export async function viewer() {
  if (guestMode()) throw new Error("Chat is closed to guests.");
  const session = await getStudentSession();
  if (!session?.allowed || session.pendingApproval || !session.profile)
    throw new Error("Chat is unavailable.");
  return studentRoll(session.profile);
}

const fields = {
  groupId: messages.groupId,
  id: messages.id,
  sender: messages.sender,
  recipient: messages.recipient,
  createdAt: messages.createdAt,
  body: messages.body,
};
export function serialize(
  row: Pick<typeof messages.$inferSelect, keyof typeof fields>,
): ChatMessage {
  const { id, groupId, sender, recipient, body, createdAt } = row;
  return {
    id,
    groupId,
    sender,
    recipient,
    body,
    createdAt: createdAt.toISOString(),
  };
}
function memberships(roll: string) {
  return getScheduleDb()
    .select({ id: chatMembers.groupId })
    .from(chatMembers)
    .where(eq(chatMembers.roll, roll));
}
export function myGroups(roll: string) {
  return getScheduleDb()
    .select({
      roll: chatGroups.id,
      name: chatGroups.name,
      members: sql<
        string[]
      >`array(select member.roll from ${chatMembers} member where member.group_id = ${chatGroups}.id order by 1)`,
    })
    .from(chatGroups)
    .where(inArray(chatGroups.id, memberships(roll)))
    .orderBy(chatGroups.name);
}
// Portal tabs report in every minute, so two minutes allows one missed report.
export async function onlineRolls() {
  const rows = await getScheduleDb()
    .select({ roll: studentPresence.roll })
    .from(studentPresence)
    .where(sql`${studentPresence.seenAt} > now() - interval '2 minutes'`);
  return rows.map((row) => row.roll);
}
export function conversation(me: string, thread: string) {
  if (thread === GROUP) return eq(messages.seriesCode, me.slice(0, 2));
  if (thread.includes("-"))
    return and(
      eq(messages.groupId, thread),
      inArray(messages.groupId, memberships(me)),
    );
  if (!/^\d{2}08\d{3}$/.test(thread) || thread === me)
    throw new Error("Invalid conversation.");
  return or(
    and(eq(messages.sender, me), eq(messages.recipient, thread)),
    and(eq(messages.sender, thread), eq(messages.recipient, me)),
  );
}
export async function history(me: string, thread: string, before?: number) {
  const rows = await getScheduleDb()
    .select(fields)
    .from(messages)
    .where(
      and(
        conversation(me, thread),
        before ? lt(messages.id, before) : undefined,
      ),
    )
    .orderBy(desc(messages.id))
    .limit(51);
  return {
    messages: rows.slice(0, 50).reverse().map(serialize),
    more: rows.length > 50,
  };
}

/** The latest message of each conversation, or only of those active `since`. */
export async function inbox(me: string, since?: Date) {
  const db = getScheduleDb();
  const visible = db
    .select({
      ...fields,
      body: sql<string>`left(${messages.body},120)`.as("preview"),
      thread:
        sql<string>`case when ${messages.groupId} is not null then ${messages.groupId}::text when ${messages.recipient} is null then 'series' when ${messages.sender}=${me} then ${messages.recipient} else ${messages.sender} end`.as(
          "thread",
        ),
    })
    .from(messages)
    .where(
      and(
        since && gte(messages.createdAt, since),
        or(
          inArray(messages.groupId, memberships(me)),
          eq(messages.seriesCode, me.slice(0, 2)),
          eq(messages.recipient, me),
          and(isNotNull(messages.recipient), eq(messages.sender, me)),
        ),
      ),
    )
    .as("visible");
  const rows = await db
    .selectDistinctOn([visible.thread], {
      groupId: visible.groupId,
      id: visible.id,
      sender: visible.sender,
      recipient: visible.recipient,
      createdAt: visible.createdAt,
      body: visible.body,
    })
    .from(visible)
    .orderBy(visible.thread, desc(visible.id));
  return rows.map(serialize);
}
