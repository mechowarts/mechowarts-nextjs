import { courseMinutes } from "@/lib/focus/data";
import { duration } from "@/lib/focus/format";
import { Timer } from "lucide-react";
import SchedulePickers from "@/components/schedule/schedule-pickers";
import HeaderTool from "@/components/dashboard/header-tool";
import CourseQuickActions from "@/components/schedule/course-quick-actions";
import {
  CalendarDays,
  ChevronDown,
  BookOpen,
  FlaskConical,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import CourseBooks from "./course-books";
import { ResourceSection } from "./resource-section";
import { curriculum, courses, courseBooks } from "@/db/schema";
import { canEditSeries } from "@/lib/schedule/access";
import { getDashboardAccess } from "@/lib/schedule/dashboard-access";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
import {
  getCourseTeachers,
  getSemesterOptions,
  getLectureSlides,
  getTopicStudy,
  getClassProgress,
} from "@/lib/schedule/queries";
import { pickSeries, pickSemester } from "@/lib/schedule/page-data";
import { levels, visibleLevel, topicStudySummary } from "@/lib/schedule/topics";
import { splitSyllabus } from "@/lib/schedule/syllabus";
import CourseSyllabus from "./course-syllabus";
import CurriculumEditor from "@/components/admin/curriculum-editor";
import HeaderActions from "@/components/dashboard/header-actions";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import LectureSlides from "./lecture-slides";

export default async function CourseResourceView({
  type,
  searchParams,
}: {
  type: "theory" | "lab";
  searchParams: Promise<{ series?: string; level?: string; course?: string }>;
}) {
  const { series, level, course } = await searchParams;
  const access = await getDashboardAccess();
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
    ? await Promise.all([getCourseTeachers(ids), getClassProgress(ids)])
    : [[], []];
  const availableCourses = here
    ? local.map((c) => ({
        ...c,
        teachers: teachers.filter((t) => t.courseId === c.id),
      }))
    : catalog;
  const rows = availableCourses.filter((row) => row.type === type);
  const editable =
    here && here.id === semester?.id && canEdit && here.state !== "archived";
  const basePath =
    type === "theory" ? "/dashboard/theories" : "/dashboard/sessionals";
  const base =
    basePath +
    "?" +
    new URLSearchParams({ series: selectedSeries, level: selected });
  const dashboard = rows.some((c) => c.code === course) ? course : undefined;
  const index = levels.indexOf(selected);
  const localIds = local
    .filter((row) => row.code === dashboard && row.type === type)
    .map((row) => row.id);
  const personal =
    here && here.state !== "draft" && access.ownSeries === selectedSeries;
  const [slides, books, study, minutes] = localIds.length
    ? await Promise.all([
        getLectureSlides(localIds, personal ? access.studentId : null),

        db
          .select()
          .from(courseBooks)
          .where(eq(courseBooks.courseId, localIds[0]))
          .orderBy(asc(courseBooks.title)),
        personal ? getTopicStudy(localIds[0], access.studentId) : undefined,
        personal ? courseMinutes(access.studentId.slice(8), localIds[0]) : 0,
      ])
    : [[], [], undefined, 0];
  function arrow(offset: number) {
    const target = levels[index + offset];
    if (!target || visibleLevel(current, target) !== target) return null;
    const Icon = offset < 0 ? ChevronLeft : ChevronRight;
    return (
      <HeaderTool label={offset < 0 ? "Previous semester" : "Next semester"}>
        <Button variant="ghost" size="icon-sm" asChild>
          <Link
            aria-label={offset < 0 ? "Previous semester" : "Next semester"}
            href={basePath + "?series=" + selectedSeries + "&level=" + target}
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
      {!rows.length && <p>No courses have been added for this semester.</p>}
      {renderCourses()}
    </div>
  );

  function renderCourses() {
    if (dashboard)
      return rows.filter((row) => row.code === dashboard).map(renderCourse);
    const group = rows;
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
  }

  function renderCourse(c: (typeof rows)[number]) {
    if (dashboard && c.code !== dashboard) return null;
    const chapters = splitSyllabus(c.syllabus ?? null, !!dashboard);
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
    const courseSlides =
      "id" in c ? slides.filter((s) => s.courseId === c.id) : [];
    const { learned, studying } = topicStudySummary(
      topics.map((topic) => topic.key),
      study ?? new Map(),
    );
    const showStudy = !!study && topics.length > 0;
    const studyPercent = showStudy
      ? Math.floor((learned * 100) / topics.length)
      : 0;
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
      <article key={c.code} className="min-w-0 space-y-6">
        <header className="grid items-center gap-5 border-b pb-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0 space-y-3">
            <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">
              <span className="text-primary bg-primary/10 inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-semibold">
                <CourseIcon aria-hidden className="size-4" />
                {c.code}
              </span>
              <span>{c.type === "lab" ? "Sessional" : "Theory"}</span>
              {c.credits && (
                <span>
                  {Number(c.credits)}{" "}
                  {Number(c.credits) === 1 ? "credit" : "credits"}
                </span>
              )}
              {c.contact && <span>{c.contact}</span>}
            </div>
            <h2 className="text-xl leading-tight font-semibold tracking-tight text-balance sm:text-2xl">
              {c.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {dashboard && personal && (
                <Link
                  className="text-primary mt-2 inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
                  href={"/dashboard/pomodoro?course=" + localIds[0]}
                >
                  <Timer className="size-4" />
                  {duration(minutes)} studied
                  {here.state === "active" ? " · Start focus" : ""}
                </Link>
              )}
              <CourseSyllabus
                code={c.code}
                syllabus={c.syllabus}
                tracked={!!here}
                chapters={chapters}
                teachers={assigned}
                progress={saved}
                editor={editor}
                study={study}
                studyCourseId={"id" in c ? c.id : undefined}
              />
              {routine && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={routine}>
                    <CalendarDays aria-hidden /> Calendar
                  </Link>
                </Button>
              )}
              {editor && "id" in c && (
                <CurriculumEditor
                  course={{ ...c, version: editor.expectedVersion }}
                  semester={{ ...editor, type: c.type }}
                />
              )}
              {editable && isAdmin && master && (
                <CurriculumEditor course={master} />
              )}
            </div>
          </div>
          {here && (topics.length > 0 || showStudy) && (
            <div className="space-y-2 lg:border-l lg:pl-6">
              <div className="flex flex-wrap justify-between gap-2 text-xs font-medium tabular-nums">
                {topics.length > 0 && (
                  <span className="flex items-center gap-1.5">
                    <span className="bg-primary size-2 rounded-full" />
                    Class progress <strong>{percent}%</strong>
                  </span>
                )}
                {showStudy && (
                  <span className="flex items-center gap-1.5">
                    <span className="bg-chart-1 size-2 rounded-full" />
                    My progress <strong>{studyPercent}%</strong>
                  </span>
                )}
              </div>
              <div
                aria-hidden
                className="bg-muted relative h-3 overflow-hidden rounded-full"
              >
                {topics.length > 0 && (
                  <div
                    className="bg-primary absolute inset-y-0 left-0 rounded-full"
                    style={{ width: percent + "%" }}
                  />
                )}
                {showStudy && (
                  <div
                    className={
                      topics.length
                        ? "bg-chart-1 absolute inset-y-1 left-0 rounded-full"
                        : "bg-chart-1 absolute inset-y-0 left-0 rounded-full"
                    }
                    style={{ width: studyPercent + "%" }}
                  />
                )}
              </div>
              <div className="text-muted-foreground space-y-0.5 text-xs">
                {topics.length > 0 && (
                  <p>
                    {count} of {topics.length} topics taught · {chapters.length}{" "}
                    {chapters.length === 1 ? "chapter" : "chapters"}
                  </p>
                )}
                {showStudy && (
                  <p>
                    {learned} of {topics.length} topics learned · {studying}{" "}
                    studying
                  </p>
                )}
              </div>
            </div>
          )}
        </header>
        {"id" in c ? (
          <LectureSlides
            slides={courseSlides}
            study={study}
            assignments={saved}
            canStudy={!!personal && here?.state === "active"}
            teachers={assigned}
            topics={chapters}
            editor={editor}
          />
        ) : (
          <ResourceSection kind="slide" count={0}>
            <p className="text-muted-foreground text-sm">
              Lecture slides will appear when this course is offered.
            </p>
          </ResourceSection>
        )}
        <CourseBooks books={books} editor={editor} />
      </article>
    );
  }
}
