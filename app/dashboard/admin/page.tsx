import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import AdminPanel from "@/components/admin/admin-panel";
import { getScheduleAccess } from "@/lib/schedule/access";
import { getAdminSeries } from "@/lib/schedule/admin-data";
import { requireStudent } from "@/lib/student-session";

export default async function AdminPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access) redirect("/sign-in");
  if (!access.isAdmin) redirect("/dashboard");

  const rows = await getAdminSeries();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-primary flex h-10 w-10 items-center justify-center rounded-lg">
          <ShieldCheck
            className="text-primary-foreground h-5 w-5"
            aria-hidden="true"
          />
        </div>
        <div>
          <h1 className="text-foreground text-2xl font-semibold tracking-tight">
            Administration
          </h1>
          <p className="text-muted-foreground text-sm">
            Manage schedule series and their class representatives.
          </p>
        </div>
      </div>

      <AdminPanel rows={rows} />
    </div>
  );
}
