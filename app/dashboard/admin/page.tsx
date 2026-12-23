import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; series?: string; semester?: string }>;
}) {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access || (!access.isAdmin && !access.editableSeries.length))
    redirect("/dashboard");
  const { tab, series, semester } = await searchParams;
  const requested =
    tab === "teachers" || tab === "series" || tab === "roll-access"
      ? tab
      : null;
  // Series & roles now live on the Users & roles page.
  const page =
    requested === "series"
      ? "roll-access"
      : (requested ??
        (access.editableSeries.length ? "semesters" : "roll-access"));
  const query = new URLSearchParams();
  if (series) query.set("series", series);
  if (semester) query.set("semester", semester);
  redirect("/dashboard/admin/" + page + (query.size ? "?" + query : ""));
}
