import DashboardShell from "@/components/dashboard/dashboard-shell";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import { isScheduleAdminEmail } from "@/lib/schedule/config";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireStudent();
  const session = await getStudentSession();
  const profile = session?.profile ?? null;
  const isAdmin = isScheduleAdminEmail(profile?.email);

  return (
    <DashboardShell profile={profile} isAdmin={isAdmin}>
      {children}
    </DashboardShell>
  );
}
