"use server";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import { and, eq, inArray, isNull, isNotNull, lt, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getScheduleDb } from "@/db";
import {
  rollAccounts,
  rollAttempts,
  rollSessions,
  series,
  pushSubscriptions,
} from "@/db/schema";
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
  if (password.length < 4 || password.length > 128)
    return "Use a password between 4 and 128 characters.";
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
    let account: { id: string; passwordHash?: string };
    if (register) {
      const [created] = await db
        .insert(rollAccounts)
        .values({
          roll,
          seriesCode,
          fullName,
          passwordHash: await hashPassword(password),
        })
        .onConflictDoNothing()
        .returning({ id: rollAccounts.id });
      if (!created) return "This roll is already registered. Sign in instead.";
      account = { id: created.id };
    } else {
      const [existing] = await db
        .select()
        .from(rollAccounts)
        .where(eq(rollAccounts.roll, roll));
      if (
        !(await matchesPassword(password, existing?.passwordHash)) ||
        !existing
      )
        return "Incorrect roll number or password.";
      account = existing;
    }
    const token = randomBytes(32).toString("base64url");
    const expires = new Date(Date.now() + 7 * 86400000);
    await db.transaction(async (tx) => {
      if (account.passwordHash) {
        const [current] = await tx
          .select({ hash: rollAccounts.passwordHash })
          .from(rollAccounts)
          .where(eq(rollAccounts.id, account.id))
          .for("update");
        if (current?.hash !== account.passwordHash)
          throw new Error("Credentials changed");
      }
      await tx.delete(rollSessions).where(lt(rollSessions.expires, new Date()));
      await tx
        .insert(rollSessions)
        .values({ accountId: account.id, digest: digest(token), expires });
      await tx.delete(rollAttempts).where(eq(rollAttempts.roll, roll));
    });
    // Remember only the last successful account on this browser. Never expose
    // student names through a public lookup by roll alone.
    (await cookies()).set(rollCookie + "-welcome", account.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 86400,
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
export async function getRollAccountName(roll: string) {
  if (typeof roll !== "string" || !rollPattern.test(roll)) return null;
  const account = z
    .uuid()
    .safeParse((await cookies()).get(rollCookie + "-welcome")?.value);
  if (!account.success) return null;
  const db = getScheduleDb();
  const [row] = await db
    .select({ fullName: rollAccounts.fullName })
    .from(rollAccounts)
    .where(and(eq(rollAccounts.id, account.data), eq(rollAccounts.roll, roll)));
  return row?.fullName ?? null;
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
  const fields = { id: rollAccounts.id, roll: rollAccounts.roll };
  if (decision === "approve") {
    const [approved] = await db
      .update(rollAccounts)
      .set({ approvedBy: access.userId })
      .where(and(scope, isNull(rollAccounts.approvedBy)))
      .returning(fields);
    if (!approved)
      return "This request is no longer pending. Refresh the list.";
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
    await db
      .delete(pushSubscriptions)
      .where(eq(pushSubscriptions.roll, removed.roll));
  } else return "Choose an action.";
  revalidatePath("/dashboard/admin/roll-access");
  return "";
}
export async function resetRollPassword(form: FormData) {
  const access = await getScheduleAccess();
  if (!access?.isAdmin || !access.editableSeries.length)
    return "Only administrators can reset passwords.";
  const id = z.string().uuid().safeParse(form.get("id"));
  if (!id.success) return "Invalid account.";
  const password = form.get("password");
  if (
    typeof password !== "string" ||
    password.length < 4 ||
    password.length > 128
  )
    return "Use a password between 4 and 128 characters.";
  if (password !== form.get("confirm")) return "The passwords do not match.";
  try {
    const passwordHash = await hashPassword(password);
    return await getScheduleDb().transaction(async (tx) => {
      const [updated] = await tx
        .update(rollAccounts)
        .set({ passwordHash })
        .where(
          and(
            eq(rollAccounts.id, id.data),
            inArray(rollAccounts.seriesCode, access.editableSeries),
          ),
        )
        .returning({ id: rollAccounts.id });
      if (!updated) return "Account unavailable. Refresh the list.";
      await tx
        .delete(rollSessions)
        .where(eq(rollSessions.accountId, updated.id));
      return "";
    });
  } catch {
    return "Unable to reset the password. Please try again.";
  }
}
