import RollLogout from "@/components/roll-logout";
import Brand from "@/components/shared/brand";
import EmptyNote from "@/components/shared/empty-note";
import type { StudentProfile } from "@/lib/student-session";
import LookAgain from "./look-again";

export default function PendingApproval({
  profile,
  revoked,
}: {
  profile: StudentProfile | null;
  /** They were approved before, and someone took that away. */
  revoked: boolean;
}) {
  const name = profile?.fullName ?? "Student";
  return (
    <main className="bg-page flex min-h-dvh flex-col items-start justify-center gap-6 px-5 sm:items-center">
      <LookAgain />
      <div className="w-full max-w-md">
        <Brand />
        <div className="h-8" />
        <EmptyNote
          level="h1"
          title="Waiting for approval"
          action={<RollLogout />}
        >
          {revoked
            ? `${name}, your approval for roll ${profile?.roll} was taken away. Your marks and progress are still saved. Ask your class representative or an administrator to approve you again.`
            : `${name}, we have your request for roll ${profile?.roll}. Your class representative or an administrator will check it is you.`}{" "}
          Once you are approved, this page opens your dashboard by itself.
        </EmptyNote>
      </div>
    </main>
  );
}
