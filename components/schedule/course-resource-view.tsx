import { ArrowLeft, CalendarDays, Timer } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import EmptyNote from "@/components/shared/empty-note";
import PageHeader from "@/components/shared/page-header";
import ProgressTrack from "@/components/shared/progress-track";
import { courseMinutes } from "@/lib/focus/data";
import { duration } from "@/lib/focus/format";
import CourseQuickActions from "./course-quick-actions";
import SchedulePickers from "./schedule-pickers";
import LevelPicker from "./level-picker";
import { asc, eq, inArray } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import CourseBooks from "./course-books";
import { curriculum, courses, courseBooks } from "@/db/schema";
import {
  canEditContent,
  canEditSeries,
  type ScheduleAccess,
} from "@/lib/schedule/access";
import { getDashboardAccess } from "@/lib/schedule/dashboard-access";
import {
  getCourseTeachers,
  getSemesterOptions,
  getLectureSlides,
  getTopicStudy,
  getClassProgress,
  semesterCourseIds,
} from "@/lib/schedule/queries";
import {
  pickSeries,
  pickSemester,
  preloadOwnSemesters,
} from "@/lib/schedule/page-data";
import { levels, visibleLevel, topicStudySummary } from "@/lib/schedule/topics";
import { splitSyllabus } from "@/lib/schedule/syllabus";
import { lessonsOf } from "@/lib/lessons/lessons";
import LessonList from "@/components/lessons/lesson-list";
import LessonView from "@/components/lessons/lesson-view";
import CourseSyllabus from "./course-syllabus";
import CurriculumEditor from "@/components/admin/curriculum-editor";
import { Button } from "@/components/ui/button";
import LectureSlides from "./lecture-slides";
import TeacherNames from "./teacher-names";

export type CourseParams = {
  series?: string;
  level?: string;
  course?: string;
  lesson?: string;
  /** "1" when a finished lesson came back. */
  again?: string;
};

