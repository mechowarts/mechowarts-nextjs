import Link from "next/link";
import { redirect } from "next/navigation";
import { GraduationCap } from "lucide-react";

import ExamActions from "@/components/schedule/exam-actions";
import HeaderActions from "@/components/dashboard/header-actions";
import SchedulePickers from "@/components/schedule/schedule-pickers";
import { Button } from "@/components/ui/button";
import { buildExamViewNow } from "@/lib/schedule/exam";
import { getSchedulePageContext, isArchived } from "@/lib/schedule/page-data";

import { requireStudent } from "@/lib/student-session";

function value(input: string | string[] | undefined) {
  return Array.isArray(input) ? input[0] : input;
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
  if (!context) redirect("/dashboard");

  const {
    access,
    canEdit,
    seriesOptions,
    semesterOptions,
    selectedSeries,
    selectedSemester,
    data,
  } = context;

  if (seriesOptions.length === 0) {
    return (
      <div className="space-y-6">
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

  const seriesPicker =
    seriesOptions.length > 1 || semesterOptions.length > 1 ? (
      <HeaderActions>
        <SchedulePickers
          seriesOptions={seriesOptions}
          selectedSeries={selectedSeries}
          semesterOptions={semesterOptions}
          selectedSemesterId={selectedSemester?.id}
          compact
        />
      </HeaderActions>
    ) : null;

  if (!data || !selectedSemester) {
    return (
      <div className="space-y-6">
        {seriesPicker}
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
              ? "Create a semester in Administration to start scheduling assessments."
              : "Your representative has not set up a semester for this series yet. Check back later."}
          </p>
        </div>
      </div>
    );
  }

  const archived = isArchived(context);

  const visible = {
    ...data,
    classTests:
      canEdit || data.semester.testsPublishedAt
        ? data.classTests
        : data.classTests.filter((t) => t.published),
    finalExams:
      canEdit || data.semester.finalsPublishedAt
        ? data.finalExams
        : data.finalExams.filter((e) => e.published),
  };
  const view = buildExamViewNow(visible);
  return (
    <div className="flex h-full min-w-0 flex-col">
      {seriesPicker}

      {archived ? (
        <div className="border-border bg-muted/40 rounded-lg border px-4 py-3 text-sm">
          <span className="font-semibold">Archived semester.</span>{" "}
          <span className="text-muted-foreground">
            Exams and your saved marks are read only here.{" "}
            <Link
              className="underline underline-offset-2"
              href={{
                pathname: "/dashboard/schedule/exam-schedule",
                query: { series: selectedSeries },
              }}
            >
              Return to the current schedule
            </Link>
          </span>
        </div>
      ) : null}

      <ExamActions
        routineData={{
          ...visible,
          courses: visible.courses.map(
            ({
              id,
              code,
              title,
              type,
              credits,
              labSwitchAfterWeek,
              teachers,
            }) => ({
              id,
              code,
              title,
              type,
              credits,
              labSwitchAfterWeek,
              teachers: teachers.map(
                ({ id, courseId, teacherName, photo, slides }) => ({
                  id,
                  courseId,
                  teacherName,
                  photo,
                  slides: slides
                    ?.filter((slide) =>
                      visible.classTests.some((test) =>
                        test.slideIds?.includes(slide.id),
                      ),
                    )
                    .map((slide) => ({ ...slide, topicKeys: [] })),
                }),
              ),
            }),
          ),
          weeklyMeetings:
            canEdit || data.semester.routinePublishedAt
              ? data.weeklyMeetings
              : [],
          calendarChanges:
            canEdit || data.semester.routinePublishedAt
              ? data.calendarChanges
              : [],
        }}
        initialBoard={value(params.board)}
        key={data.semester.id + ":" + value(params.board)}
        view={view}
        isAdmin={access.isAdmin}
        active={data.semester.state === "active"}
        editorData={canEdit && !archived ? { ...data, results: [] } : null}
        finalMarks={Object.fromEntries(
          visible.finalExams.map((exam) => [exam.id, exam.result ?? null]),
        )}
      />
    </div>
  );
}
