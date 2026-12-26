"use server";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import { and, eq, inArray, lt, or, sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getScheduleDb } from "@/db";
import {
  rollAccounts,
  rollAttempts,
  rollSessions,
  series,
  pushSubscriptions,
  studentDataLinks,
  studentRoles,
} from "@/db/schema";
import { forgetWaitingNews, tellWaitingBuyers } from "@/lib/notes/buyers";
import { getScheduleAccess, noAccessReason } from "@/lib/schedule/access";
import { ActionError, runAction } from "@/lib/schedule/run-action";
import type { ActionResult } from "@/lib/schedule/types";
import {
  digest,
  hashPassword,
  matchesPassword,
  rollPattern,
} from "./roll-credentials";
import { guestMode, NOT_FOR_GUESTS } from "./guest-rules";
import { decisionIssue, type RollDecision } from "./roll-rules";
import { rollCookie } from "./roll-session";
import { verifiedClerkStudent } from "./student-directory";
import { wayBack } from "./way-back";

async function allowAttempt(roll: string, limit = 8) {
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
  return row.attempts <= limit;
}

export async function rollLogin(
  _previous: string,
  form: FormData,
): Promise<string> {
  if (guestMode()) return NOT_FOR_GUESTS;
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
      await tx
        .delete(rollAttempts)
        .where(
          or(eq(rollAttempts.roll, roll), lt(rollAttempts.until, new Date())),
        );
    });
    // Remember the last successful account so its greeting skips the lookup
    // limit and shows while approval is pending.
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
  redirect(wayBack(form.get("back")));
}
// Caps name lookups per network so the student list is slow to enumerate.
// The "~" prefix keeps these keys apart from rolls in the 7-character column.
async function allowGreeting() {
  const jar = await headers();
  const address = jar.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return allowAttempt("~" + digest("greeting:" + address).slice(0, 6), 30);
}

// Two-part names use the first part. Longer names use the second, since the
// first is often a prefix such as "Md.".
function shortName(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 2 ? parts[1] : parts[0];
}

export interface RollLookup {
  /**
   * What to show next: a password box, the Google button, the form for a new
   * account, or a note that this series is not set up yet.
   */
  next: "password" | "google" | "register" | "closed";
  name: string | null;
  image: string | null;
}

// Public by design: anyone who enters a roll learns how that student signs in,
// and sees their short name and photo. Return nothing else here, and never a
// name that is still unapproved, except to the browser that registered it.
export async function lookupRoll(roll: string): Promise<RollLookup | null> {
  if (guestMode()) return null;
  if (typeof roll !== "string" || !rollPattern.test(roll)) return null;
  const db = getScheduleDb();
  const [[account], [configured]] = await Promise.all([
    db
      .select({
        id: rollAccounts.id,
        fullName: rollAccounts.fullName,
        approvedBy: rollAccounts.approvedBy,
      })
      .from(rollAccounts)
      .where(eq(rollAccounts.roll, roll)),
    db
      .select({ code: series.code })
      .from(series)
      .where(eq(series.code, roll.slice(0, 2))),
  ]);
  const remembered =
    !!account &&
    (await cookies()).get(rollCookie + "-welcome")?.value === account.id;
  // Past the limit we still say how to sign in, so a busy campus network never
  // locks anyone out. Only the name and photo go missing.
  const named = remembered || (await allowGreeting());
  const google = named
    ? await verifiedClerkStudent(roll).catch(() => null)
    : null;
  const rollName =
    named && account && (remembered || account.approvedBy)
      ? account.fullName
      : null;
  // Clerk students without a name fall back to their roll number.
  const name =
    (google && google.name !== roll ? google.name : null) ?? rollName;
  return {
    next: account
      ? "password"
      : google
        ? "google"
        : configured
          ? "register"
          : "closed",
    name: name && shortName(name),
    image: google?.image ?? null,
  };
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
/**
 * Approves, revokes, rejects or deletes an account of the reviewer's series.
 * Whoever registers the roll next must not get its role, so that goes with the
 * account, unless the student can still sign in with Google.
 */
export async function reviewRoll(input: {
  id: string;
  decision: RollDecision;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    if (!access.editableSeries.length)
      throw new ActionError("You cannot review this request.");
    const id = z.uuid().safeParse(input.id);
    if (!id.success) throw new ActionError("Invalid account.");
    const { decision } = input;
    const mine = eq(rollAccounts.id, id.data);
    await getScheduleDb().transaction(async (tx) => {
      const [account] = await tx
        .select({
          roll: rollAccounts.roll,
          approvedBy: rollAccounts.approvedBy,
        })
        .from(rollAccounts)
        .where(
          and(mine, inArray(rollAccounts.seriesCode, access.editableSeries)),
        )
        .for("update");
      // The page offers only what was possible when it was loaded, so either of
      // these means that somebody else has decided meanwhile.
      if (!account)
        throw new ActionError("This account is not here any more.", true);
      const [used] = await tx
        .select({ roll: studentDataLinks.roll })
        .from(studentDataLinks)
        .where(eq(studentDataLinks.accountId, "roll:" + id.data));
      const issue = decisionIssue(
        decision,
        { approved: !!account.approvedBy, used: !!used },
        {
          admin: access.isAdmin,
          own: access.studentId === "student:" + account.roll,
        },
      );
      if (issue) throw new ActionError(issue, true);
      if (decision === "approve") {
        await tx
          .update(rollAccounts)
          .set({ approvedBy: access.userId })
          .where(mine);
        await forgetWaitingNews(tx, account.roll);
        return;
      }
      // Marks and messages belong to the roll number, so they stay either way.
      if (decision === "revoke") {
        await tx.update(rollAccounts).set({ approvedBy: null }).where(mine);
        await tx
          .delete(rollSessions)
          .where(eq(rollSessions.accountId, id.data));
        await tellWaitingBuyers(tx, account.roll);
      } else {
        const role = eq(studentRoles.roll, account.roll);
        const [held] = await tx.select().from(studentRoles).where(role);
        if (held) {
          const google = await verifiedClerkStudent(account.roll).catch(
            () => null,
          );
          if (google === null)
            throw new ActionError(
              "Could not check if this student also uses Google. Please try again.",
            );
          if (!google) await tx.delete(studentRoles).where(role);
        }
        await tx.delete(rollAccounts).where(mine);
      }
      await tx
        .delete(pushSubscriptions)
        .where(eq(pushSubscriptions.roll, account.roll));
    });
    revalidatePath("/dashboard/admin/roll-access");
    return undefined;
  });
}
export async function resetRollPassword(form: FormData) {
  const access = await getScheduleAccess();
  if (!access) return noAccessReason();
  if (!access.isAdmin || !access.editableSeries.length)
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
