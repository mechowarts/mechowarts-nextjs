import NoAccess from "@/components/dashboard/no-access";
import { locate } from "@/components/dashboard/places";

import ExamActions from "@/components/schedule/exam-actions";
import NoSemester from "@/components/schedule/no-semester";
import SemesterNote from "@/components/schedule/semester-note";
import Toolbar from "@/components/shared/toolbar";
import SchedulePickers from "@/components/schedule/schedule-pickers";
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

  const isAdmin = access.isAdmin || !!access.readsAll;
  const empty = (
    <NoSemester series={selectedSeries} canEdit={canEdit} isAdmin={isAdmin} />
  );
  if (!seriesOptions.length) return empty;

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
        {empty}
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

      <SemesterNote
        semester={data.semester}
        empty={!data.weeklyMeetings.length}
        canEdit={canEdit}
        hasCurrent={semesterOptions.some(({ state }) => state === "active")}
      />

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
                ({ id, courseId, teacherName, shortName, photo, slides }) => ({
                  id,
                  courseId,
                  teacherName,
                  shortName,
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
