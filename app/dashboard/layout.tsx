import DashboardShell from "@/components/dashboard/dashboard-shell";
import PendingApproval from "@/components/dashboard/pending-approval";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";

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

  return (
    <DashboardShell
      profile={profile}
      isAdmin={!!access?.isAdmin}
      canManage={!!access?.editableSeries.length}
    >
      {children}
    </DashboardShell>
  );
}
