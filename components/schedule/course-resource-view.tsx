import { ArrowLeft, CalendarDays, Timer } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import PageHeader from "@/components/shared/page-header";
import ProgressTrack from "@/components/shared/progress-track";
import { clock } from "@/lib/clock";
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
import {
  attendanceStats,
  courseSessions,
  labsAttended,
  ownClasses,
} from "@/lib/schedule/attendance";
import { testHref } from "@/lib/notifications/schedule-news";
import { computeCourseAverage } from "@/lib/schedule/average";
import { marksIssue, testDate } from "@/lib/schedule/class-tests";
import { getDashboardAccess } from "@/lib/schedule/dashboard-access";
import { todayInDhaka } from "@/lib/schedule/dates";
import { counted } from "@/lib/schedule/names";
import { visibleTests } from "@/lib/schedule/overview";
import {
  getCourseTeachers,
  getLearnedTopics,
  getSemesterOptions,
  getLectureSlides,
  getTopicStudy,
  getClassProgress,
  loadSemesterData,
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
  /** A slide to open the course at, or a topic of its syllabus. */
  slide?: string;
  topic?: string;
};

export default async function CourseResourceView({
  type,
  searchParams,
}: {
  type: "theory" | "lab";
  searchParams: Promise<CourseParams>;
}) {
  const {
    series,
    level,
    course,
    lesson: lessonId,
    again,
    slide,
    topic,
  } = await searchParams;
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
  /** The semester the student is in now. */
  const own = personal && here.state === "active" ? here : null;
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
    learnedTopics,
    data,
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
    own && type === "theory"
      ? getLearnedTopics(semesterCourseIds(own.id), access.studentId)
      : undefined,
    // Attendance, class tests and marks.
    own && (type === "lab" || course)
      ? loadSemesterData(own, access.studentId, true)
      : null,
  ]);
  const now = clock();
  const classes = data ? ownClasses(data, access.studentId.slice(8)) : [];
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
  const pages = { theory: "/dashboard/theories", lab: "/dashboard/sessionals" };
  const basePath = pages[type];
  const query =
    "?" + new URLSearchParams({ series: selectedSeries, level: selected });
  const base = basePath + query;
  const asked = course && availableCourses.find((c) => c.code === course);
  const dashboard = asked && asked.type === type ? course : undefined;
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
        state={semester?.state}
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
  const missing = openCourse
    ? lessonId && "That lesson is not in this course."
    : asked
      ? `${asked.code} is a ${asked.type === "lab" ? "sessional" : "theory"}.`
      : course && `There is no ${course} in ${selected}.`;
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      {missing && (
        <p role="status" className="bg-selected rounded-md px-4 py-3 text-base">
          {missing}{" "}
          {asked && !openCourse && (
            <Link
              className="text-action font-semibold hover:underline"
              href={
                pages[asked.type] +
                query +
                "&course=" +
                encodeURIComponent(asked.code)
              }
            >
              Open {asked.code}
            </Link>
          )}
        </p>
      )}
      {openCourse ? renderCourse(openCourse) : renderList()}
    </div>
  );

  function counts(c: (typeof rows)[number], opened: boolean) {
    // It only names the theory a sessional belongs to.
    const chapters = /^\s*sessional based on/i.test(c.syllabus ?? "")
      ? []
      : splitSyllabus(c.syllabus ?? null, opened);
    const topics = chapters.flatMap((ch) => ch.topics);
    const saved = "id" in c ? progress.filter((p) => p.courseId === c.id) : [];
    const done = new Set(
      saved.filter((p) => p.status === "Taught").map((p) => p.topicKey),
    );
    const known = "id" in c ? learnedTopics?.get(c.id) : undefined;
    return {
      chapters,
      topics,
      saved,
      taught: topics.filter((t) => done.has(t.key)).length,
      learned: topics.filter((t) => known?.has(t.key)).length,
      labs:
        data && type === "lab" && "id" in c
          ? labsAttended(data, c.id, classes, now)
          : null,
    };
  }
  function editorFor(c: (typeof rows)[number]) {
    return editable && semester && "id" in c
      ? {
          courseId: c.id,
          semesterId: semester.id,
          seriesCode: selectedSeries,
        }
      : undefined;
  }

  function renderList() {
    const all = rows.map((row) => counts(row, false));
    const sum = (count: (c: ReturnType<typeof counts>) => number) =>
      all.reduce((total, c) => total + count(c), 0);
    const total = sum((c) => c.topics.length);
    const labs = sum((c) => c.labs?.total ?? 0);
    // Everyone takes only one of the electives.
    const electives = rows.filter((c) => "elective" in c && c.elective).length;
    const taken = rows.length - Math.max(0, electives - 1);
    const progress = labs
      ? `You were at ${sum((c) => c.labs?.done ?? 0)} of ${labs} labs so far.`
      : !here || !total || type === "lab"
        ? ""
        : learnedTopics
          ? `You learned ${sum((c) => c.learned)} of ${total} topics so far.`
          : `${sum((c) => c.taught)} of ${total} topics taught so far.`;
    return (
      <>
        <PageHeader
          title={
            rows.length
              ? taken +
                " " +
                (taken === 1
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
              : electives > 1
                ? `${taken - 1} for everyone, and one of the ${electives} electives.`
                : progress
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
    { topics, taught, learned, labs }: ReturnType<typeof counts>,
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
          {labs?.total ? (
            countBar(labs.done, labs.total, "labs", "attended")
          ) : here && topics.length > 0 ? (
            learnedTopics ? (
              countBar(
                learned,
                topics.length,
                "topics",
                "learned",
                editable ? taught + " taught in class" : undefined,
              )
            ) : (
              countBar(taught, topics.length, "topics", "taught")
            )
          ) : (
            <span className="text-muted-foreground text-sm">
              {topics.length
                ? counted(topics.length, "topic")
                : c.syllabus?.trim()
                  ? ""
                  : "No syllabus yet"}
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
    const { chapters, topics, saved, taught, labs } = counts(c, true);
    const master = catalog.find((row) => row.code === c.code);
    const editor = editorFor(c);
    const assigned = "teachers" in c ? c.teachers : [];
    const courseSlides =
      "id" in c ? slides.filter((s) => s.courseId === c.id) : [];
    const { learned } = topicStudySummary(
      topics.map((topic) => topic.key),
      study ?? new Map(),
    );
    const calendar =
      here && "id" in c
        ? "/dashboard/schedule/class-routine?" +
          new URLSearchParams({
            series: selectedSeries,
            semester: here.id,
            course: c.id,
          })
        : "";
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
          {data && "id" in c && renderOwnLine(c.id, labs ? "" : calendar)}
          <div
            data-guide="course-tools"
            className="flex flex-wrap items-center gap-2"
          >
            {own && (
              <Button asChild>
                <Link href={"/dashboard/pomodoro?course=" + localIds[0]}>
                  <Timer aria-hidden /> Start focus
                </Link>
              </Button>
            )}
            {(topics.length > 0 || !c.syllabus?.trim()) && (
              <CourseSyllabus
                key={topic}
                code={c.code}
                syllabus={c.syllabus}
                tracked={!!here}
                chapters={chapters}
                teachers={assigned}
                progress={saved}
                editor={editor}
                study={study}
                tick={own ? localIds[0] : undefined}
                topic={topic}
              />
            )}
            {calendar && (
              <Button variant="outline" asChild>
                <Link href={calendar}>
                  <CalendarDays aria-hidden /> Its classes
                </Link>
              </Button>
            )}
            {canEdit && editor && semester && "id" in c && (
              <CurriculumEditor
                course={{ ...c, version: semester.version }}
                semester={{
                  ...editor,
                  expectedVersion: semester.version,
                  type: c.type,
                }}
              />
            )}
            {editable && isAdmin && master && (
              <CurriculumEditor course={master} />
            )}
          </div>
        </div>
        {labs?.total
          ? meter("Labs you were at", labs.done, labs.total, "labs")
          : here &&
            topics.length > 0 &&
            (study
              ? meter(
                  "Learned by you",
                  learned,
                  topics.length,
                  "topics",
                  taught + " taught in class.",
                )
              : meter("Taught in class", taught, topics.length, "topics"))}
        <LessonList
          access={viewer}
          course={c.code}
          href={base + "&course=" + encodeURIComponent(c.code)}
        />
        <LectureSlides
          key={slide}
          slides={courseSlides}
          study={study}
          assignments={saved}
          canStudy={!!own}
          teachers={assigned}
          topics={chapters}
          editor={editor}
          empty={noSlides(!!editor && !assigned.length)}
          show={slide}
        />
        <CourseBooks books={books} editor={editor} />
      </>
    );
  }

  /**
   * What the student keeps about this course, each where it is changed. A
   * sessional has its attendance in the bar below.
   */
  function renderOwnLine(id: string, calendar: string) {
    if (!data) return null;
    const { attended, recorded } = attendanceStats(
      courseSessions(data, id, classes, now),
      todayInDhaka(now),
      0,
    );
    const tests = visibleTests(data).filter(
      (test) => test.courseId === id && test.state !== "cancelled",
    );
    const { displayAverage, recordedCount } = computeCourseAverage(
      tests.map((test) => test.id),
      data.results,
    );
    const attendance = calendar && recorded > 0;
    const today = todayInDhaka(now);
    const marked = new Set(data.results.map((result) => result.classTestId));
    const over = tests
      .map((test) => ({ ...test, date: testDate(data, test) }))
      .filter((test) => !marksIssue(test.date, today))
      .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
    const unmarked = over.find((test) => !marked.has(test.id));
    if (!attendance && !over.length) return null;
    return (
      <p className="flex flex-wrap gap-x-5 text-base tabular-nums">
        {attendance && (
          <Link href={calendar} className="section-link">
            You were at {attended} of {recorded}{" "}
            {recorded === 1 ? "class" : "classes"}
          </Link>
        )}
        {over.length > 0 && (
          <Link
            href={
              unmarked
                ? testHref(unmarked.id)
                : "/dashboard/schedule/exam-schedule?board=test&list=past"
            }
            className="section-link"
          >
            {displayAverage
              ? `Class tests: ${displayAverage} of 20 on average`
              : recordedCount
                ? `${recordedCount} of ${tests.length} class test marks added`
                : "Add your class test marks"}
          </Link>
        )}
      </p>
    );
  }

  function noSlides(alone: boolean) {
    if (alone)
      return canEdit
        ? "Add a teacher to this course under Semesters first. Then you can add slides."
        : "This course has no teacher yet. Ask your class representative to add one, then you can add slides.";
    if (here && here.state !== "archived") return "No slides yet.";
    return here || levels.indexOf(selected) < levels.indexOf(current)
      ? "There are no slides from that semester."
      : "Slides appear when this course starts.";
  }
}

function credits(value: string | number | null | undefined) {
  if (!value) return null;
  return Number(value) + (Number(value) === 1 ? " credit" : " credits");
}

function meter(
  label: string,
  done: number,
  total: number,
  things: string,
  note?: string,
) {
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <p className="flex justify-between gap-2 text-base">
        <span>{label}</span>
        <span className="text-muted-foreground tabular-nums">
          {done} of {total} {things}
        </span>
      </p>
      <ProgressTrack plain done={done} total={total} />
      {note && <p className="text-muted-foreground text-sm">{note}</p>}
    </div>
  );
}

/** The same for a row of the list. */
function countBar(
  done: number,
  total: number,
  things: string,
  what: string,
  note?: string,
) {
  return (
    <span className="flex flex-col gap-1.5">
      <span className="text-muted-foreground text-sm tabular-nums">
        {done === total
          ? `All ${total} ${things} ${what}`
          : `${done} of ${total} ${things} ${what}`}
        {note && " · " + note}
      </span>
      <ProgressTrack plain done={done} total={total} />
    </span>
  );
}
