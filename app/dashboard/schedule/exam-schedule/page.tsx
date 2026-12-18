import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarX, ClipboardList, GraduationCap, Info } from "lucide-react";

import Countdown from "@/components/schedule/countdown";
import ExamActions from "@/components/schedule/exam-actions";
import ResultEntry from "@/components/schedule/result-entry";
import ScheduleHeader from "@/components/schedule/schedule-header";
import SectionLocked from "@/components/schedule/section-locked";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buildExamViewNow } from "@/lib/schedule/exam";
import { getSchedulePageContext, isArchived } from "@/lib/schedule/page-data";
import type {
  AssessmentItemView,
  MarksCourseGroup,
  TestItemView,
} from "@/lib/schedule/types";
import { requireStudent } from "@/lib/student-session";

function value(input: string | string[] | undefined) {
  return Array.isArray(input) ? input[0] : input;
}

function AssessmentRow({
  item,
  serverNowMs,
}: {
  item: AssessmentItemView;
  serverNowMs: number;
}) {
  return (
    <li className="border-border bg-card flex flex-wrap items-start justify-between gap-3 rounded-lg border p-4 shadow-sm">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-foreground font-semibold">
            {item.courseCode}
          </span>
          <Badge
            className={
              item.kind === "final"
                ? "bg-primary/15 text-foreground px-2 py-1"
                : "bg-secondary text-secondary-foreground px-2 py-1"
            }
          >
            {item.kind === "final" ? "Final" : "Class test"}
          </Badge>
        </div>
        <p className="text-foreground mt-1 text-sm font-medium">
          {item.courseTitle}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">
          {item.dateLabel} · {item.timeLabel}
          {item.room ? ` · Room ${item.room}` : ""}
          {item.teacherName ? ` · ${item.teacherName}` : ""}
        </p>
        {item.details ? (
          <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">
            {item.details}
          </p>
        ) : null}
      </div>
      <Countdown
        startMs={item.startMs}
        endMs={item.endMs}
        serverNowMs={serverNowMs}
      />
    </li>
  );
}

function averageText(group: MarksCourseGroup) {
  const average = group.average;
  if (average.status === "none") return "No active class tests.";
  if (average.status === "not_enough") {
    const remaining = average.neededForProvisional - average.recordedCount;
    return `${remaining} more result${remaining === 1 ? "" : "s"} needed for a provisional average.`;
  }
  if (average.status === "incomplete") {
    return `${average.recordedCount} of ${average.activeCount} tests recorded.`;
  }
  if (average.status === "provisional") {
    return `Provisional best three: ${average.displayAverage} (${average.recordedCount} of ${average.activeCount} recorded).`;
  }
  if (average.counted === 3) {
    return `Final best three: ${average.displayAverage} (${average.recordedCount} recorded).`;
  }
  return `Final average: ${average.displayAverage} (${average.counted} test${
    average.counted === 1 ? "" : "s"
  } counted).`;
}

function TestMeta({ test }: { test: TestItemView }) {
  return (
    <p className="text-muted-foreground text-xs">
      {test.state === "planned" && test.plannedDay && (
        <strong>{test.plannedDay} · </strong>
      )}
      {test.teacherName} · Slot {test.slotNumber}
      {test.confirmedDate && test.dateLabel
        ? ` · ${test.dateLabel}${test.timeLabel ? ` · ${test.timeLabel}` : ""}`
        : test.plannedWeek
          ? ` · Teaching week ${test.plannedWeek}`
          : " · Teaching week not set"}
      {test.room ? ` · Room ${test.room}` : ""}
    </p>
  );
}

