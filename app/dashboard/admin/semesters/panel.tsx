import PageHeader from "@/components/shared/page-header";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import NoAccess from "@/components/dashboard/no-access";
import { getScheduleDb } from "@/db";
import { teachers, curriculum } from "@/db/schema";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { getSchedulePageContext } from "@/lib/schedule/page-data";
import SchedulePickers from "@/components/schedule/schedule-pickers";
import NewSemesterButton from "@/components/schedule/new-semester-button";
import SemesterSetup from "@/components/schedule/semester-setup";

export const metadata = { title: "Semesters" };

export default async function SemesterPage({
  searchParams,
}: {
  searchParams: Promise<{ series?: string; semester?: string }>;
}) {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access?.editableSeries.length)
    return access?.isAdmin ? (
      <NoAccess
        title="Add a series first"
        href="/dashboard/admin/roll-access"
        link="Go to Users"
      >
        Semesters belong to a series, and there is none yet.
      </NoAccess>
    ) : (
      <NoAccess />
    );
  const { series, semester } = await searchParams;
  const selectedSeries =
    series && access.editableSeries.includes(series)
      ? series
      : access.editableSeries.includes(access.ownSeries)
        ? access.ownSeries
        : access.editableSeries[0];
  const db = getScheduleDb();
  const [context, directory, electives] = await Promise.all([
    getSchedulePageContext({ series: selectedSeries, semester }, access),
    db
      .select({
        name: teachers.name,
        fullName: teachers.fullName,
        version: teachers.version,
      })
      .from(teachers)
      .orderBy(asc(teachers.name)),
    db
      .select({
        level: curriculum.level,
        code: curriculum.code,
        title: curriculum.title,
      })
      .from(curriculum)
      .where(eq(curriculum.elective, true))
      .orderBy(asc(curriculum.code)),
  ]);
  if (!context?.canEdit) return <NoAccess />;
  const { data, semesterOptions, seriesOptions } = context;
  const query = new URLSearchParams({
    series: selectedSeries,
    semester: data?.semester.id ?? "",
  });
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      <PageHeader
        title={
          selectedSeries +
          " Series" +
          (data ? ", semester " + data.semester.level : "")
        }
        detail={
          data
            ? undefined
            : "Create a semester to load its courses and syllabuses."
        }
        actions={
          <>
            <SchedulePickers
              seriesOptions={seriesOptions.filter((s) =>
                access.editableSeries.includes(s.code),
              )}
              selectedSeries={selectedSeries}
              semesterOptions={semesterOptions}
              selectedSemesterId={data?.semester.id ?? null}
            />
            <NewSemesterButton
              key={selectedSeries}
              seriesCode={selectedSeries}
              electives={electives}
            />
          </>
        }
      />
      {data ? (
        <SemesterSetup
          key={data.semester.id}
          data={data}
          seriesCode={selectedSeries}
          directory={directory}
        >
          <Button asChild variant="outline">
            <Link href={"/dashboard/schedule/exam-schedule?" + query}>
              Open timetable
            </Link>
          </Button>
        </SemesterSetup>
      ) : (
        <EmptyNote title="No semester yet">
          Choose New semester to start from the curriculum.
        </EmptyNote>
      )}
    </div>
  );
}
