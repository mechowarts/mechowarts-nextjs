import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Timer,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { getSemesterOptions, loadSemesterData } from "@/lib/schedule/queries";
import { overview } from "@/lib/schedule/overview";
import {
  todayInDhaka,
  formatDateLabel,
  formatShortDate,
  formatTime12,
  addDays,
} from "@/lib/schedule/dates";
import { focusStats } from "@/lib/focus/data";
import { duration } from "@/lib/focus/format";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function DashboardPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access) return null;
  const profile = (await getStudentSession())?.profile;
  const roll = access.studentId.slice(8);
  const today = todayInDhaka();
  const [data, focus] = await Promise.all([
    (async () => {
      if (!access.ownSeriesConfigured) return null;
      const term = (await getSemesterOptions(access.ownSeries, false)).find(
        (s) => s.state === "active",
      );
      return term ? loadSemesterData(term, access.studentId, true, true) : null;
    })(),
    focusStats(roll),
  ]);
  const { group, agenda, attendance, courses, upcoming } = overview(
    data,
    roll,
    today,
  );
  const calendar =
    "/dashboard/schedule/class-routine?group=" + group + "&week=";
  const rate = (r: number | null) =>
    r === null ? "—" : Math.round(r * 100) + "%";
  const max = Math.max(1, ...Object.values(focus.daily));

  return (
    <div className="@container mx-auto flex max-w-7xl flex-col gap-5 text-sm wrap-anywhere">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-xs font-medium">
            {formatDateLabel(today)} · {access.ownSeries} Series
            {data && " · Semester " + data.semester.level}
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
            Welcome back, {profile?.fullName.split(" ")[0] || roll}
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/pomodoro">
            <Timer data-icon="inline-start" />
            Start studying
          </Link>
        </Button>
      </header>
      <div className="grid items-start gap-5 @4xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
        <div className="panel min-w-0">
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">
                Today’s schedule{" "}
                <span className="text-muted-foreground ml-1 text-sm font-normal">
                  {agenda.length}
                </span>
              </h2>
              <Link className="section-link" href={calendar + today}>
                <CalendarDays aria-hidden className="size-4" />
                Calendar
              </Link>
            </div>
            {agenda.length ? (
              agenda.map((e) => (
                <Link
                  href={calendar + today + "&view=day"}
                  key={e.id}
                  className="hover:bg-secondary/50 flex items-start gap-3 border-t py-4"
                >
                  <time className="text-muted-foreground w-20 shrink-0 text-xs tabular-nums">
                    {formatTime12(e.time)}
                  </time>
                  <div className="border-primary min-w-0 flex-1 border-l-2 pl-3">
                    <p className="text-primary text-xs font-semibold">
                      {e.code} · {e.kind}
                    </p>
                    <p className="mt-1 font-medium">{e.title}</p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {[e.teacher, e.room].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-muted-foreground border-t pt-4">
                {!data
                  ? "Your schedule will appear when your semester starts."
                  : !data.semester.routinePublishedAt
                    ? "Your timetable hasn’t been published yet."
                    : "No classes or assessments today."}
              </p>
            )}
          </section>
          <section className="mt-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">Upcoming assessments</h2>
              <Link
                className="section-link"
                href="/dashboard/schedule/exam-schedule?board=test"
              >
                Class tests <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            {upcoming.length ? (
              upcoming.map((e) => (
                <Link
                  key={e.id}
                  href={calendar + e.date + "&view=day"}
                  className="hover:bg-secondary/50 group flex items-center gap-3 border-t py-3 last:pb-0"
                >
                  <time
                    dateTime={e.date}
                    className="text-secondary-foreground bg-secondary w-14 shrink-0 rounded-md py-2.5 text-center text-xs font-semibold tabular-nums"
                  >
                    {formatShortDate(e.date)}
                  </time>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {e.code} <span className="font-normal">· {e.kind}</span>
                    </p>
                    <p className="text-muted-foreground mt-1 text-xs tabular-nums">
                      {[formatTime12(e.time), e.room]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <ChevronRight
                    className="text-muted-foreground group-hover:text-primary size-4"
                    aria-hidden
                  />
                </Link>
              ))
            ) : (
              <p className="text-muted-foreground border-t pt-4">
                No upcoming assessments scheduled.
              </p>
            )}
          </section>
        </div>
        <section className="panel min-w-0 @4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Study time</h2>
            <Link className="section-link" href="/dashboard/pomodoro/stats">
              Leaderboard <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-6 border-t pt-4 tabular-nums">
            {[
              [duration(focus.today), "Today"],
              [duration(focus.minutes), "This week"],
              [focus.count, "Sessions"],
            ].map(([n, label]) => (
              <div key={label}>
                <p className="text-muted-foreground text-xs">{label}</p>
                <p className="mt-1 text-xl font-semibold">{n}</p>
              </div>
            ))}
          </div>
          {focus.count ? (
            <div className="mt-5 grid grid-cols-7 gap-1">
              {["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].map(
                (day, i) => {
                  const date = addDays(focus.week, i);
                  const minutes = focus.daily[date] ?? 0;
                  return (
                    <div
                      key={day}
                      className="flex min-w-0 flex-col items-center justify-end gap-2 text-center text-xs"
                    >
                      <span>{minutes ? duration(minutes) : "–"}</span>
                      <div className="bg-muted flex h-16 w-4 items-end overflow-hidden rounded-md">
                        <div
                          className={cn(
                            "bg-primary w-full rounded-md",
                            date !== today && "opacity-60",
                          )}
                          style={{ height: (100 * minutes) / max + "%" }}
                        />
                      </div>
                      <span
                        className={cn(
                          date === today && "text-primary font-bold",
                        )}
                      >
                        {day}
                      </span>
                    </div>
                  );
                },
              )}
            </div>
          ) : (
            <p className="text-muted-foreground mt-4 border-t pt-4 text-sm leading-relaxed">
              Finish a focus session to see your weekly chart.{" "}
              <Link
                href="/dashboard/pomodoro"
                className="text-primary font-medium hover:underline"
              >
                Open timer
              </Link>
            </p>
          )}
          <nav
            aria-label="Schedule shortcuts"
            className="mt-5 flex flex-col border-t pt-3"
          >
            {(
              [
                ["classes", "Weekly timetable"],
                ["final", "Semester exams"],
                ["lab-finals", "Lab finals"],
              ] as const
            ).map(([board, name]) => (
              <Link
                key={board}
                className="hover:text-primary flex min-h-11 items-center justify-between gap-3 font-medium"
                href={"/dashboard/schedule/exam-schedule?board=" + board}
              >
                {name}
                <ArrowRight
                  className="text-muted-foreground size-4"
                  aria-hidden
                />
              </Link>
            ))}
          </nav>
        </section>
        <section className="panel min-w-0 @4xl:col-start-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold">Attendance by course</h2>
              <p className="text-muted-foreground mt-1 text-xs">
                {attendance.attended} of {attendance.recorded} classes attended
                · {courses.length} courses
              </p>
            </div>
            <strong className="text-primary text-xl font-semibold tabular-nums">
              {rate(attendance.rate)}
            </strong>
          </div>
          {courses.map((c) => (
            <Link
              key={c.id}
              href={
                "/dashboard/" +
                (c.type === "lab" ? "sessionals" : "theories") +
                "?course=" +
                encodeURIComponent(c.code)
              }
              className="hover:bg-secondary/50 flex items-center gap-3 border-t py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{c.code}</p>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {c.title}
                </p>
              </div>
              <span className="text-muted-foreground text-xs tabular-nums">
                {c.stats.attended}/{c.stats.recorded}
              </span>
              <div className="bg-muted hidden h-1.5 w-20 overflow-hidden rounded-md @4xl:block">
                <div
                  className="bg-primary h-full"
                  style={{ width: rate(c.stats.rate ?? 0) }}
                />
              </div>
              <strong className="w-11 text-right tabular-nums">
                {rate(c.stats.rate)}
              </strong>
            </Link>
          ))}
          {!courses.length && (
            <p className="text-muted-foreground">No courses assigned yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
