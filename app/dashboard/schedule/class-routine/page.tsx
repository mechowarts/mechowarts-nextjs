import {
  overviewWeeks,
  teachingWeekStarts,
  calendarDate,
  calendarFinals,
  matchesFilters,
  weekLabel,
  type CalendarView,
} from "@/lib/schedule/calendar";
import NoAccess from "@/components/dashboard/no-access";
import CalendarNavigation from "@/components/schedule/calendar-navigation";
import { WeekOptions } from "@/components/schedule/week-picker";
import ClassRoutineActions from "@/components/schedule/class-routine-actions";
import { alternatingLab, groupOf, groupsOverlap } from "@/lib/schedule/groups";
import RoutineGrid from "@/components/schedule/routine-grid";
import EmptyBoard from "@/components/schedule/empty-board";
import NoSemester from "@/components/schedule/no-semester";
import SemesterNote from "@/components/schedule/semester-note";
import {
  formatWeekRange,
  formatTime12,
  isDateString,
  parseDateOnly,
  formatDateLabel,
  todayInDhaka,
  weekStartFor,
} from "@/lib/schedule/dates";
import {
  defaultWeekStart,
  getSchedulePageContext,
  isArchived,
} from "@/lib/schedule/page-data";
import { labFinalIssue, labFinalOptions } from "@/lib/schedule/lab-finals";
import { courseSessions, ownClasses } from "@/lib/schedule/attendance";
import { buildWeekEntries, cancelledEntries } from "@/lib/schedule/routine";
import { requireStudent } from "@/lib/student-session";

