import PageHeader from "@/components/shared/page-header";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";
import { asc } from "drizzle-orm";
import Link from "next/link";
import NoAccess from "@/components/dashboard/no-access";
import { getScheduleDb } from "@/db";
import { teachers, curriculum } from "@/db/schema";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { todayInDhaka } from "@/lib/schedule/dates";
import { getSchedulePageContext } from "@/lib/schedule/page-data";
import { loadSemesterData } from "@/lib/schedule/queries";
import { semesterSteps } from "@/lib/schedule/semester-rules";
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
  const [context, directory, catalog] = await Promise.all([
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
        type: curriculum.type,
        credits: curriculum.credits,
        elective: curriculum.elective,
      })
      .from(curriculum)
      .orderBy(asc(curriculum.code)),
  ]);
  if (!context?.canEdit) return <NoAccess />;
  const { data, semesterOptions, seriesOptions } = context;
  const today = todayInDhaka();
  const active = semesterOptions.find(({ state }) => state === "active");
  const latest =
    active ?? semesterOptions.find(({ state }) => state === "archived");
  // Changing the current semester says what happens to the one before it.
  const current =
    data && active && active.id !== data.semester.id
      ? await loadSemesterData(active, null, true)
      : null;
  const next =
    data?.semester.state === "draft"
      ? semesterSteps(data).find(({ done }) => !done)?.key
      : undefined;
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
              key={selectedSeries + (latest?.id ?? "")}
              seriesCode={selectedSeries}
              electives={catalog
                .filter((course) => course.elective)
                .map(({ level, code, title }) => ({ level, code, title }))}
              latest={latest}
              today={today}
              quiet={!!data && data.semester.state !== "active"}
            />
          </>
        }
      />
      {data ? (
        <SemesterSetup
          key={data.semester.id}
          data={data}
          current={current}
          today={today}
          seriesCode={selectedSeries}
          directory={directory}
          catalog={catalog}
        >
          <Button
            asChild
            variant={
              next === "timetable" || next === "publish" ? "default" : "outline"
            }
          >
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
