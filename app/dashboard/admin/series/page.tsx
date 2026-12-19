import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import AdminPanel from "@/components/admin/admin-panel";
import { getAdminSeries } from "@/lib/schedule/admin-data";
export default async function Page() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access?.isAdmin) redirect("/dashboard");
  return <AdminPanel rows={await getAdminSeries()} />;
}