function value(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata = { title: "Calendar" };

export default async function ClassRoutinePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStudent();
  const params = await searchParams;
  const context = await getSchedulePageContext({
    routineOnly: true,
    includeFinals: true,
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
    canEdit,
    readsAll,
    seriesOptions,
    selectedSeries,
    semesterOptions,
    data,
  } = context;
  const { studentId, ownSeries, isAdmin } = context.access;
  const initialWeek = defaultWeekStart(data, value(params.week));
  const own =
    !isAdmin && ownSeries === selectedSeries ? groupOf(studentId) : null;
  // Students start on their own half. Whoever plans the week needs both.
  const home = canEdit ? null : own;
  const requested = value(params.group);
  const group =
    requested === "first" || requested === "second"
      ? requested
      : requested === "all"
        ? null
        : home;
  const today = todayInDhaka();
  const visible = data && (data.semester.routinePublishedAt || readsAll);
  const mode = value(params.view);
  const view: CalendarView =
    mode === "month" || mode === "semester" || mode === "day" ? mode : "week";
  const requestedDate = value(params.week);
  const anchor =
    requestedDate && isDateString(requestedDate)
      ? requestedDate
      : weekStartFor(today) === initialWeek
        ? today
        : [data?.semester.firstTeachingDate ?? "", initialWeek].sort()[1];
  const calendar =
    visible && data
      ? {
          ...data,
          finalExams: calendarFinals(data, readsAll),
          classTests:
            readsAll || data.semester.testsPublishedAt
              ? data.classTests
              : data.classTests.filter((t) => t.published),
        }
      : null;
  const courses =
    calendar?.courses.map((c) => ({
      id: c.id,
      code: c.code,
      title: c.title,
    })) ?? [];
  const teachers = [
    ...new Map(
      calendar?.courses.flatMap((c) =>
        c.teachers.map((t) => [t.teacherName, t] as const),
      ),
    ).values(),
  ]
    .map(({ teacherName, photo }) => ({ teacherName, photo }))
    .sort((a, b) => a.teacherName.localeCompare(b.teacherName));
  const kind = value(params.kind) ?? "";
  const filters = {
    weekends: value(params.weekends) === "1",
    kind: ["class", "lab", "test", "final"].includes(kind) ? kind : "",
    course: courses.find((c) => c.id === value(params.course))?.id ?? "",
    teacher:
      teachers.find((t) => t.teacherName === value(params.teacher))
        ?.teacherName ?? "",
  };
  const date =
    view === "day" ? calendarDate(anchor, 0, filters.weekends) : anchor;
  const weekStart = weekStartFor(date);
  const semesterWeeks = calendar
    ? overviewWeeks(calendar, "semester", date)
    : [];
  const weeks =
    view === "semester"
      ? semesterWeeks
      : calendar
        ? overviewWeeks(calendar, view, date)
        : [];
  const teaching = calendar ? teachingWeekStarts(calendar) : [];
  const all = calendar
    ? (weeks.length ? weeks.map((w) => w.week) : [weekStart]).flatMap(
        (start) => {
          const entries = buildWeekEntries(start, calendar, teaching);
          return [
            ...entries,
            ...cancelledEntries(start, calendar, entries, teaching),
          ];
        },
      )
    : [];
  const personal = calendar && own && calendar.semester.routinePublishedAt;
  // Attendance is about the classes of their own half, whoever is shown.
  const classes = personal ? ownClasses(calendar, studentId) : [];
  const now = new Date();
  const marks = new Map(
    calendar?.results.map((result) => [result.classTestId, result]),
  );
  const grid = {
    weekStart,
    today,
    view,
    date,
    weeks,
    weekends: filters.weekends,
    courseInfo: Object.fromEntries(
      (calendar?.courses ?? []).map((c) => [
        c.id,
        {
          credits: c.credits,
          semesterId:
            personal && calendar?.semester.state === "active"
              ? calendar.semester.id
              : undefined,
          sessions: courseSessions(calendar!, c.id, classes, now),
          periods: calendar!.weeklyMeetings
            .filter(
              (meeting) =>
                meeting.courseId === c.id &&
                (alternatingLab(c) ||
                  c.labSwitchAfterWeek ||
                  groupsOverlap(own ?? group, meeting.labGroup)),
            )
            .map(
              (meeting) =>
                meeting.day +
                " · P" +
                meeting.firstPeriod +
                (meeting.periodCount > 1
                  ? "–P" + (meeting.firstPeriod + meeting.periodCount - 1)
                  : ""),
            ),
          tests: calendar!.classTests
            .filter(
              (test) => test.courseId === c.id && test.state !== "cancelled",
            )
            .map((test) => {
              const result = marks.get(test.id);
              return {
                id: test.id,
                slot: test.slotNumber,
                teacher:
                  c.teachers.length > 1
                    ? c.teachers.find((t) => t.id === test.teacherAssignmentId)
                        ?.teacherName
                    : undefined,
                date: test.confirmedDate,
                week: test.plannedWeek,
                topics: test.topics,
                slideCount: test.slideCount ?? null,
                result: result ?? null,
                canMark:
                  !!personal &&
                  calendar!.semester.state === "active" &&
                  !!(test.published || calendar!.semester.testsPublishedAt) &&
                  test.state === "confirmed" &&
                  !!test.confirmedDate &&
                  test.confirmedDate <= today,
              };
            }),
          photos: Object.fromEntries(
            c.teachers.map((t) => [t.teacherName, t.photo]),
          ),
          letters: Object.fromEntries(
            c.teachers.map((t) => [t.teacherName, t.shortName]),
          ),
        },
      ]),
    ),
    exams: (calendar?.finalExams ?? []).flatMap((exam) => {
      const course = calendar?.courses.find((c) => c.id === exam.courseId);
      if (
        !course ||
        (filters.kind && filters.kind !== "final") ||
        (filters.course && course.id !== filters.course) ||
        (filters.teacher &&
          !course.teachers.some((t) => t.teacherName === filters.teacher))
      )
        return [];
      return [
        {
          id: exam.id,
          code: course.code,
          date: exam.examDate,
          startTime: exam.startTime,
          endTime: exam.endTime,
          room: exam.room,
        },
      ];
    }),
    vacations: calendar?.semester.vacations ?? [],
    entries: all.filter(
      (e) =>
        matchesFilters(e, filters) &&
        groupsOverlap(group, e.labGroup) &&
        (view !== "day" || e.date === date),
    ),
  };
  const weekTitle = calendar ? weekLabel(calendar, weekStart, teaching) : "";
  const label =
    view === "month"
      ? parseDateOnly(date).toLocaleDateString("en-GB", {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        })
      : view === "semester"
        ? data?.semester.level + " · " + data?.semester.academicSession
        : view === "day"
          ? formatDateLabel(date)
          : formatWeekRange(weekStart);
  const plan = calendar?.semester.labFinals;
  const viva =
    calendar &&
    plan?.viva &&
    (view === "day"
      ? plan.viva.date === date
      : view === "week" && weekStartFor(plan.viva.date) === weekStart) &&
    !labFinalIssue(labFinalOptions(calendar), plan)
      ? plan.viva
      : null;
  const editable = canEdit && !isArchived(context);
  // Whoever reads everything would get an empty grid and no reason for it.
  const bare =
    readsAll &&
    data &&
    ![
      data.weeklyMeetings,
      data.calendarChanges,
      data.classTests,
      data.finalExams,
    ].some((rows) => rows.length);
  return (
    <WeekOptions
      value={{
        weeks: semesterWeeks,
        series: selectedSeries,
        semester: data?.semester.id ?? "",
      }}
    >
      <div className="flex h-full min-h-0 flex-col">
        <CalendarNavigation
          filters={filters}
          courses={courses}
          teachers={teachers}
          series={selectedSeries}
          options={seriesOptions}
          semesters={semesterOptions}
          semester={data?.semester}
          week={visible ? weekStart : undefined}
          group={group}
          own={own}
          home={home}
          showGroups={
            !!group ||
            all.some((e) => e.labGroup === "first" || e.labGroup === "second")
          }
          today={today}
          view={view}
          date={date}
          weekTitle={weekTitle}
          label={label}
        />
        {data && (
          <SemesterNote
            board="calendar"
            semester={data.semester}
            empty={!data.weeklyMeetings.length}
            canEdit={canEdit}
            hasCurrent={semesterOptions.some(({ state }) => state === "active")}
          />
        )}
        {viva && (
          <div className="border-line bg-selected flex flex-wrap items-center gap-x-3 border-b px-4.5 py-2 text-sm lg:px-7.5">
            <strong>Lab viva · {formatDateLabel(viva.date)}</strong>
            {group !== "second" && (
              <span>1st 30 · {formatTime12(viva.first)}</span>
            )}
            {group !== "first" && (
              <span>2nd 30 · {formatTime12(viva.second)}</span>
            )}
            <span>{viva.room}</span>
          </div>
        )}
        <div className="min-h-0 flex-1">
          {!data ? (
            <NoSemester
              series={selectedSeries}
              canEdit={canEdit}
              isAdmin={isAdmin || !!context.access.readsAll}
            />
          ) : !visible || (!canEdit && bare) ? (
            <EmptyBoard
              board="classes"
              semester={data.semester}
              seesAll={readsAll}
            />
          ) : editable ? (
            <ClassRoutineActions
              key={data.semester.id + date + view}
              data={{ ...data, results: [] }}
              seriesCode={selectedSeries}
              grid={grid}
            />
          ) : (
            <RoutineGrid {...grid} />
          )}
        </div>
      </div>
    </WeekOptions>
  );
}
