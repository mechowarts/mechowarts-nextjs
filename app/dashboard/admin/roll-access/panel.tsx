import { asc, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getScheduleDb } from "@/db";
import { rollAccounts } from "@/db/schema";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import Users from "./users";
import AdminPanel from "@/components/admin/admin-panel";
import { getAdminSeries } from "@/lib/schedule/admin-data";

export default async function RollAccessPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access || (!access.isAdmin && !access.editableSeries.length))
    redirect("/dashboard");
  const accounts = access.editableSeries.length
    ? await getScheduleDb()
        .select({
          id: rollAccounts.id,
          roll: rollAccounts.roll,
          name: rollAccounts.fullName,
          series: rollAccounts.seriesCode,
          approvedBy: rollAccounts.approvedBy,
        })
        .from(rollAccounts)
        .where(inArray(rollAccounts.seriesCode, access.editableSeries))
        .orderBy(asc(rollAccounts.roll))
    : [];
  const adminSeries = access.isAdmin ? await getAdminSeries() : [];
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 [&>section]:w-full">
      {access.isAdmin && <AdminPanel rows={adminSeries} />}
      <Users
        accounts={accounts.map(({ approvedBy, ...row }) => ({
          ...row,
          approved: !!approvedBy,
        }))}
        admin={access.isAdmin}
      />
    </div>
  );
}
