import { ShieldCheck } from "lucide-react";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import PendingApproval from "@/components/dashboard/pending-approval";
import Presence from "@/components/dashboard/presence";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import {
  getDashboardAccess,
  toggleDashboardEdit,
} from "@/lib/schedule/dashboard-access";
import { Button } from "@/components/ui/button";

export const metadata = { robots: { index: false, follow: false } };
export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireStudent();
  const session = await getStudentSession();
  const profile = session?.profile ?? null;
  if (session?.pendingApproval) return <PendingApproval profile={profile} />;
  const access = await getScheduleAccess();
  const dashboard = await getDashboardAccess();

  return (
    <DashboardShell
      profile={profile}
      isAdmin={!!access?.isAdmin}
      canManage={!!access?.editableSeries.length}
      editToggle={
        access?.isAdmin && (
          <form action={toggleDashboardEdit}>
            <Button
              size="icon-sm"
              aria-label="Admin editing"
              title={
                dashboard?.isAdmin
                  ? "Turn off admin editing"
                  : "Turn on admin editing"
              }
              type="submit"
              variant={dashboard?.isAdmin ? "default" : "outline"}
              aria-pressed={dashboard?.isAdmin}
            >
              <ShieldCheck aria-hidden />
            </Button>
          </form>
        )
      }
    >
      <Presence />
      {children}
    </DashboardShell>
  );
}
