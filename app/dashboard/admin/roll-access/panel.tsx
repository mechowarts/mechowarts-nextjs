import { asc, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getScheduleDb } from "@/db";
import { rollAccounts } from "@/db/schema";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import Users from "./users";

export default async function RollAccessPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access?.editableSeries.length) redirect("/dashboard");
  const accounts = await getScheduleDb()
    .select({
      id: rollAccounts.id,
      roll: rollAccounts.roll,
      name: rollAccounts.fullName,
      series: rollAccounts.seriesCode,
      approvedBy: rollAccounts.approvedBy,
    })
    .from(rollAccounts)
    .where(inArray(rollAccounts.seriesCode, access.editableSeries))
    .orderBy(asc(rollAccounts.roll));
  return (
    <Users
      accounts={accounts.map(({ approvedBy, ...row }) => ({
        ...row,
        approved: !!approvedBy,
      }))}
      admin={access.isAdmin}
    />
  );
}
