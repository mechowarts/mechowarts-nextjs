import Link from "next/link";
import NoAccess from "@/components/dashboard/no-access";
import { locate } from "@/components/dashboard/places";

import ExamActions from "@/components/schedule/exam-actions";
import EmptyNote from "@/components/shared/empty-note";
import Toolbar from "@/components/shared/toolbar";
import SchedulePickers from "@/components/schedule/schedule-pickers";
import { Button } from "@/components/ui/button";
import { buildExamViewNow } from "@/lib/schedule/exam";
import { getSchedulePageContext, isArchived } from "@/lib/schedule/page-data";

import { requireStudent } from "@/lib/student-session";

function value(input: string | string[] | undefined) {
  return Array.isArray(input) ? input[0] : input;
}

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ searchParams }: Props) {
  const board = value((await searchParams).board) ?? "";
  const path = "/dashboard/schedule/exam-schedule";
  const { tab } = locate(path + (board && "?board=" + board));
  return { title: tab?.label ?? "Timetable" };
}

export default async function ExamSchedulePage({ searchParams }: Props) {
  await requireStudent();
  const params = await searchParams;
  const context = await getSchedulePageContext({
    series: value(params.series),
    semester: value(params.semester),
  });
  if (!context)
    return (
      <div className="px-4.5 py-6 lg:px-7.5">
        <NoAccess title="The calendar is not open to you">
          Sign in with your student account to see it.
        </NoAccess>
      </div>
    );

  const {
    access,
    canEdit,
    readsAll,
    seriesOptions,
    semesterOptions,
    selectedSeries,
    selectedSemester,
    data,
  } = context;

  if (!seriesOptions.length)
    return (
      <div className="px-4.5 lg:px-7.5">
        <EmptyNote
          title="Your series is not set up yet"
          action={
            access.isAdmin && (
              <Button asChild>
                <Link href="/dashboard/admin/roll-access">Add a series</Link>
              </Button>
            )
          }
        >
          Ask the schedule administrator to add your series and choose a
          representative.
        </EmptyNote>
      </div>
    );

  const toolbar = (
    <Toolbar>
      <SchedulePickers
        seriesOptions={seriesOptions}
        selectedSeries={selectedSeries}
        semesterOptions={semesterOptions}
        selectedSemesterId={selectedSemester?.id}
      />
      {data && seriesOptions.length < 2 && semesterOptions.length < 2 && (
        <p className="text-muted-foreground text-sm">
          {selectedSeries} Series · Semester {data.semester.level}
        </p>
      )}
    </Toolbar>
  );

  if (!data || !selectedSemester)
    return (
      <>
        {toolbar}
        <div className="px-4.5 lg:px-7.5">
          <EmptyNote
            title="No semester yet"
            action={
              canEdit && (
                <Button asChild>
                  <Link href="/dashboard/admin/semesters">
                    Set up a semester
                  </Link>
                </Button>
              )
            }
          >
            {canEdit
              ? "Create the semester first, then add its classes and tests."
              : "Your representative has not set up this semester yet."}
          </EmptyNote>
        </div>
      </>
    );

  const archived = isArchived(context);

  const visible = {
    ...data,
    classTests:
      readsAll || data.semester.testsPublishedAt
        ? data.classTests
        : data.classTests.filter((t) => t.published),
    finalExams:
      readsAll || data.semester.finalsPublishedAt
        ? data.finalExams
        : data.finalExams.filter((e) => e.published),
  };
  const view = buildExamViewNow(visible);
  return (
    <div className="flex h-full min-w-0 flex-col">
      {toolbar}

      {archived ? (
        <div className="border-line bg-selected border-b px-4.5 py-3 text-sm lg:px-7.5">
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

      {data.semester.state === "draft" && !canEdit && (
        <p className="border-line bg-selected border-b px-4.5 py-3 text-sm lg:px-7.5">
          <span className="font-semibold">Draft.</span>{" "}
          <span className="text-muted-foreground">
            Students don’t see it. To change it, turn on editing in{" "}
            <Link
              className="underline underline-offset-2"
              href="/dashboard/profile"
            >
              your profile
            </Link>
            .
          </span>
        </p>
      )}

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
            readsAll || data.semester.routinePublishedAt
              ? data.weeklyMeetings
              : [],
          calendarChanges:
            readsAll || data.semester.routinePublishedAt
              ? data.calendarChanges
              : [],
        }}
        key={data.semester.id}
        view={view}
        personal={!access.isAdmin && access.ownSeries === selectedSeries}
        seesAll={readsAll}
        active={data.semester.state === "active"}
        editorData={canEdit && !archived ? { ...data, results: [] } : null}
        finalMarks={Object.fromEntries(
          visible.finalExams.map((exam) => [exam.id, exam.result ?? null]),
        )}
      />
    </div>
  );
}
