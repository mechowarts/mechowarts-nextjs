import HeaderActions from "@/components/dashboard/header-actions";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getScheduleDb } from "@/db";
import { teachers, curriculum } from "@/db/schema";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { getSchedulePageContext } from "@/lib/schedule/page-data";
import SchedulePickers from "@/components/schedule/schedule-pickers";
import NewSemesterButton from "@/components/schedule/new-semester-button";
import SemesterSetup from "@/components/schedule/semester-setup";

export default async function SemesterPage({
  searchParams,
}: {
  searchParams: Promise<{ series?: string; semester?: string }>;
}) {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access?.editableSeries.length)
    redirect(access?.isAdmin ? "/dashboard/admin" : "/dashboard");
  const { series, semester } = await searchParams;
  const selectedSeries =
    series && access.editableSeries.includes(series)
      ? series
      : access.editableSeries.includes(access.ownSeries)
        ? access.ownSeries
        : access.editableSeries[0];
  const db = getScheduleDb();
  const [context, directory, electives] = await Promise.all([
    getSchedulePageContext({ series: selectedSeries, semester }),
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
  if (!context?.canEdit) redirect("/dashboard");
  const { data, semesterOptions, seriesOptions } = context;
  const query = new URLSearchParams({
    series: selectedSeries,
    semester: data?.semester.id ?? "",
  });
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5">
      <HeaderActions>
        <NewSemesterButton
          key={selectedSeries}
          seriesCode={selectedSeries}
          electives={electives}
        />
      </HeaderActions>
      <p className="text-muted-foreground text-sm">
        {selectedSeries} Series ·{" "}
        {data
          ? data.semester.level + " · " + data.semester.academicSession
          : "No semester yet"}
      </p>
      <SchedulePickers
        seriesOptions={seriesOptions.filter((s) =>
          access.editableSeries.includes(s.code),
        )}
        selectedSeries={selectedSeries}
        semesterOptions={semesterOptions}
        selectedSemesterId={data?.semester.id ?? null}
      />
      {data ? (
        <>
          <div className="flex flex-wrap gap-4 text-sm font-medium underline underline-offset-4">
            <Link href={"/dashboard/schedule/class-routine?" + query}>
              Class routine · {data.weeklyMeetings.length} entries
            </Link>
            <Link href={"/dashboard/schedule/exam-schedule?" + query}>
              Exam schedule · {data.classTests.length} tests
            </Link>
            <Link
              href={
                "/dashboard/theories?series=" +
                selectedSeries +
                "&level=" +
                data.semester.level
              }
            >
              View theories
            </Link>
          </div>
          <SemesterSetup
            key={data.semester.id}
            data={data}
            seriesCode={selectedSeries}
            directory={directory}
          />
        </>
      ) : (
        <div className="bg-card rounded-xl border p-6">
          <h2 className="font-semibold">Start with the curriculum</h2>
          <p className="text-muted-foreground text-sm">
            Choose New semester to load the courses and syllabuses for this
            series.
          </p>
        </div>
      )}
    </div>
  );
}
