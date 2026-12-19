import SchedulePickers from "@/components/schedule/schedule-pickers";
import HeaderTool from "@/components/dashboard/header-tool";
import CourseQuickActions from "@/components/schedule/course-quick-actions";
import {
  CalendarDays,
  ChevronDown,
  ArrowLeft,
  BookOpen,
  FlaskConical,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { curriculum, topicProgress, courses } from "@/db/schema";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess, canEditSeries } from "@/lib/schedule/access";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
import { getCourseTeachers, getSemesterOptions } from "@/lib/schedule/queries";
import { pickSeries, pickSemester } from "@/lib/schedule/page-data";
import { levels, visibleLevel } from "@/lib/schedule/topics";
import { splitSyllabus } from "@/lib/schedule/syllabus";
import TopicTracker from "@/components/schedule/topic-tracker";
import CurriculumEditor from "@/components/admin/curriculum-editor";
import HeaderActions from "@/components/dashboard/header-actions";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ series?: string; level?: string; course?: string }>;
}) {
  await requireStudent();
  const { series, level, course } = await searchParams;
  const access = await getScheduleAccess();
  if (!access) redirect("/dashboard");
  const { isAdmin } = access;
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
    !here || isAdmin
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
        getCourseTeachers(ids),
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
          <SchedulePickers
            compact
            seriesOptions={seriesOptions}
            selectedSeries={selectedSeries}
          />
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
      {renderCourses()}
    </div>
  );

  function renderCourses() {
    if (dashboard)
      return rows.filter((row) => row.code === dashboard).map(renderCourse);
    return (["theory", "lab"] as const).map((type) => {
      const group = rows.filter((row) => row.type === type);
      if (!group.length) return null;
      const Icon = type === "lab" ? FlaskConical : BookOpen;
      return (
        <Collapsible defaultOpen key={selectedSeries + selected + type}>
          <h2>
            <CollapsibleTrigger className="group hover:bg-muted focus-visible:ring-ring flex w-full items-center gap-2 rounded-lg px-2 py-2.5 text-sm font-semibold focus-visible:ring-2">
              <Icon className="text-primary size-4" aria-hidden />
              {type === "lab" ? "Sessional (Lab)" : "Theory"}
              <span className="bg-secondary text-secondary-foreground rounded-full px-2 py-0.5 text-xs tabular-nums">
                {group.length}
              </span>
              <ChevronDown
                className="text-muted-foreground ml-auto size-4 transition-transform group-data-[state=closed]:-rotate-90"
                aria-hidden
              />
            </CollapsibleTrigger>
          </h2>
          <CollapsibleContent className="grid gap-3 pt-1 pb-2 sm:grid-cols-2 xl:grid-cols-3">
            {group.map(renderCourse)}
          </CollapsibleContent>
        </Collapsible>
      );
    });
  }

  function renderCourse(c: (typeof rows)[number]) {
    if (dashboard && c.code !== dashboard) return null;
    const chapters = splitSyllabus(c.syllabus ?? null);
    const topics = chapters.flatMap((ch) => ch.topics);
    const saved = "id" in c ? progress.filter((p) => p.courseId === c.id) : [];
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

    const CourseIcon = c.type === "lab" ? FlaskConical : BookOpen;
    const percent = topics.length
      ? Math.floor((count * 100) / topics.length)
      : 0;
    const info = (
      <>
        <div className="flex items-center justify-between gap-2">
          <span className="text-primary text-sm font-semibold tracking-wide">
            {c.code}
          </span>
          <span className="bg-secondary text-secondary-foreground inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium">
            <CourseIcon className="size-3.5" aria-hidden="true" />
            {"elective" in c && c.elective
              ? "Elective"
              : c.type === "lab"
                ? "Lab"
                : "Theory"}
          </span>
        </div>
        <h2 className="mt-2 text-lg leading-snug font-semibold tracking-tight">
          {c.title}
        </h2>
        <p className="text-muted-foreground mt-1 text-xs">
          {[
            c.credits &&
              Number(c.credits) +
                (Number(c.credits) === 1 ? " credit" : " credits"),
            c.contact,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {assigned.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
            {assigned.map((t) => (
              <span
                key={t.id}
                className="inline-flex min-w-0 items-center gap-2 text-sm font-medium"
              >
                <TeacherAvatar name={t.teacherName} photo={t.photo} />
                <span className="truncate">{t.teacherName}</span>
              </span>
            ))}
          </div>
        )}
        {here && topics.length > 0 && (
          <div className="mt-auto flex flex-col gap-2 pt-5">
            <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
              <span className="text-muted-foreground">
                <strong className="text-foreground font-semibold">
                  {count} of {topics.length}
                </strong>{" "}
                topics taught
              </span>
              <span className="text-primary inline-flex items-center gap-1 text-sm font-semibold">
                {count === topics.length && (
                  <CheckCircle2 aria-hidden="true" className="size-4" />
                )}
                {percent}%
              </span>
            </div>
            <progress
              className="course-progress"
              aria-label={"Topics taught in " + c.code}
              value={count}
              max={topics.length}
            />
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
          className="bg-card hover:border-primary/50 flex min-w-0 flex-col rounded-xl border shadow-sm transition-[border-color,box-shadow] hover:shadow-md"
        >
          <Link
            href={base + "&course=" + encodeURIComponent(c.code)}
            className="flex min-w-0 flex-1 flex-col rounded-t-xl p-4 sm:p-5"
          >
            {info}
          </Link>
          <div className="flex items-center justify-between gap-2 border-t px-4 py-1.5">
            <span className="text-muted-foreground text-xs">
              {chapters.length
                ? chapters.length +
                  (chapters.length === 1 ? " chapter" : " chapters")
                : "No syllabus yet"}
              {!here && topics.length > 0 && " · " + topics.length + " topics"}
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
            <p className="mt-2 leading-7 whitespace-pre-line">{c.syllabus}</p>
          </details>
          {editor && "id" in c && (
            <CurriculumEditor
              course={{ ...c, version: editor.expectedVersion }}
              semester={{ ...editor, type: c.type }}
            />
          )}
          {editable && isAdmin && master && (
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
  }
}
