import { asc, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getScheduleDb } from "@/db";
import { rollAccounts } from "@/db/schema";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import RollReview from "./roll-review";

export default async function RollAccessPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access?.editableSeries.length) redirect("/dashboard");
  const accounts = await getScheduleDb()
    .select({
      id: rollAccounts.id,
      roll: rollAccounts.roll,
      name: rollAccounts.fullName,
      approvedBy: rollAccounts.approvedBy,
    })
    .from(rollAccounts)
    .where(inArray(rollAccounts.seriesCode, access.editableSeries))
    .orderBy(asc(rollAccounts.roll));
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <p className="text-muted-foreground text-sm">
        Verify the student’s name and roll against their ID, then ask them for
        their request code. Never ask for their password.
      </p>
      {[false, true].map((approved) => {
        const rows = accounts.filter((a) => !!a.approvedBy === approved);
        return (
          <section key={String(approved)} className="space-y-3">
            <h2 className="text-base font-semibold">
              {approved ? "Approved accounts" : "Pending requests"} ·{" "}
              {rows.length}
            </h2>
            {rows.length > 0 && (
              <ul className="bg-card divide-y rounded-xl border">
                {rows.map((row) => (
                  <li
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <p className="font-medium break-all">{row.name}</p>
                      <p className="text-muted-foreground text-sm">
                        {row.roll}
                      </p>
                    </div>
                    <RollReview id={row.id} approved={approved} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