export default async function CourseResourceView({
  type,
  searchParams,
}: {
  type: "theory" | "lab";
  searchParams: Promise<CourseParams>;
}) {
  const { series, level, course, lesson: lessonId, again } = await searchParams;
  await preloadOwnSemesters(series);
  const access = await getDashboardAccess();
  if (!access) redirect("/dashboard");
  const { isAdmin } = access;
  const viewer: ScheduleAccess = access;
  const seriesOptions = access.series;
  const selectedSeries = pickSeries(access, series);
  const canEdit = !!selectedSeries && canEditSeries(access, selectedSeries);
  const canManageContent =
    !!selectedSeries && canEditContent(access, selectedSeries);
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
  const personal =
    here && here.state !== "draft" && access.ownSeries === selectedSeries;
  // Related rows select their courses with a subquery, so the course list and
  // everything about an opened course load in one round trip.
  const all = here && semesterCourseIds(here.id);
  const opened =
    here && course ? semesterCourseIds(here.id, { code: course, type }) : null;
  const [
    catalog,
    local,
    teachers,
    progress,
    slides,
    books,
    openedStudy,
    minutes,
  ] = await Promise.all([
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
    all ? getCourseTeachers(all) : [],
    all ? getClassProgress(all) : [],
    opened ? getLectureSlides(opened, personal ? access.studentId : null) : [],
    opened
      ? db
          .select()
          .from(courseBooks)
          .where(inArray(courseBooks.courseId, opened))
          .orderBy(asc(courseBooks.title))
      : [],
    opened && personal ? getTopicStudy(opened, access.studentId) : undefined,
    opened && personal ? courseMinutes(access.studentId.slice(8), opened) : 0,
  ]);
  const availableCourses = here
    ? local.map((c) => ({
        ...c,
        teachers: teachers.filter((t) => t.courseId === c.id),
      }))
    : catalog;
  const rows = availableCourses.filter((row) => row.type === type);
  const editable =
    here &&
    here.id === semester?.id &&
    canManageContent &&
    here.state !== "archived";
  const basePath =
    type === "theory" ? "/dashboard/theories" : "/dashboard/sessionals";
  const base =
    basePath +
    "?" +
    new URLSearchParams({ series: selectedSeries, level: selected });
  const dashboard = rows.some((c) => c.code === course) ? course : undefined;
  const localIds = local
    .filter((row) => row.code === dashboard && row.type === type)
    .map((row) => row.id);
  const study = localIds.length ? openedStudy : undefined;
  const plural = type === "lab" ? "sessionals" : "theories";
  const pickers = (
    <>
      <SchedulePickers
        seriesOptions={seriesOptions}
        selectedSeries={selectedSeries}
      />
      <LevelPicker
        base={basePath + "?series=" + selectedSeries + "&level="}
        level={selected}
        current={current}
        levels={levels}
      />
    </>
  );
  const openCourse = rows.find((row) => row.code === dashboard);
  const lesson =
    openCourse && lessonsOf(openCourse.code).find(({ id }) => id === lessonId);
  if (lesson)
    return (
      <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
        <LessonView
          access={access}
          lesson={lesson}
          again={again === "1"}
          back={base + "&course=" + encodeURIComponent(lesson.course)}
          backTo={openCourse.title}
        />
      </div>
    );
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      {openCourse ? renderCourse(openCourse) : renderList()}
    </div>
  );

  function counts(c: (typeof rows)[number], opened: boolean) {
    const chapters = splitSyllabus(c.syllabus ?? null, opened);
    const topics = chapters.flatMap((ch) => ch.topics);
    const saved = "id" in c ? progress.filter((p) => p.courseId === c.id) : [];
    const done = new Set(
      saved.filter((p) => p.status === "Taught").map((p) => p.topicKey),
    );
    return {
      chapters,
      topics,
      saved,
      taught: topics.filter((t) => done.has(t.key)).length,
    };
  }
  function editorFor(c: (typeof rows)[number]) {
    return editable && semester && "id" in c
      ? {
          courseId: c.id,
          semesterId: semester.id,
          seriesCode: selectedSeries,
          expectedVersion: semester.version,
        }
      : undefined;
  }

  function renderList() {
    const all = rows.map((row) => counts(row, false));
    const total = all.reduce((sum, c) => sum + c.topics.length, 0);
    const taught = all.reduce((sum, c) => sum + c.taught, 0);
    return (
      <>
        <PageHeader
          title={
            rows.length
              ? rows.length +
                " " +
                (rows.length === 1
                  ? type === "lab"
                    ? "sessional"
                    : "theory"
                  : plural) +
                " in " +
                selected
              : "No " + plural + " in " + selected + " yet"
          }
          detail={
            !rows.length
              ? "Choose another semester to see its courses."
              : here && total
                ? taught + " of " + total + " topics taught so far."
                : undefined
          }
          actions={pickers}
        />
        {!!rows.length && (
          <ul className="border-line divide-line divide-y border-y">
            {rows.map((c, i) => renderRow(c, all[i]))}
          </ul>
        )}
      </>
    );
  }

  function renderRow(
    c: (typeof rows)[number],
    { topics, taught }: ReturnType<typeof counts>,
  ) {
    const assigned = "teachers" in c ? c.teachers : [];
    const editor = editorFor(c);
    const lessons = lessonsOf(c.code).length;
    return (
      <li key={c.code} className="flex items-center gap-2">
        <Link
          href={base + "&course=" + encodeURIComponent(c.code)}
          data-guide="course"
          className="group grid min-w-0 flex-1 gap-x-8 gap-y-2 py-4 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-center"
        >
          <span className="min-w-0">
            <span className="block text-base font-semibold group-hover:underline group-hover:underline-offset-4">
              {c.title}
            </span>
            <span className="text-muted-foreground block text-sm">
              {[
                c.code,
                credits(c.credits),
                "elective" in c && c.elective && "Elective",
                lessons && lessons + (lessons === 1 ? " lesson" : " lessons"),
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
            <TeacherNames
              teachers={assigned}
              empty=""
              className="text-muted-foreground mt-1.5 text-sm"
            />
          </span>
          {here && topics.length > 0 ? (
            <span className="flex flex-col gap-1.5">
              <span className="text-muted-foreground text-sm tabular-nums">
                {taught === topics.length
                  ? "All " + topics.length + " topics taught"
                  : taught + " of " + topics.length + " topics taught"}
              </span>
              <ProgressTrack plain done={taught} total={topics.length} />
            </span>
          ) : (
            <span className="text-muted-foreground text-sm">
              {topics.length ? topics.length + " topics" : "No syllabus yet"}
            </span>
          )}
        </Link>
        {editor && topics.length > 0 && (
          <CourseQuickActions
            code={c.code}
            editor={editor}
            teachers={assigned}
            keys={topics.map((t) => t.key)}
          />
        )}
      </li>
    );
  }

  function renderCourse(c: (typeof rows)[number]) {
    const { chapters, topics, saved, taught } = counts(c, true);
    const master = catalog.find((row) => row.code === c.code);
    const editor = editorFor(c);
    const assigned = "teachers" in c ? c.teachers : [];
    const courseSlides =
      "id" in c ? slides.filter((s) => s.courseId === c.id) : [];
    const { learned } = topicStudySummary(
      topics.map((topic) => topic.key),
      study ?? new Map(),
    );
    const active = personal && here.state === "active";
    return (
      <>
        <div className="flex flex-col gap-4">
          <Link href={base} className="section-link w-fit">
            <ArrowLeft aria-hidden className="size-4" />
            All {plural} in {selected}
          </Link>
          <PageHeader
            eyebrow={[
              c.code,
              type === "lab" ? "Sessional" : "Theory",
              credits(c.credits),
              c.contact,
            ]
              .filter(Boolean)
              .join(" · ")}
            title={c.title}
            detail={
              personal && minutes > 0
                ? "You studied this for " + duration(minutes) + "."
                : undefined
            }
          />
          <TeacherNames teachers={assigned} empty="" className="text-base" />
          <div
            data-guide="course-tools"
            className="flex flex-wrap items-center gap-2"
          >
            {active && (
              <Button asChild>
                <Link href={"/dashboard/pomodoro?course=" + localIds[0]}>
                  <Timer aria-hidden /> Start focus
                </Link>
              </Button>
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
            />
            {here && "id" in c && (
              <Button variant="outline" asChild>
                <Link
                  href={
                    "/dashboard/schedule/class-routine?" +
                    new URLSearchParams({
                      series: selectedSeries,
                      semester: here.id,
                      course: c.id,
                    })
                  }
                >
                  <CalendarDays aria-hidden /> Its classes
                </Link>
              </Button>
            )}
            {canEdit && editor && "id" in c && (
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
        {here && topics.length > 0 && (
          <div className="grid gap-x-12 gap-y-4 sm:grid-cols-2">
            {meter("Taught in class", taught, topics.length)}
            {study && meter("Learned by you", learned, topics.length)}
          </div>
        )}
        <LessonList
          access={viewer}
          course={c.code}
          href={base + "&course=" + encodeURIComponent(c.code)}
        />
        {"id" in c ? (
          <LectureSlides
            slides={courseSlides}
            study={study}
            assignments={saved}
            canStudy={!!active}
            teachers={assigned}
            topics={chapters}
            editor={editor}
          />
        ) : (
          <EmptyNote title="Lecture slides">
            Slides appear when this course is offered.
          </EmptyNote>
        )}
        <CourseBooks books={books} editor={editor} />
      </>
    );
  }
}

function credits(value: string | number | null | undefined) {
  if (!value) return null;
  return Number(value) + (Number(value) === 1 ? " credit" : " credits");
}

function meter(label: string, done: number, total: number) {
  return (
    <div className="flex flex-col gap-2">
      <p className="flex justify-between gap-2 text-base">
        <span>{label}</span>
        <span className="text-muted-foreground tabular-nums">
          {done} of {total} topics
        </span>
      </p>
      <ProgressTrack plain done={done} total={total} />
    </div>
  );
}
