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

export const getStudentSession = cache(async () => {
  const { isAuthenticated, sessionId } = await auth();
  if (!isAuthenticated) return getRollSession();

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

  return { sessionId, allowed, pendingApproval: false, profile };
});

export const requireStudent = cache(async () => {
  const session = await getStudentSession();
  if (!session) return (await auth()).redirectToSignIn();
  if (!session.allowed) redirect("/sign-in");
});
