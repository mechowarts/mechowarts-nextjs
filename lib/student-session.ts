import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cache } from "react";

const studentEmail = /^\d{2}08\d{3}@student\.ruet\.ac\.bd$/i;

export const getStudentSession = cache(async () => {
  const { isAuthenticated, sessionId } = await auth();
  if (!isAuthenticated) return null;

  const email = (await currentUser())?.primaryEmailAddress;
  const allowed =
    email?.verification?.status === "verified" &&
    studentEmail.test(email.emailAddress);

  return { sessionId, allowed };
});

export const requireStudent = cache(async () => {
  const session = await getStudentSession();
  if (!session) return (await auth()).redirectToSignIn();
  if (!session.allowed) redirect("/sign-in");
});
