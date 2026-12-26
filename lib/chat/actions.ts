"use server";

import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { chatGroups, chatMembers, chatMessages } from "@/db/schema";
import {
  studentDirectory,
  approvedRoll,
  verifiedClerkStudent,
} from "@/lib/student-directory";
import { notifyNewChatMessage } from "@/lib/notifications/events";
import { SIGNED_OUT } from "@/lib/signed-out";
import { getStudentSession } from "@/lib/student-session";
import {
  myGroups,
  history,
  inbox,
  onlineRolls,
  serialize,
  viewer,
} from "./queries";
import { GROUP, MESSAGE_LIMIT } from "./model";

const threadSchema = z.union([
  z.literal(GROUP),
  z.uuid(),
  z.string().regex(/^\d{2}08\d{3}$/),
]);
const sendSchema = z.object({
  expectedRoll: z.string(),
  thread: threadSchema,
  clientId: z.uuid(),
  body: z
    .string()
    .trim()
    .min(1)
    .max(MESSAGE_LIMIT)
    .refine((text) => !text.includes("\0")),
});

export async function refreshChat(thread: string) {
  const me = await viewer();
  const [page, previews, groups, online] = await Promise.all([
    history(me, threadSchema.parse(thread)),
    inbox(me),
    myGroups(me),
    onlineRolls(),
  ]);
  return { ...page, previews, me, groups, online };
}
export async function olderMessages(thread: string, before: number) {
  const me = await viewer();
  return {
    me,
    ...(await history(
      me,
      threadSchema.parse(thread),
      z.number().int().positive().parse(before),
    )),
  };
}
export async function sendMessage(input: z.input<typeof sendSchema>) {
  if (!(await getStudentSession())) return { error: SIGNED_OUT } as const;
  const me = await viewer();
  const parsed = sendSchema.safeParse(input);
  if (
    !parsed.success ||
    parsed.data.expectedRoll !== me ||
    parsed.data.thread === me
  )
    return { error: "Check the recipient and message." } as const;
  const { thread, body, clientId } = parsed.data;
  const groupId = thread.includes("-") ? thread : null;
  const group = thread === GROUP || !!groupId;
  let groupName: string | null = null;
  if (groupId) {
    const room = (await myGroups(me)).find((g) => g.roll === groupId);
    if (!room) return { error: "This group is unavailable." } as const;
    groupName = room.name;
  } else if (thread === GROUP) {
    groupName = me.slice(0, 2) + " Series";
  }
  if (
    !group &&
    !(await approvedRoll(thread)) &&
    !(await verifiedClerkStudent(thread))
  )
    return { error: "That student is no longer available." } as const;
  const db = getScheduleDb();
  const [row] = await db
    .insert(chatMessages)
    .values({
      sender: me,
      recipient: group ? null : thread,
      groupId,
      seriesCode: thread === GROUP ? me.slice(0, 2) : null,
      body,
      clientId,
    })
    .onConflictDoNothing({
      target: [chatMessages.sender, chatMessages.clientId],
    })
    .returning();
  const saved =
    row ??
    (
      await db
        .select()
        .from(chatMessages)
        .where(
          and(eq(chatMessages.sender, me), eq(chatMessages.clientId, clientId)),
        )
    )[0];
  if (
    !saved ||
    saved.groupId !== groupId ||
    saved.recipient !== (group ? null : thread) ||
    saved.body !== body
  )
    return { error: "Please send the message again." } as const;
  if (row) {
    notifyNewChatMessage({
      sender: me,
      body,
      recipientThread: group ? thread : me,
      audience: groupId
        ? { kind: "group", groupId }
        : thread === GROUP
          ? { kind: "series", seriesCode: me.slice(0, 2) }
          : { kind: "roll", roll: thread },
      groupName,
    });
  }
  return { message: serialize(saved) } as const;
}

export async function createGroup(input: {
  name: string;
  members: string[];
  expectedRoll: string;
}) {
  const me = await viewer();
  const parsed = z
    .object({
      name: z.string().trim().min(1).max(64),
      members: z.array(z.string()).min(1),
      expectedRoll: z.literal(me),
    })
    .safeParse(input);
  if (!parsed.success) throw Error("Invalid group");
  const members = await students(parsed.data.members, me);
  return getScheduleDb().transaction(async (tx) => {
    const [room] = await tx
      .insert(chatGroups)
      .values({ creator: me, name: parsed.data.name })
      .returning({ roll: chatGroups.id, name: chatGroups.name });
    const all = [me, ...members];
    await tx
      .insert(chatMembers)
      .values(all.map((roll) => ({ roll, groupId: room.roll })));
    return { ...room, members: all.sort() };
  });
}

/** The rolls of other students who have an account here. */
async function students(rolls: string[], me: string) {
  const chosen = [...new Set(rolls)];
  const allowed = new Set((await studentDirectory()).people.map((p) => p.roll));
  if (chosen.some((r) => r === me || !allowed.has(r)))
    throw Error("Invalid member");
  return chosen;
}

const roomInput = z.object({ group: z.uuid(), expectedRoll: z.string() });
const NOT_IN_IT = { error: "You are not in this group." } as const;

/** Adds students to a group. Only somebody who is in it can. */
export async function addMembers(input: {
  group: string;
  members: string[];
  expectedRoll: string;
}) {
  if (!(await getStudentSession())) return { error: SIGNED_OUT } as const;
  const me = await viewer();
  const { group, members, expectedRoll } = roomInput
    .extend({ members: z.array(z.string()).min(1) })
    .parse(input);
  if (expectedRoll !== me) return NOT_IN_IT;
  const added = await students(members, me);
  return getScheduleDb().transaction(async (tx) => {
    // Held until they are added, so nobody adds people while leaving.
    const [mine] = await tx
      .select({ roll: chatMembers.roll })
      .from(chatMembers)
      .where(and(eq(chatMembers.groupId, group), eq(chatMembers.roll, me)))
      .for("update");
    if (!mine) return NOT_IN_IT;
    await tx
      .insert(chatMembers)
      .values(added.map((roll) => ({ roll, groupId: group })))
      .onConflictDoNothing();
    return { ok: true } as const;
  });
}

/** Takes only yourself out of a group. What you wrote stays. */
export async function leaveGroup(input: {
  group: string;
  expectedRoll: string;
}) {
  if (!(await getStudentSession())) return { error: SIGNED_OUT } as const;
  const me = await viewer();
  const { group, expectedRoll } = roomInput.parse(input);
  if (expectedRoll !== me) return NOT_IN_IT;
  const [left] = await getScheduleDb()
    .delete(chatMembers)
    .where(and(eq(chatMembers.groupId, group), eq(chatMembers.roll, me)))
    .returning({ roll: chatMembers.roll });
  return left ? ({ ok: true } as const) : NOT_IN_IT;
}
