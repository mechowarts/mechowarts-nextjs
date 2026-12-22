"use server";

import { z } from "zod";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { pushSubscriptions } from "@/db/schema";
import { studentRoll } from "@/lib/student-directory";
import { getStudentSession } from "@/lib/student-session";
import { deliverPush } from "./deliver";
import {
  testNotification,
  type PushActionResult,
  type PushSubscriptionInput,
} from "./model";
import { isPushConfigured } from "./web-push";

const subscriptionSchema = z.object({
  endpoint: z
    .url()
    .max(2048)
    .refine((value) => value.startsWith("https://"), "Invalid push endpoint."),
  keys: z.object({
    p256dh: z.string().min(1).max(512),
    auth: z.string().min(1).max(512),
  }),
  userAgent: z.string().max(1000).optional(),
});

async function currentRoll() {
  const session = await getStudentSession();
  if (!session?.allowed || session.pendingApproval || !session.profile) {
    return null;
  }
  try {
    return studentRoll(session.profile);
  } catch {
    return null;
  }
}

export async function savePushSubscription(
  input: PushSubscriptionInput,
): Promise<PushActionResult> {
  const roll = await currentRoll();
  if (!roll)
    return { ok: false, error: "Sign in again to enable notifications." };
  const parsed = subscriptionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "This browser sent an invalid subscription." };
  }
  const { endpoint, keys } = parsed.data;
  const userAgent = parsed.data.userAgent?.slice(0, 300) || null;
  try {
    const db = getScheduleDb();
    await db
      .insert(pushSubscriptions)
      .values({
        roll,
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        userAgent,
      })
      .onConflictDoUpdate({
        target: pushSubscriptions.endpoint,
        set: {
          roll,
          p256dh: keys.p256dh,
          auth: keys.auth,
          userAgent,
          updatedAt: new Date(),
          version: sql`${pushSubscriptions.version} + 1`,
        },
      });
    const extra = await db
      .select({ id: pushSubscriptions.id })
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.roll, roll))
      .orderBy(desc(pushSubscriptions.updatedAt))
      .offset(10);
    if (extra.length) {
      await db.delete(pushSubscriptions).where(
        inArray(
          pushSubscriptions.id,
          extra.map((row) => row.id),
        ),
      );
    }
    return { ok: true };
  } catch (error) {
    console.error(
      "Saving push subscription failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return {
      ok: false,
      error: "Couldn't save notifications. Please try again.",
    };
  }
}

export async function removePushSubscription(input: {
  endpoint: string;
}): Promise<PushActionResult> {
  const roll = await currentRoll();
  if (!roll)
    return { ok: false, error: "Sign in again to change notifications." };
  const parsed = z
    .object({ endpoint: z.string().min(1).max(2048) })
    .safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "This browser sent an invalid subscription." };
  }
  try {
    await getScheduleDb()
      .delete(pushSubscriptions)
      .where(
        and(
          eq(pushSubscriptions.endpoint, parsed.data.endpoint),
          eq(pushSubscriptions.roll, roll),
        ),
      );
    return { ok: true };
  } catch (error) {
    console.error(
      "Removing push subscription failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return {
      ok: false,
      error: "Couldn't update notifications. Please try again.",
    };
  }
}

export async function sendTestNotification(): Promise<
  { ok: true; sent: number } | { ok: false; error: string }
> {
  const roll = await currentRoll();
  if (!roll)
    return { ok: false, error: "Sign in again to test notifications." };
  if (!isPushConfigured()) {
    return {
      ok: false,
      error: "Push notifications aren't configured on the server yet.",
    };
  }
  try {
    const result = await deliverPush({ kind: "roll", roll }, testNotification);
    if (!result.sent) {
      return {
        ok: false,
        error: result.failed
          ? "The test notification couldn't be delivered. Re-enable notifications and try again."
          : "Enable notifications on this device first.",
      };
    }
    return { ok: true, sent: result.sent };
  } catch (error) {
    console.error(
      "Sending test notification failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return {
      ok: false,
      error: "Couldn't send a test notification. Please try again.",
    };
  }
}
