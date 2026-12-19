import { Bot, Clock3 } from "lucide-react";
import RollLogout from "@/components/roll-logout";
import type { StudentProfile } from "@/lib/student-session";

export default function PendingApproval({
  profile,
}: {
  profile: StudentProfile | null;
}) {
  return (
    <div className="bg-background flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="bg-card w-full max-w-md rounded-xl border p-8 text-center shadow-sm">
        <div className="bg-primary text-primary-foreground mx-auto flex size-10 items-center justify-center rounded-lg">
          <Bot className="size-5" aria-hidden="true" />
        </div>
        <p className="text-foreground mt-3 text-base font-semibold tracking-tight">
          Mechowarts
        </p>
        <div className="bg-secondary text-secondary-foreground mx-auto mt-6 grid size-12 place-items-center rounded-full">
          <Clock3 className="size-6" aria-hidden="true" />
        </div>
        <h1 className="text-foreground mt-4 text-xl font-semibold">
          Waiting for approval
        </h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          Your roll account is signed in. An administrator or your class
          representative needs to approve it before your dashboard becomes
          available.
        </p>
        <div className="bg-muted/50 mt-4 rounded-lg px-4 py-3 text-sm">
          <p className="text-foreground font-semibold">
            {profile?.fullName ?? "Student"}
          </p>
          <p className="text-muted-foreground text-xs tabular-nums">
            {profile?.roll}
          </p>
        </div>
        <div className="mt-6 flex justify-center">
          <RollLogout withLabel />
        </div>
      </div>
    </div>
  );
}
