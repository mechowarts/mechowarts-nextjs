import "server-only";
import { cookies } from "next/headers";
import { and, eq, gt, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { rollAccounts, rollSessions } from "@/db/schema";
import { digest } from "./roll-credentials";

export const rollCookie =
  process.env.NODE_ENV === "production"
    ? "__Host-mechowarts-roll"
    : "mechowarts-roll";
/** Why a browser that was signed in with a roll is not any more. */
export async function endedRollSession() {
  const jar = await cookies();
  // Signing out takes this cookie away.
  if (!jar.get(rollCookie)) return null;
  const id = jar.get(rollCookie + "-welcome")?.value;
  if (!id) return "ended";
  const [account] = await getScheduleDb()
    .select({ id: rollAccounts.id })
    .from(rollAccounts)
    .where(eq(sql`${rollAccounts.id}::text`, id));
  return account ? "ended" : "removed";
}

export async function getRollSession() {
  const token = (await cookies()).get(rollCookie)?.value;
  if (!token) return null;
  const [account] = await getScheduleDb()
    .select({
      id: rollAccounts.id,
      roll: rollAccounts.roll,
      fullName: rollAccounts.fullName,
      approvedBy: rollAccounts.approvedBy,
    })
    .from(rollSessions)
    .innerJoin(rollAccounts, eq(rollSessions.accountId, rollAccounts.id))
    .where(
      and(
        eq(rollSessions.digest, digest(token)),
        gt(rollSessions.expires, new Date()),
      ),
    );
  if (!account) return null;
  const id = "roll:" + account.id;
  return {
    sessionId: id,
    allowed: true,
    pendingApproval: !account.approvedBy,
    profile: {
      id,
      roll: account.roll,
      email: "",
      fullName: account.fullName,
      imageUrl: null,
    },
  };
}
