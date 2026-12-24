import { Trophy, Timer } from "lucide-react";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { focusStats } from "@/lib/focus/data";
import { duration } from "@/lib/focus/format";
import { formatShortDate, addDays } from "@/lib/schedule/dates";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Pomodoro stats | Mechowarts" };
export default async function PomodoroStats() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access) return null;
  const roll = access.studentId.slice(8);
  const stats = await focusStats(roll);
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <Button variant="outline" className="self-start" asChild>
        <Link href="/dashboard/pomodoro">
          <Timer />
          Back to timer
        </Link>
      </Button>
      <div className="panel grid grid-cols-3 divide-x [&>div]:min-w-0 [&>div]:px-2 sm:[&>div]:px-4">
        {[
          ["Today", duration(stats.today)],
          ["This week", duration(stats.minutes)],
          ["Sessions this week", stats.count],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 px-2">
            <span className="text-muted-foreground text-xs">{label}</span>
            <strong className="text-xl tabular-nums">{value}</strong>
          </div>
        ))}
      </div>
      <section className="panel">
        <h2 className="flex items-center gap-2 font-semibold">
          <Trophy className="text-primary size-5" />
          Weekly leaderboard
        </h2>
        <p className="text-muted-foreground mt-1 mb-5 text-xs">
          {access.ownSeries} Series · {formatShortDate(stats.week)} –{" "}
          {formatShortDate(addDays(stats.week, 6))}
        </p>
        {stats.leaders.length ? (
          <ol className="flex flex-col gap-1">
            {stats.leaders.map((p) => (
              <li
                key={p.roll}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-3 text-sm tabular-nums",
                  p.roll === roll && "bg-secondary text-secondary-foreground",
                )}
              >
                <span className="text-muted-foreground w-6">
                  {/* Equal time shares a rank. */}
                  {stats.leaders.filter((o) => o.minutes > p.minutes).length +
                    1}
                </span>
                <span className="font-medium">
                  {p.roll}
                  {p.roll === roll ? " · You" : ""}
                </span>
                <strong className="ml-auto">{duration(p.minutes)}</strong>
              </li>
            ))}
          </ol>
        ) : (
          <div className="text-muted-foreground flex flex-col items-center gap-3 py-10 text-center text-sm">
            <Timer />
            Finish a focus session to be first this week.
          </div>
        )}
        <p className="text-muted-foreground mt-4 border-t pt-4 text-xs leading-relaxed">
          Your series can see your roll and total completed focus time. Course
          tags stay private. Rankings reset on Saturday in Dhaka.
        </p>
      </section>
    </div>
  );
}