export default async function ExamSchedulePage({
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
          page="exam-schedule"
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
          page="exam-schedule"
          seriesOptions={seriesOptions}
          selectedSeries={selectedSeries}
          selectedSeriesLabel={selectedSeriesLabel}
          semesterOptions={semesterOptions}
          selectedSemesterId={null}
          canEdit={canEdit}
          isAdmin={access.isAdmin}
        />
        <div className="border-border bg-card rounded-xl border p-8 text-center">
          <GraduationCap
            className="text-muted-foreground mx-auto h-6 w-6"
            aria-hidden="true"
          />
          <h2 className="text-foreground mt-3 text-lg font-semibold">
            No exam schedule yet
          </h2>
          <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
            {canEdit
              ? "Create a semester and publish the class tests and finals so students can see assessment dates."
              : "Your representative has not set up a semester for this series yet. Check back later."}
          </p>
        </div>
      </div>
    );
  }

  const archived = isArchived(context);
  const view = buildExamViewNow(data);
  const testsVisible = Boolean(data.semester.testsPublishedAt) || canEdit;
  const finalsVisible = Boolean(data.semester.finalsPublishedAt) || canEdit;

  const visibleUpcoming = view.upcoming.filter((item) =>
    item.kind === "final" ? finalsVisible : testsVisible,
  );
  const visiblePast = view.past.filter((item) =>
    item.kind === "final" ? finalsVisible : testsVisible,
  );

  return (
    <div className="space-y-6">
      <ScheduleHeader
        page="exam-schedule"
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
            Exams and your saved marks are read only here. Switch to the active
            semester to enter new results.
          </span>
        </div>
      ) : null}

      {canEdit && !archived ? (
        <ExamActions
          key={data.semester.id}
          data={data}
          seriesCode={selectedSeries}
        />
      ) : null}

      {!finalsVisible || !testsVisible ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {!finalsVisible ? (
            <SectionLocked section="finals" canEdit={false} />
          ) : null}
          {!testsVisible ? (
            <SectionLocked section="class tests" canEdit={false} />
          ) : null}
        </div>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="text-primary h-4 w-4" aria-hidden="true" />
          <h2 className="text-foreground text-lg font-semibold">
            Upcoming assessments
          </h2>
          <Badge className="bg-secondary text-secondary-foreground px-2 py-1">
            {visibleUpcoming.length}
          </Badge>
        </div>
        {visibleUpcoming.length === 0 ? (
          <p className="text-muted-foreground border-border rounded-lg border border-dashed p-5 text-sm">
            No confirmed assessments are coming up. Tentative class tests appear
            below.
          </p>
        ) : (
          <ul className="space-y-3">
            {visibleUpcoming.map((item) => (
              <AssessmentRow
                key={`${item.kind}:${item.id}`}
                item={item}
                serverNowMs={view.serverNowMs}
              />
            ))}
          </ul>
        )}
        <p className="text-muted-foreground text-xs">
          Countdowns use Asia/Dhaka time. A final moves to the past section
          after its end time.
        </p>
      </section>

      {testsVisible && view.tentativeGroups.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Info className="text-primary h-4 w-4" aria-hidden="true" />
            <h2 className="text-foreground text-lg font-semibold">
              Tentative class tests
            </h2>
          </div>
          <p className="text-muted-foreground text-sm">
            These tests do not have an exact date yet, so no countdown is shown.
            Dates appear here once the representative confirms them.
          </p>
          <div className="space-y-3">
            {view.tentativeGroups.map((group) => (
              <div
                key={group.week ?? "unset"}
                className="border-border bg-card rounded-lg border p-4"
              >
                <p className="text-foreground text-sm font-semibold">
                  {group.label}
                </p>
                <ul className="mt-2 space-y-2">
                  {group.tests.map((test) => (
                    <li
                      key={test.id}
                      className="border-border border-t pt-2 first:border-t-0 first:pt-0"
                    >
                      <p className="text-foreground text-sm font-medium">
                        {test.courseCode} · {test.courseTitle}
                      </p>
                      <TestMeta test={test} />
                      {test.topics ? (
                        <p className="text-muted-foreground mt-1 text-xs">
                          {test.topics}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {testsVisible && view.cancelledTests.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <CalendarX
              className="text-destructive h-4 w-4"
              aria-hidden="true"
            />
            <h2 className="text-foreground text-lg font-semibold">
              Cancelled class tests
            </h2>
          </div>
          <ul className="space-y-2">
            {view.cancelledTests.map((test) => (
              <li
                key={test.id}
                className="border-destructive/30 bg-destructive/5 rounded-lg border p-4"
              >
                <p className="text-foreground text-sm font-semibold">
                  {test.courseCode} · {test.courseTitle}
                </p>
                <TestMeta test={test} />
                <p className="text-destructive mt-1 text-xs font-medium">
                  {test.cancellationNotice ?? "This class test was cancelled."}
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Cancelled tests do not count toward the course average. Saved
                  results remain stored.
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {visiblePast.length > 0 ? (
        <details className="border-border bg-card group rounded-xl border">
          <summary className="text-foreground flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-semibold">
            Past assessments ({visiblePast.length})
          </summary>
          <ul className="space-y-2 px-4 pb-4">
            {visiblePast.map((item) => (
              <li
                key={`${item.kind}:${item.id}`}
                className="border-border flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm first:border-t-0 first:pt-0"
              >
                <div>
                  <p className="text-foreground font-medium">
                    {item.courseCode} · {item.courseTitle}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {item.kind === "final" ? "Final" : "Class test"} ·{" "}
                    {item.dateLabel} · {item.timeLabel}
                    {item.room ? ` · ${item.room}` : ""}
                  </p>
                </div>
                <span className="text-muted-foreground text-xs">Ended</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-foreground text-lg font-semibold">Marks</h2>
        {access.isAdmin ? (
          <p className="text-muted-foreground border-border rounded-lg border border-dashed p-5 text-sm">
            Administrator accounts cannot read or change student results. Sign
            in as a student account to enter marks.
          </p>
        ) : !testsVisible ? (
          <SectionLocked section="class tests" canEdit={false} />
        ) : view.markGroups.length === 0 ? (
          <p className="text-muted-foreground border-border rounded-lg border border-dashed p-5 text-sm">
            No class tests have been set up for this semester yet.
          </p>
        ) : (
          <div className="space-y-4">
            {view.markGroups.map((group) => (
              <div
                key={group.courseId}
                className="border-border bg-card rounded-xl border p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-foreground font-semibold">
                      {group.courseCode} · {group.courseTitle}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {averageText(group)}
                    </p>
                  </div>
                  {group.average.displayAverage ? (
                    <div className="text-right">
                      <p className="text-foreground text-lg font-semibold">
                        {group.average.displayAverage}
                      </p>
                      <p className="text-muted-foreground text-[11px] tracking-wide uppercase">
                        {group.average.status === "final"
                          ? "Final average"
                          : "Provisional"}
                      </p>
                    </div>
                  ) : null}
                </div>

                <ul className="mt-3 space-y-3">
                  {group.tests.map((test) => (
                    <li
                      key={test.id}
                      className="border-border border-t pt-3 first:border-t-0 first:pt-0"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-foreground text-sm font-medium">
                            {test.teacherName} · Slot {test.slotNumber}
                          </p>
                          <TestMeta test={test} />
                          {test.topics ? (
                            <p className="text-muted-foreground mt-1 text-xs">
                              {test.topics}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      {!archived && test.state !== "cancelled" ? (
                        <div className="mt-2">
                          <ResultEntry
                            classTestId={test.id}
                            result={test.result}
                          />
                        </div>
                      ) : test.result ? (
                        <p className="text-muted-foreground mt-2 text-xs">
                          Saved result:{" "}
                          {test.result.state === "absent"
                            ? "Absent (0)"
                            : `${((test.result.scoreCents ?? 0) / 100).toFixed(2)}`}
                        </p>
                      ) : (
                        <p className="text-muted-foreground mt-2 text-xs">
                          No result saved.
                        </p>
                      )}
                    </li>
                  ))}
                </ul>

                {group.cancelledTests.length > 0 ? (
                  <div className="border-destructive/20 mt-3 space-y-1 border-t pt-3">
                    {group.cancelledTests.map((test) => (
                      <p key={test.id} className="text-destructive text-xs">
                        {test.teacherName} · Slot {test.slotNumber} cancelled.{" "}
                        {test.cancellationNotice ?? ""}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
        <p className="text-muted-foreground text-xs">
          A missing result is unknown and is not counted as zero. Absent counts
          as zero. Only the displayed average is rounded to two decimal places.
        </p>
      </section>
    </div>
  );
}
