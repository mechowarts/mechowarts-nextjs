import { guestMode } from "./guest-rules";
import { getRollSession } from "./roll-session";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cache } from "react";

export const STUDENT_EMAIL_REGEX = /^\d{2}08\d{3}@student\.ruet\.ac\.bd$/i;

export interface StudentProfile {
  roll?: string;
  id: string;
  email: string;
  fullName: string;
  imageUrl: string | null;
}

// `auth()` verifies the session token locally on every request. The account's
// name, photo and verified email come from Clerk's API, so an approved account
// is remembered for as long as a session token lasts. Anything short of an
// approved account is always looked up again.
const ACCOUNT_TTL_MS = 60_000;
const ACCOUNT_LIMIT = 500;
const accounts = new Map<string, { profile: StudentProfile; until: number }>();

async function clerkAccount(userId: string | null | undefined) {
  const known = userId ? accounts.get(userId) : undefined;
  if (known && known.until > Date.now())
    return { allowed: true, profile: known.profile };

  const user = await currentUser();
  const primaryEmail = user?.primaryEmailAddress;
  const email = primaryEmail?.emailAddress ?? "";
  const allowed =
    primaryEmail?.verification?.status === "verified" &&
    STUDENT_EMAIL_REGEX.test(email);

  const profile: StudentProfile | null = user
    ? {
        id: user.id,
        email,
        fullName:
          user.fullName?.trim() ||
          [user.firstName, user.lastName].filter(Boolean).join(" ") ||
          email ||
          "Student",
        imageUrl: user.imageUrl ?? null,
      }
    : null;

  if (userId) {
    accounts.delete(userId);
    if (allowed && profile) {
      if (accounts.size >= ACCOUNT_LIMIT)
        accounts.delete(accounts.keys().next().value!);
      accounts.set(userId, { profile, until: Date.now() + ACCOUNT_TTL_MS });
    }
  }
  return { allowed, profile };
}

export const getStudentSession = cache(async () => {
  if (guestMode()) return getRollSession();
  const { isAuthenticated, sessionId, userId } = await auth();
  if (!isAuthenticated) return getRollSession();

  const { allowed, profile } = await clerkAccount(userId);
  return { sessionId, allowed, pendingApproval: false, profile };
});

export const requireStudent = cache(async () => {
  const session = await getStudentSession();
  if (!session && guestMode()) redirect("/sign-in");
  // Clerk adds the address of this page, and the sign in page leads back to it.
  if (!session?.allowed) return (await auth()).redirectToSignIn();
});
