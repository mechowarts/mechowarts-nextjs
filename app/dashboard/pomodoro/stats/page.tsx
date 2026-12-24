import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { focusDays, focusStats } from "@/lib/focus/data";
import { duration } from "@/lib/focus/format";
import { formatShortDate, addDays } from "@/lib/schedule/dates";
import FocusDays from "@/components/dashboard/focus-days";
import PageHeader from "@/components/shared/page-header";
import { cn } from "@/lib/utils";

export const metadata = { title: "Focus stats" };
export default async function FocusStatsPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access) return null;
  const roll = access.studentId.slice(8);
  const [stats, days] = await Promise.all([focusStats(roll), focusDays(roll)]);
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      <PageHeader
        eyebrow={
          formatShortDate(stats.week) +
          " to " +
          formatShortDate(addDays(stats.week, 6))
        }
        title={
          stats.count
            ? duration(stats.minutes) + " of focus this week"
            : "No focus time yet this week"
        }
        detail={
          stats.count
            ? (stats.today
                ? duration(stats.today) + " of it today. "
                : "Nothing yet today. ") +
              stats.count +
              (stats.count === 1 ? " session" : " sessions") +
              " finished this week."
            : "Finish one session on the focus timer and it shows up here."
        }
      />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
        <section className="flex flex-col gap-3">
          <h2 className="text-section">{access.ownSeries} Series this week</h2>
          {stats.leaders.length ? (
            <ol className="border-line divide-line divide-y border-y tabular-nums">
              {stats.leaders.map((p) => {
                const own = p.roll === roll;
                return (
                  <li
                    key={p.roll}
                    className={cn(
                      "flex min-h-12 items-center gap-4 py-2 text-base",
                      own && "bg-selected -mx-3 rounded-sm px-3 font-semibold",
                    )}
                  >
                    <span className="text-muted-foreground w-6">
                      {/* Equal time shares a rank. */}
                      {stats.leaders.filter((o) => o.minutes > p.minutes)
                        .length + 1}
                    </span>
                    <span>{own ? "You" : p.roll}</span>
                    <span className="ml-auto">{duration(p.minutes)}</span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-muted-foreground border-line border-y py-4 text-base">
              Nobody in your series has finished a session yet this week.
            </p>
          )}
          <p className="text-muted-foreground max-w-prose text-sm">
            Your series sees your roll and total time, never your courses. The
            list starts again every Saturday.
          </p>
        </section>
        <FocusDays days={days} />
      </div>
    </div>
  );
}
