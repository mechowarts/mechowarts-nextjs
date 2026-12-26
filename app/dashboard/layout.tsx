import { cookies } from "next/headers";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import { SIDEBAR_COOKIE } from "@/components/dashboard/sidebar-cookie";
import FocusClock from "@/components/focus/focus-clock";
import PendingApproval from "@/components/dashboard/pending-approval";
import { Toaster } from "@/components/ui/sonner";
import Presence from "@/components/dashboard/presence";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import { wasUsed } from "@/lib/student-data";
import { studentRoll } from "@/lib/student-directory";
import { activeTimer } from "@/lib/focus/data";
import { getScheduleAccess } from "@/lib/schedule/access";
import { guestMode } from "@/lib/guest-rules";
import SendWaiting from "./questions/send-waiting";

export const metadata = {
  title: { template: "%s | Mechowarts", default: "Mechowarts" },
  robots: { index: false, follow: false },
};
export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireStudent();
  const session = await getStudentSession();
  const profile = session?.profile ?? null;
  if (session?.pendingApproval)
    return (
      <PendingApproval
        profile={profile}
        revoked={!!profile && (await wasUsed(profile.id))}
      />
    );
  const [access, timer, jar] = await Promise.all([
    getScheduleAccess(),
    // The timer is a convenience here. A failure must not take the menu down.
    profile ? activeTimer(studentRoll(profile)).catch(() => null) : null,
    cookies(),
  ]);

  return (
    <DashboardShell
      profile={profile}
      can={{
        managers: !!access?.isAdmin || !!access?.editableSeries.length,
        content: !!access?.isAdmin || !!access?.contentSeries.length,
      }}
      guest={guestMode()}
      defaultCollapsed={jar.get(SIDEBAR_COOKIE)?.value === "1"}
    >
      {!guestMode() && <Presence />}
      {access && <SendWaiting roll={access.studentId.slice(8)} />}
      <Toaster />
      {children}
      {timer && <FocusClock initial={timer} />}
    </DashboardShell>
  );
}
