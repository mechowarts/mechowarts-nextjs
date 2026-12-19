import DashboardShell from "@/components/dashboard/dashboard-shell";
import PendingApproval from "@/components/dashboard/pending-approval";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import {
  getDashboardAccess,
  toggleDashboardEdit,
} from "@/lib/schedule/dashboard-access";
import { Button } from "@/components/ui/button";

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
      isAdmin={!!dashboard?.isAdmin}
      canManage={!!dashboard?.editableSeries.length}
      editToggle={
        access?.isAdmin && (
          <form action={toggleDashboardEdit}>
            <Button
              size="xs"
              type="submit"
              variant={dashboard?.isAdmin ? "default" : "outline"}
              aria-pressed={dashboard?.isAdmin}
            >
              {dashboard?.isAdmin ? "Done" : "Edit"}
            </Button>
          </form>
        )
      }
    >
      {children}
    </DashboardShell>
  );
}
