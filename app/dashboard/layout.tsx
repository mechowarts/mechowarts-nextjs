import { ShieldCheck } from "lucide-react";
import { cookies } from "next/headers";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import { SIDEBAR_COOKIE } from "@/components/dashboard/sidebar-cookie";
import FocusClock from "@/components/focus/focus-clock";
import PendingApproval from "@/components/dashboard/pending-approval";
import Presence from "@/components/dashboard/presence";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import { studentRoll } from "@/lib/student-directory";
import { activeTimer } from "@/lib/focus/data";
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
  const [access, dashboard, timer, jar] = await Promise.all([
    getScheduleAccess(),
    getDashboardAccess(),
    // The timer is a convenience here. A failure must not take the menu down.
    profile ? activeTimer(studentRoll(profile)).catch(() => null) : null,
    cookies(),
  ]);

  return (
    <DashboardShell
      profile={profile}
      isAdmin={!!access?.isAdmin}
      canManage={!!access?.editableSeries.length}
      defaultCollapsed={jar.get(SIDEBAR_COOKIE)?.value === "1"}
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
      {timer && <FocusClock initial={timer} />}
    </DashboardShell>
  );
}
