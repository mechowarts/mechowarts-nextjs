import RollLogout from "@/components/roll-logout";
import Brand from "@/components/shared/brand";
import EmptyNote from "@/components/shared/empty-note";
import type { StudentProfile } from "@/lib/student-session";

export default function PendingApproval({
  profile,
}: {
  profile: StudentProfile | null;
}) {
  return (
    <main className="bg-page flex min-h-dvh flex-col items-start justify-center gap-6 px-5 sm:items-center">
      <div className="w-full max-w-md">
        <Brand />
        <div className="h-8" />
        <EmptyNote
          level="h1"
          title="Waiting for approval"
          action={<RollLogout />}
        >
          {profile?.fullName ?? "Student"}, we have your request for roll{" "}
          {profile?.roll}. Your class representative or an administrator will
          check it is you. After that, this page opens your dashboard.
        </EmptyNote>
      </div>
    </main>
  );
}
