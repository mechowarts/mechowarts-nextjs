import HeaderTool from "@/components/dashboard/header-tool";
import CourseQuickActions from "@/components/schedule/course-quick-actions";
import { CalendarDays, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  curriculum,
  topicProgress,
  courses,
  teacherAssignments,
} from "@/db/schema";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess, canEditSeries } from "@/lib/schedule/access";
import { getSemesterOptions } from "@/lib/schedule/queries";
import { pickSeries, pickSemester } from "@/lib/schedule/page-data";
import { levels, visibleLevel } from "@/lib/schedule/topics";
import { splitSyllabus } from "@/lib/schedule/syllabus";
import TopicTracker from "@/components/schedule/topic-tracker";
import CurriculumEditor from "@/components/admin/curriculum-editor";
import HeaderActions from "@/components/dashboard/header-actions";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ series?: string; level?: string; course?: string }>;
}) {
  await requireStudent();
  const { series, level, course } = await searchParams;
  const access = await getScheduleAccess();
  if (!access) redirect("/sign-in");
  const seriesOptions = access.series;
  const selectedSeries = pickSeries(access, series);
  const canEdit = !!selectedSeries && canEditSeries(access, selectedSeries);
  const options = selectedSeries
    ? await getSemesterOptions(selectedSeries, canEdit)
    : [];
  const semester = pickSemester(options, undefined);
  const current = semester?.level ?? levels[0];
  const selected = visibleLevel(current, level);
  const here =
    selected === current
      ? semester
      : options.find(
          (row) => row.level === selected && row.state === "archived",
        );
  const db = getScheduleDb();
  const [catalog, local] = await Promise.all([
    !here || access.isAdmin
      ? db
          .select()
          .from(curriculum)
          .where(eq(curriculum.level, selected))
          .orderBy(asc(curriculum.elective), asc(curriculum.code))
      : [],
    here
      ? db
          .select()
          .from(courses)
          .where(eq(courses.semesterId, here.id))
          .orderBy(asc(courses.code))
      : [],
  ]);
  const ids = local.map((c) => c.id);
  const [teachers, progress] = ids.length
    ? await Promise.all([
        db
          .select({
            id: teacherAssignments.id,
            teacherName: teacherAssignments.teacherName,
            courseId: teacherAssignments.courseId,
          })
          .from(teacherAssignments)
          .where(inArray(teacherAssignments.courseId, ids))
          .orderBy(asc(teacherAssignments.teacherName)),
        db
          .select()
          .from(topicProgress)
          .where(inArray(topicProgress.courseId, ids)),
      ])
    : [[], []];
  const rows = here
    ? local.map((c) => ({
        ...c,
        teachers: teachers.filter((t) => t.courseId === c.id),
      }))
    : catalog;
  const editable =
    here && here.id === semester?.id && canEdit && here.state !== "archived";
  const base =
    "/dashboard/courses?" +
    new URLSearchParams({ series: selectedSeries, level: selected });
  const dashboard = rows.some((c) => c.code === course) ? course : undefined;
  const index = levels.indexOf(selected);
  function arrow(offset: number) {
    const target = levels[index + offset];
    if (!target || visibleLevel(current, target) !== target) return null;
    const Icon = offset < 0 ? ChevronLeft : ChevronRight;
    return (
      <HeaderTool label={offset < 0 ? "Previous semester" : "Next semester"}>
        <Button variant="ghost" size="icon-sm" asChild>
          <Link
            aria-label={offset < 0 ? "Previous semester" : "Next semester"}
            href={
              "/dashboard/courses?series=" + selectedSeries + "&level=" + target
            }
          >
            <Icon />
          </Link>
        </Button>
      </HeaderTool>
    );
  }
  return (
    <div className="space-y-2">
      <HeaderActions>
        {seriesOptions.length > 1 && (
          <form className="flex gap-1" action="/dashboard/courses">
            <select
              className="bg-card rounded-md border px-2 text-sm"
              name="series"
              aria-label="Series"
              defaultValue={selectedSeries}
            >
              {seriesOptions.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.label}
                </option>
              ))}
            </select>
            <HeaderTool label="View series">
              <Button
                type="submit"
                size="icon-sm"
                aria-label="View series"
                variant="outline"
              >
                <ArrowRight />
              </Button>
            </HeaderTool>
          </form>
        )}
        {arrow(-1)}
        <span className="text-sm font-semibold">{selected}</span>
        {arrow(1)}
      </HeaderActions>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p>
          {selectedSeries && selectedSeries + " Series · "}Semester {selected} ·{" "}
          {dashboard ? (
            <Link
              className="text-primary inline-flex items-center gap-1"
              href={base}
            >
              <ArrowLeft size={14} />
              All courses
            </Link>
          ) : (
            rows.length + " courses"
          )}{" "}
          {here && " · " + here.academicSession}{" "}
          {here && here.state !== "active" && " · " + here.state}
        </p>
        {!here && (
          <span className="text-muted-foreground">
            {semester
              ? "Semester preview · Read only"
              : "No current semester · Catalogue preview"}
          </span>
        )}
      </div>
      {!rows.length && <p>No courses have been added for this semester.</p>}
      <div
        className={dashboard ? "" : "grid gap-3 sm:grid-cols-2 xl:grid-cols-3"}
      >
        {rows.map((c) => {
          if (dashboard && c.code !== dashboard) return null;
          const chapters = splitSyllabus(c.syllabus ?? null);
          const topics = chapters.flatMap((ch) => ch.topics);
          const saved =
            "id" in c ? progress.filter((p) => p.courseId === c.id) : [];
          const taught = new Set(
            saved.filter((p) => p.status === "Taught").map((p) => p.topicKey),
          );
          const count = topics.filter((t) => taught.has(t.key)).length;
          const master = catalog.find((row) => row.code === c.code);
          const editor =
            editable && semester && "id" in c
              ? {
                  courseId: c.id,
                  semesterId: semester.id,
                  seriesCode: selectedSeries,
                  expectedVersion: semester.version,
                }
              : undefined;
          const assigned = "teachers" in c ? c.teachers : [];
          const routine =
            here && "id" in c
              ? "/dashboard/schedule/class-routine?" +
                new URLSearchParams({
                  series: selectedSeries,
                  semester: here.id,
                  course: c.id,
                })
              : null;
          const info = (
            <>
              <div className="text-primary flex items-center justify-between gap-2 text-xs font-semibold">
                <span>{c.code}</span>
                <span>
                  {"elective" in c && c.elective
                    ? "Elective"
                    : c.type === "lab"
                      ? "Lab"
                      : "Theory"}
                </span>
              </div>
              <h2 className="mt-1 text-base font-semibold">{c.title}</h2>
              <p className="text-muted-foreground mt-1 text-xs">
                {[
                  c.credits && Number(c.credits) + " credits",
                  c.contact,
                  assigned.map((t) => t.teacherName).join(" / "),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {here && topics.length > 0 && (
                <div className="mt-auto flex items-center gap-2 pt-3 text-xs">
                  <progress
                    className="accent-primary h-2 min-w-0 flex-1"
                    value={count}
                    max={topics.length}
                    aria-label={"Taught in " + c.code}
                  />
                  {count} / {topics.length} taught
                </div>
              )}
            </>
          );
          const actions = (
            <div className="flex items-center justify-end gap-1">
              {routine && (
                <HeaderTool label="View on calendar">
                  <Button variant="ghost" size="icon-sm" asChild>
                    <Link href={routine} aria-label={"Calendar for " + c.code}>
                      <CalendarDays />
                    </Link>
                  </Button>
                </HeaderTool>
              )}
              {editor && topics.length > 0 && (
                <CourseQuickActions
                  code={c.code}
                  editor={editor}
                  teachers={assigned}
                  keys={topics.map((t) => t.key)}
                />
              )}
            </div>
          );
          if (!dashboard)
            return (
              <article
                key={c.code}
                className="bg-card hover:border-primary/50 flex flex-col rounded-xl border shadow-sm"
              >
                <Link
                  href={base + "&course=" + encodeURIComponent(c.code)}
                  className="flex flex-1 flex-col p-4 pb-1"
                >
                  {info}
                </Link>
                <div className="flex items-center justify-between px-3 pb-1">
                  <span className="text-muted-foreground text-xs">
                    {chapters.length} chapters · {topics.length} topics
                  </span>
                  {actions}
                </div>
              </article>
            );
          return (
            <article
              key={c.code}
              className="bg-card mx-auto max-w-5xl rounded-xl border p-3"
            >
              {info}
              {actions}
              <div className="space-y-2">
                {topics.length ? (
                  <TopicTracker
                    tracked={!!here}
                    chapters={chapters}
                    teachers={"teachers" in c ? c.teachers : []}
                    progress={saved}
                    editor={editor}
                  />
                ) : (
                  <p>No syllabus yet.</p>
                )}
                <details className="text-sm">
                  <summary className="cursor-pointer">Full syllabus</summary>
                  <p className="mt-2 leading-7 whitespace-pre-line">
                    {c.syllabus}
                  </p>
                </details>
                {editor && "id" in c && (
                  <CurriculumEditor
                    course={{ ...c, version: editor.expectedVersion }}
                    semester={{ ...editor, type: c.type }}
                  />
                )}
                {editable && access.isAdmin && master && (
                  <details className="text-sm">
                    <summary className="cursor-pointer">
                      Shared curriculum for future semesters
                    </summary>
                    <CurriculumEditor course={master} />
                  </details>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
