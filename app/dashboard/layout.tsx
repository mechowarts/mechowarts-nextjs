import DashboardShell from "@/components/dashboard/dashboard-shell";
import { requireStudent } from "@/lib/student-session";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireStudent();

  return <DashboardShell>{children}</DashboardShell>;
}
