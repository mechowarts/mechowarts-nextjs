import Link from "next/link";
import { getScheduleAccess } from "@/lib/schedule/access";
import { requireStudent } from "@/lib/student-session";
import { cn } from "@/lib/utils";
import { DepartmentLeague, SeriesLeague } from "./tables";

export const metadata = { title: "Leagues" };

const PAGE = "/dashboard/leagues";
export default async function LeaguesPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireStudent();
  const [access, { view }] = await Promise.all([
    getScheduleAccess(),
    searchParams,
  ]);
  if (!access) return null;
  const roll = access.studentId.slice(8);
  const department = view === "department";
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <nav aria-label="League" className="flex gap-2" data-guide="league-view">
        {[
          {
            label: access.ownSeries + " Series",
            href: PAGE,
            open: !department,
          },
          {
            label: "Department",
            href: PAGE + "?view=department",
            open: department,
          },
        ].map(({ label, href, open }) => (
          <Link
            key={href}
            href={href}
            aria-current={open ? "page" : undefined}
            className={cn(
              "flex h-10 items-center rounded-full border px-4 text-sm font-medium max-lg:h-11",
              open
                ? "border-action bg-selected text-action"
                : "border-line text-ink hover:border-dash",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
      {department ? (
        <DepartmentLeague roll={roll} />
      ) : (
        <SeriesLeague roll={roll} />
      )}
    </div>
  );
}
