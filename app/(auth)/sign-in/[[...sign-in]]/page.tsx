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
}: PageProps<"/sign-in/[[...sign-in]]">) {
  const session = await getStudentSession();
  if (session?.allowed) redirect("/dashboard");

  const rejected = session || (await searchParams).error === "student-email";

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 text-center">
      {rejected && (
        <p role="alert" className="text-destructive text-sm font-medium">
          This account doesn’t have a verified RUET Mechatronics student email.
        </p>
      )}
      <p className="text-muted-foreground text-sm">
        Use your RUET Mechatronics Google account, for example{" "}
        <span className="text-foreground">2208001@student.ruet.ac.bd</span>.
      </p>
      {session ? (
        <RejectedSession sessionId={session.sessionId} />
      ) : (
        <SignIn withSignUp />
      )}
    </div>
  );
}
