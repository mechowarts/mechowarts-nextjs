import Link from "next/link";
import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { teachers } from "@/db/schema";
import { requireStudent } from "@/lib/student-session";
import { getDashboardAccess } from "@/lib/schedule/dashboard-access";
import { getAdminSeries } from "@/lib/schedule/admin-data";
import AdminPanel from "@/components/admin/admin-panel";
import TeacherDirectory from "@/components/admin/teacher-directory";
import SemesterPanel from "./semesters/panel";
import RollPanel from "./roll-access/panel";
import { cn } from "@/lib/utils";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; series?: string; semester?: string }>;
}) {
  await requireStudent();
  const access = await getDashboardAccess();
  if (!access || (!access.isAdmin && !access.editableSeries.length))
    redirect("/dashboard");
  const params = await searchParams;
  const tabs = [
    ...(access.editableSeries.length
      ? [
          ["semesters", "Semester setup"],
          ["roll-access", "Roll access"],
        ]
      : []),
    ["teachers", "Teacher directory"],
    ...(access.isAdmin ? [["series", "Series & roles"]] : []),
  ];
  const active =
    tabs.find(([key]) => key === params.tab)?.[0] ??
    (access.editableSeries.length ? "semesters" : "series");
  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <nav
        aria-label="Administration"
        className="flex gap-4 overflow-x-auto border-b"
      >
        {tabs.map(([key, title]) => {
          const query = new URLSearchParams({ tab: key });
          if (params.series) query.set("series", params.series);
          if (params.semester) query.set("semester", params.semester);
          return (
            <Link
              key={key}
              href={"/dashboard/admin?" + query}
              aria-current={key === active ? "page" : undefined}
              className={cn(
                "shrink-0 border-b-2 px-1 py-2 text-sm font-medium",
                key === active
                  ? "border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground border-transparent",
              )}
            >
              {title}
            </Link>
          );
        })}
      </nav>
      {active === "semesters" ? (
        <SemesterPanel searchParams={searchParams} />
      ) : active === "roll-access" ? (
        <RollPanel />
      ) : active === "teachers" ? (
        <TeacherDirectory
          canEdit={access.isAdmin}
          directory={await getScheduleDb()
            .select({
              name: teachers.name,
              fullName: teachers.fullName,
              ruetProfile: teachers.ruetProfile,
              version: teachers.version,
            })
            .from(teachers)
            .orderBy(asc(teachers.name))}
        />
      ) : access.isAdmin ? (
        <AdminPanel rows={await getAdminSeries()} />
      ) : null}
    </div>
  );
}
