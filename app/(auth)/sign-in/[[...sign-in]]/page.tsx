import GuestStart from "@/components/guest-start";
import LoginForm from "@/components/roll-login";
import { guestMode } from "@/lib/guest-rules";
import { endedRollSession } from "@/lib/roll-session";
import { getStudentSession } from "@/lib/student-session";
import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import RejectedSession from "./rejected-session";

export const metadata: Metadata = {
  title: "Mechowarts | Sign in",
  description: "Continue with your RUET Mechatronics student account",
};

export default async function SignInPage({
  searchParams,
  params,
}: PageProps<"/sign-in/[[...sign-in]]">) {
  const session = await getStudentSession();
  if (session?.allowed) redirect("/dashboard");
  if (guestMode()) return <GuestStart />;

  const rejected = session || (await searchParams).error === "student-email";

  if (session)
    return (
      <div className="space-y-3 text-center">
        <p role="alert">Choose a verified RUET Mechatronics student account.</p>
        <RejectedSession sessionId={session.sessionId} />
      </div>
    );
  if ((await params)["sign-in"]?.length) return <SignIn withSignUp />;
  return <LoginForm rejected={!!rejected} ended={await endedRollSession()} />;
}
