"use server";
import { randomBytes } from "node:crypto";
import { and, eq, inArray, isNull, isNotNull, lt, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getScheduleDb } from "@/db";
import { rollAccounts, rollAttempts, rollSessions, series } from "@/db/schema";
import { getScheduleAccess } from "@/lib/schedule/access";
import {
  digest,
  hashPassword,
  matchesPassword,
  rollPattern,
} from "./roll-credentials";
import { rollCookie } from "./roll-session";

async function allowAttempt(roll: string) {
  const db = getScheduleDb();
  const expires = sql`now() + interval '15 minutes'`;
  const [row] = await db
    .insert(rollAttempts)
    .values({ roll, attempts: 1, until: expires })
    .onConflictDoUpdate({
      target: rollAttempts.roll,
      set: {
        attempts: sql`case when ${rollAttempts.until} <= now() then 1 else ${rollAttempts.attempts}+1 end`,
        until: sql`case when ${rollAttempts.until} <= now() then ${expires} else ${rollAttempts.until} end`,
      },
    })
    .returning({ attempts: rollAttempts.attempts });
  return row.attempts <= 8;
}

export async function rollLogin(
  _previous: string,
  form: FormData,
): Promise<string> {
  const roll = String(form.get("roll") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const fullName = String(form.get("fullName") ?? "").trim();
  const register = form.get("mode") === "register";
  if (!rollPattern.test(roll))
    return "Enter a seven-digit Mechatronics roll number.";
  if (password.length < 12 || password.length > 128)
    return "Use a password between 12 and 128 characters.";
  if (register && (fullName.length < 2 || fullName.length > 100))
    return "Enter your full name.";
  try {
    const db = getScheduleDb();
    const seriesCode = roll.slice(0, 2);
    const [configured] = await db
      .select({ code: series.code })
      .from(series)
      .where(eq(series.code, seriesCode));
    if (!configured) return "Your series has not been set up yet.";
    if (!(await allowAttempt(roll)))
      return "Too many attempts. Try again in 15 minutes.";
    const pending = (code: string) =>
      "Pending approval. Share code " +
      code +
      " with your administrator or class representative when they verify your identity. Sign in again after approval.";
    if (register) {
      const requestCode = randomBytes(5).toString("hex").toUpperCase();
      const [created] = await db
        .insert(rollAccounts)
        .values({
          roll,
          seriesCode,
          fullName,
          passwordHash: await hashPassword(password),
          requestCode,
        })
        .onConflictDoNothing()
        .returning({ id: rollAccounts.id });
      return created
        ? pending(requestCode)
        : "This roll already has a request or account. Sign in or contact your representative.";
    }
    const [account] = await db
      .select()
      .from(rollAccounts)
      .where(eq(rollAccounts.roll, roll));
    if (!(await matchesPassword(password, account?.passwordHash)) || !account)
      return "Incorrect roll number or password.";
    if (!account.approvedBy) return pending(account.requestCode);
    const token = randomBytes(32).toString("base64url");
    const expires = new Date(Date.now() + 7 * 86400000);
    await db.transaction(async (tx) => {
      await tx.delete(rollSessions).where(lt(rollSessions.expires, new Date()));
      await tx
        .insert(rollSessions)
        .values({ accountId: account.id, digest: digest(token), expires });
      await tx.delete(rollAttempts).where(eq(rollAttempts.roll, roll));
    });
    (await cookies()).set(rollCookie, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires,
    });
  } catch {
    return "Unable to sign in right now. Please try again.";
  }
  redirect("/dashboard");
}
export async function rollLogout() {
  const jar = await cookies();
  const token = jar.get(rollCookie)?.value;
  if (token)
    await getScheduleDb()
      .delete(rollSessions)
      .where(eq(rollSessions.digest, digest(token)));
  jar.delete(rollCookie);
  redirect("/sign-in");
}
export async function reviewRoll(_prev: string, form: FormData) {
  const access = await getScheduleAccess();
  if (!access?.editableSeries.length) return "You cannot review this request.";
  const id = String(form.get("id"));
  const decision = form.get("decision");
  const scope = and(
    eq(rollAccounts.id, id),
    inArray(rollAccounts.seriesCode, access.editableSeries),
  );
  const db = getScheduleDb();
  const fields = { id: rollAccounts.id };
  if (decision === "approve") {
    const code = String(form.get("code") ?? "")
      .trim()
      .toUpperCase();
    const [approved] = await db
      .update(rollAccounts)
      .set({ approvedBy: access.userId })
      .where(
        and(
          scope,
          isNull(rollAccounts.approvedBy),
          eq(rollAccounts.requestCode, code),
        ),
      )
      .returning(fields);
    if (!approved)
      return "Check the student’s request code and refresh the list.";
  } else if (decision === "reject" || decision === "revoke") {
    const [removed] = await db
      .delete(rollAccounts)
      .where(
        and(
          scope,
          decision === "reject"
            ? isNull(rollAccounts.approvedBy)
            : isNotNull(rollAccounts.approvedBy),
        ),
      )
      .returning(fields);
    if (!removed) return "This request is unavailable.";
  } else return "Choose an action.";
  revalidatePath("/dashboard/admin");
  return "";
}
