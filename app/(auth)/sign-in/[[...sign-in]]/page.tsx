import GuestStart from "@/components/guest-start";
import LoginForm from "@/components/roll-login";
import { guestMode } from "@/lib/guest-rules";
import { endedRollSession } from "@/lib/roll-session";
import { publicPage } from "@/lib/site";
import { getStudentSession } from "@/lib/student-session";
import { wayBack } from "@/lib/way-back";
import { SignIn } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import RejectedSession from "./rejected-session";

// A shared link to a page of the dashboard shows this too, since it has to be
// opened signed in. Without an address of its own, it still leads to that page.
export const metadata = publicPage(
  "Sign in | Mechowarts",
  "Your classes, exams, lessons, notes and past questions for RUET Mechatronics. Use your roll number or your RUET student email.",
);

export default async function SignInPage({
  searchParams,
  params,
}: PageProps<"/sign-in/[[...sign-in]]">) {
  const [session, { error, redirect_url }] = await Promise.all([
    getStudentSession(),
    searchParams,
  ]);
  const back = wayBack(redirect_url);
  if (session?.allowed) redirect(back);
  if (guestMode()) return <GuestStart />;

  if (session)
    return (
      <div className="space-y-3 text-center">
        <p role="alert">Choose a verified RUET Mechatronics student account.</p>
        <RejectedSession sessionId={session.sessionId} back={back} />
      </div>
    );
  if ((await params)["sign-in"]?.length)
    return (
      <SignIn
        withSignUp
        forceRedirectUrl={back}
        signUpForceRedirectUrl={back}
      />
    );
  return (
    <LoginForm
      rejected={error === "student-email"}
      ended={await endedRollSession()}
      back={back}
    />
  );
}
