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
  const members = [...new Set(parsed.data.members)];
  const allowed = new Set((await studentDirectory()).people.map((p) => p.roll));
  if (members.some((r) => r === me || !allowed.has(r)))
    throw Error("Invalid member");
  return getScheduleDb().transaction(async (tx) => {
    const [room] = await tx
      .insert(chatGroups)
      .values({ creator: me, name: parsed.data.name })
      .returning({ roll: chatGroups.id, name: chatGroups.name });
    await tx
      .insert(chatMembers)
      .values([me, ...members].map((roll) => ({ roll, groupId: room.roll })));
    return room;
  });
}
