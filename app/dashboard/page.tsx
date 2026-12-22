import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Timer,
  CalendarCheck,
  BookOpen,
  ClipboardCheck,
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
  const metrics = [
    {
      label: "Today’s schedule",
      value: agenda.length,
      detail: "Classes and assessments",
      Icon: CalendarDays,
    },
    {
      label: "Attendance",
      value: rate(attendance.rate),
      detail:
        attendance.attended +
        " of " +
        attendance.recorded +
        " classes attended",
      Icon: CalendarCheck,
    },
    {
      label: "Study time today",
      value: duration(focus.today),
      detail: duration(focus.minutes) + " this week",
      Icon: Timer,
    },
    {
      label: "Courses",
      value: courses.length,
      detail: data ? "Semester " + data.semester.level : "No active semester",
      Icon: BookOpen,
    },
  ];
  return (
    <div className="@container mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-5 text-sm wrap-anywhere">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-xs">
            {formatDateLabel(today)} · {access.ownSeries} Series
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Welcome back, {profile?.fullName.split(" ")[0] || roll}
          </h1>
        </div>
        <Button asChild>
          <Link href="/dashboard/pomodoro">
            <Timer />
            Start studying
          </Link>
        </Button>
      </header>
      <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
        {metrics.map(({ label, value, detail, Icon }) => (
          <section
            key={label}
            className="bg-card flex flex-col gap-2 rounded-xl border p-4"
          >
            <div className="flex items-center justify-between gap-1 text-xs font-medium">
              <span>{label}</span>
              <Icon className="text-primary size-4 shrink-0" />
            </div>
            <strong className="text-2xl tracking-tight tabular-nums">
              {value}
            </strong>
            <span className="text-muted-foreground text-xs">{detail}</span>
          </section>
        ))}
      </div>
      <div className="grid grid-cols-1 items-start gap-4 @4xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 grid-cols-1 gap-4">
          <section className="bg-card min-w-0 rounded-xl border p-4 @lg:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">Today’s schedule</h2>
              <Link
                className="text-primary flex items-center gap-1 text-xs font-medium hover:underline"
                href={calendar + today}
              >
                Calendar <ArrowUpRight className="size-4" />
              </Link>
            </div>
            {agenda.length ? (
              agenda.map((e) => (
                <Link
                  href={calendar + today + "&view=day"}
                  key={e.id}
                  className="hover:bg-muted flex items-start gap-3 border-t py-4"
                >
                  <time className="text-muted-foreground w-16 shrink-0 text-xs tabular-nums">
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
              <p className="text-muted-foreground border-t py-6">
                {!data
                  ? "Your schedule will appear when your semester starts."
                  : !data.semester.routinePublishedAt
                    ? "Your timetable hasn’t been published yet."
                    : "No classes or assessments today."}
              </p>
            )}
          </section>
          <section className="bg-card min-w-0 rounded-xl border p-4 @lg:p-5">
            <h2 className="mb-4 text-base font-semibold">
              Attendance by course
            </h2>
            {courses.map((c) => (
              <Link
                key={c.id}
                href={
                  "/dashboard/" +
                  (c.type === "lab" ? "sessionals" : "theories") +
                  "?course=" +
                  encodeURIComponent(c.code)
                }
                className="hover:bg-muted flex items-center gap-4 border-t py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{c.code}</p>
                  <p className="text-muted-foreground truncate text-xs">
                    {c.title}
                  </p>
                </div>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {c.stats.attended}/{c.stats.recorded}
                </span>
                <div className="bg-muted hidden h-1.5 w-20 overflow-hidden rounded-full @lg:block">
                  <div
                    className="bg-primary h-full"
                    style={{ width: rate(c.stats.rate ?? 0) }}
                  />
                </div>
                <strong className="w-12 text-right tabular-nums">
                  {rate(c.stats.rate)}
                </strong>
              </Link>
            ))}
            {!courses.length && (
              <p className="text-muted-foreground">No courses assigned yet.</p>
            )}
          </section>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4">
          <section className="bg-card min-w-0 rounded-xl border p-4 @lg:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">Weekly focus</h2>
              <Link
                href="/dashboard/pomodoro/stats"
                className="text-primary inline-flex items-center gap-1 text-xs"
              >
                Leaderboard <ArrowUpRight className="size-4" />
              </Link>
            </div>
            <p className="text-muted-foreground mt-1 text-xs">
              {duration(focus.minutes)} · {focus.count} completed sessions
            </p>
            <div className="mt-5 grid grid-cols-7 gap-1">
              {["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].map(
                (day, i) => {
                  const date = addDays(focus.week, i);
                  const minutes = focus.daily[date] ?? 0;
                  return (
                    <div
                      key={day}
                      className="flex min-w-0 flex-col items-center justify-end gap-2 text-center text-[11px]"
                    >
                      <span>{minutes ? duration(minutes) : "–"}</span>
                      <div className="bg-muted flex h-24 w-5 items-end overflow-hidden rounded-md">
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
          </section>
          <section className="bg-card min-w-0 rounded-xl border p-4 @lg:p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
              <ClipboardCheck className="text-primary size-4" />
              Upcoming assessments
            </h2>
            {upcoming.length ? (
              upcoming.map((e) => (
                <Link
                  key={e.id}
                  href={calendar + e.date}
                  className="hover:bg-muted flex items-center gap-3 border-t py-3"
                >
                  <span className="bg-secondary text-secondary-foreground rounded-lg p-2 text-xs font-semibold">
                    {formatShortDate(e.date)}
                  </span>
                  <div>
                    <p className="font-medium">
                      {e.code} · {e.kind}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {[formatTime12(e.time), e.room]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-muted-foreground">
                No upcoming assessments scheduled.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
