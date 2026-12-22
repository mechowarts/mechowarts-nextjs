import "server-only";

import { eq } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { rollAccounts } from "@/db/schema";
import {
  deliverPush,
  queuePush,
  queueTask,
  type PushAudience,
} from "./deliver";
import { isPushConfigured } from "./web-push";
import { chatNotification, schedulePublishedNotification } from "./model";

async function senderName(roll: string) {
  const [row] = await getScheduleDb()
    .select({ name: rollAccounts.fullName })
    .from(rollAccounts)
    .where(eq(rollAccounts.roll, roll))
    .limit(1);
  return row?.name.trim() || roll;
}

export function notifyNewChatMessage(input: {
  sender: string;
  body: string;
  recipientThread: string;
  audience: PushAudience;
  groupName?: string | null;
}) {
  if (!isPushConfigured()) return;
  const { sender, body, recipientThread, audience, groupName } = input;
  queueTask(async () => {
    const name = await senderName(sender);
    await deliverPush(
      audience,
      chatNotification({
        senderName: name,
        body,
        recipientThread,
        groupName,
      }),
      { excludeRoll: sender },
    );
  });
}

export function notifySchedulePublished(
  section: "routine" | "tests" | "finals",
  seriesCode: string,
) {
  queuePush(
    { kind: "series", seriesCode },
    schedulePublishedNotification(section, seriesCode),
  );
}
