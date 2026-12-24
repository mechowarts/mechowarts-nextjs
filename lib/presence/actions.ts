"use server";

import { sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { studentPresence } from "@/db/schema";
import { viewer } from "@/lib/chat/queries";

export async function markOnline() {
  const roll = await viewer();
  await getScheduleDb()
    .insert(studentPresence)
    .values({ roll })
    .onConflictDoUpdate({
      target: studentPresence.roll,
      set: { seenAt: sql`now()` },
    });
}
