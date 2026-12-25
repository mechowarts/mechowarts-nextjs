import Link from "next/link";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { focusStats } from "@/lib/focus/data";
import { duration } from "@/lib/focus/format";
import {
  addDays,
  formatDateLabel,
  formatShortDate,
  todayInDhaka,
} from "@/lib/schedule/dates";
import PageHeader from "@/components/shared/page-header";
import ProgressTrack from "@/components/shared/progress-track";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Focus stats" };
export default async function FocusStatsPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access) return null;
  const roll = access.studentId.slice(8);
  const stats = await focusStats(roll);
  const today = todayInDhaka();
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(stats.week, i);
    return { date, minutes: stats.daily[date] ?? 0 };
  });
  const longest = Math.max(...days.map((day) => day.minutes));
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-10">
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
        actions={
          <Button asChild>
            <Link href="/dashboard/pomodoro">Open the timer</Link>
          </Button>
        }
      />
      <section aria-labelledby="days-title">
        <h2 id="days-title" className="text-section mb-4">
          Day by day
        </h2>
        <ol
          className={cn(
            "border-ink grid grid-cols-7 gap-2 border-b sm:gap-4",
            longest && "h-56",
          )}
        >
          {days.map(({ date, minutes }) => (
            <li
              key={date}
              className="flex min-w-0 flex-col items-center justify-end gap-1.5 text-center text-sm tabular-nums"
            >
              {minutes > 0 && (
                <span className="text-ink font-medium">
                  {duration(minutes)}
                </span>
              )}
              <span
                aria-hidden
                className={cn(
                  "w-full max-w-20 rounded-t-sm border-[1.5px] border-b-0",
                  minutes
                    ? "border-earned bg-earned min-h-1"
                    : "border-dash h-6 border-dashed",
                )}
                style={
                  minutes
                    ? { height: (minutes / longest) * 80 + "%" }
                    : undefined
                }
              />
              <span className="sr-only">
                {formatDateLabel(date)}
                {!minutes && ", no focus time"}
              </span>
            </li>
          ))}
        </ol>
        <div
          aria-hidden
          className="mt-2 grid grid-cols-7 gap-2 text-center text-sm sm:gap-4"
        >
          {days.map(({ date }) => (
            <span
              key={date}
              className={
                date === today
                  ? "text-ink font-semibold"
                  : "text-muted-foreground"
              }
            >
              {date === today ? "Today" : formatDateLabel(date).split(", ")[0]}
            </span>
          ))}
        </div>
      </section>
      <section data-guide="by-course">
        <h2 className="text-section mb-2">Time by course</h2>
        {stats.courses.length ? (
          <ul className="border-line divide-line divide-y border-y tabular-nums">
            {stats.courses.map(({ name, minutes }) => (
              <li key={name} className="flex flex-col gap-2 py-3 text-base">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="min-w-0 wrap-anywhere">{name}</span>
                  <span className="shrink-0 text-sm">{duration(minutes)}</span>
                </span>
                <ProgressTrack plain done={minutes} total={stats.minutes} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground border-line border-y py-4 text-base">
            Choose a course on the timer and its time is counted here.
          </p>
        )}
      </section>
    </div>
  );
}
