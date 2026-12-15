import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

import ClassRoutineActions from "@/components/schedule/class-routine-actions";
import NewSemesterButton from "@/components/schedule/new-semester-button";
import RoutineGrid from "@/components/schedule/routine-grid";
import ScheduleHeader from "@/components/schedule/schedule-header";
import SectionLocked from "@/components/schedule/section-locked";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  addDays,
  formatWeekRange,
  todayInDhaka,
  weekStartFor,
} from "@/lib/schedule/dates";
import {
  defaultWeekStart,
  getSchedulePageContext,
  isArchived,
} from "@/lib/schedule/page-data";
import {
  buildWeekEntries,
  getTeachingWeekSummary,
} from "@/lib/schedule/routine";
import { requireStudent } from "@/lib/student-session";

function value(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ClassRoutinePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStudent();
  const params = await searchParams;
  const context = await getSchedulePageContext({
    series: value(params.series),
    semester: value(params.semester),
  });
  if (!context) redirect("/sign-in");

  const {
    access,
    canEdit,
    seriesOptions,
    selectedSeries,
    selectedSeriesLabel,
    semesterOptions,
    selectedSemester,
    data,
  } = context;

  if (seriesOptions.length === 0) {
    return (
      <div className="space-y-6">
        <ScheduleHeader
          page="class-routine"
          title="Class Routine"
          seriesOptions={seriesOptions}
          selectedSeries={selectedSeries}
          selectedSeriesLabel={selectedSeriesLabel}
          semesterOptions={semesterOptions}
          selectedSemesterId={null}
          canEdit={canEdit}
          isAdmin={access.isAdmin}
        />
        <div className="border-border bg-card rounded-xl border p-8 text-center">
          <h2 className="text-foreground text-lg font-semibold">
            Your series is not configured yet
          </h2>
          <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
            No schedule series is available for this account. Ask the schedule
            administrator to add your series and assign a representative.
          </p>
          {access.isAdmin ? (
            <Button asChild className="mt-4">
              <Link href="/dashboard/admin">Open administration</Link>
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  if (!data || !selectedSemester) {
    return (
      <div className="space-y-6">
        <ScheduleHeader
          page="class-routine"
          title="Class Routine"
          seriesOptions={seriesOptions}
          selectedSeries={selectedSeries}
          selectedSeriesLabel={selectedSeriesLabel}
          semesterOptions={semesterOptions}
          selectedSemesterId={null}
          canEdit={canEdit}
          isAdmin={access.isAdmin}
        />
        <div className="border-border bg-card rounded-xl border p-8 text-center">
          <CalendarDays
            className="text-muted-foreground mx-auto h-6 w-6"
            aria-hidden="true"
          />
          <h2 className="text-foreground mt-3 text-lg font-semibold">
            No semester published yet
          </h2>
          <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
            {canEdit
              ? "Create a draft semester, add the routine entries, then publish the routine for students in this series."
              : "Your representative has not set up a semester for this series yet. Check back later."}
          </p>
          {canEdit ? (
            <div className="mt-4 flex justify-center">
              <NewSemesterButton seriesCode={selectedSeries} />
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  const weekStart = defaultWeekStart(data, value(params.week));
  const entries = buildWeekEntries(weekStart, data);
  const summary = getTeachingWeekSummary(data, weekStart);
  const today = todayInDhaka();
  const archived = isArchived(context);
  const showGrid = Boolean(data.semester.routinePublishedAt) || canEdit;

  const buildHref = (week: string) => {
    const search = new URLSearchParams();
    search.set("series", selectedSeries);
    search.set("semester", data.semester.id);
    search.set("week", week);
    return `/dashboard/schedule/class-routine?${search.toString()}`;
  };

  return (
    <div className="space-y-6">
      <ScheduleHeader
        page="class-routine"
        title="Class Routine"
        subtitle={`${data.semester.level} · ${data.semester.academicSession}`}
        seriesOptions={seriesOptions}
        selectedSeries={selectedSeries}
        selectedSeriesLabel={selectedSeriesLabel}
        semesterOptions={semesterOptions}
        selectedSemesterId={data.semester.id}
        canEdit={canEdit}
        isAdmin={access.isAdmin}
      />

      {archived ? (
        <div className="border-border bg-muted/40 rounded-lg border px-4 py-3 text-sm">
          <span className="font-semibold">Archived semester.</span>{" "}
          <span className="text-muted-foreground">
            This routine is read only. Switch to the active semester to make
            changes.
          </span>
        </div>
      ) : null}

      {canEdit && !archived ? (
        <ClassRoutineActions data={data} seriesCode={selectedSeries} />
      ) : null}

      {showGrid ? (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link
                  href={buildHref(addDays(weekStart, -7))}
                  aria-label="Previous week"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href={buildHref(weekStartFor(today))}>Today</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link
                  href={buildHref(addDays(weekStart, 7))}
                  aria-label="Next week"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-secondary text-secondary-foreground px-2 py-1">
                {formatWeekRange(weekStart)}
              </Badge>
              {summary.isTeachingWeek ? (
                <Badge className="bg-primary/15 text-foreground px-2 py-1">
                  Teaching week {summary.teachingWeekOrdinal} of{" "}
                  {summary.targetTeachingWeeks}
                </Badge>
              ) : (
                <Badge className="bg-muted text-muted-foreground px-2 py-1">
                  Week {summary.weekIndex} · no classes
                </Badge>
              )}
            </div>
          </div>

          <RoutineGrid weekStart={weekStart} entries={entries} today={today} />

          <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
            <p>
              {summary.teachingWeeksCounted} teaching week
              {summary.teachingWeeksCounted === 1 ? "" : "s"} counted toward the{" "}
              {summary.targetTeachingWeeks} week target.
            </p>
            <p>
              {data.semester.routinePublishedAt
                ? `Published ${new Intl.DateTimeFormat("en-GB", {
                    timeZone: "Asia/Dhaka",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(data.semester.routinePublishedAt))}`
                : "Not published yet"}
            </p>
          </div>
        </>
      ) : (
        <SectionLocked section="routine" canEdit={false} />
      )}
    </div>
  );
}
