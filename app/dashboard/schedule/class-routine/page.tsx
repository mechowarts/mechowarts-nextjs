import {
  overviewWeeks,
  calendarDate,
  matchesFilters,
  weekLabel,
  type CalendarView,
} from "@/lib/schedule/calendar";
import { redirect } from "next/navigation";
import CalendarNavigation from "@/components/schedule/calendar-navigation";
import { WeekOptions } from "@/components/schedule/week-picker";
import ClassRoutineActions from "@/components/schedule/class-routine-actions";
import { alternatingLab, groupsOverlap } from "@/lib/schedule/groups";
import RoutineGrid from "@/components/schedule/routine-grid";
import SectionLocked from "@/components/schedule/section-locked";
import {
  formatWeekRange,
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
import { occurrenceId, semesterClasses } from "@/lib/schedule/attendance";
import { buildWeekEntries } from "@/lib/schedule/routine";
import { requireStudent } from "@/lib/student-session";

function value(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ClassRoutinePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStudent();
  const params = await searchParams;
  const context = await getSchedulePageContext({
    routineOnly: true,
    series: value(params.series),
    semester: value(params.semester),
  });
  if (!context) redirect("/dashboard");

  const { canEdit, seriesOptions, selectedSeries, semesterOptions, data } =
    context;
  const initialWeek = defaultWeekStart(data, value(params.week));
  const requested = value(params.group);
  const group =
    requested === "first" || requested === "second" ? requested : null;
  const today = todayInDhaka();
  const visible = data && (data.semester.routinePublishedAt || canEdit);
  const mode = value(params.view);
  const view: CalendarView =
    mode === "month" || mode === "semester" || mode === "day" ? mode : "week";
  const requestedDate = value(params.week);
  const anchor =
    requestedDate && isDateString(requestedDate)
      ? requestedDate
      : weekStartFor(today) === initialWeek
        ? today
        : (data?.semester.firstTeachingDate ?? initialWeek);
  const calendar =
    visible && data
      ? canEdit || data.semester.testsPublishedAt
        ? data
        : { ...data, classTests: data.classTests.filter((t) => t.published) }
      : null;
  const courses =
    calendar?.courses.map((c) => ({
      id: c.id,
      code: c.code,
      title: c.title,
    })) ?? [];
  const teachers = [
    ...new Set(
      calendar?.courses.flatMap((c) => c.teachers.map((t) => t.teacherName)),
    ),
  ].sort();
  const kind = value(params.kind) ?? "";
  const filters = {
    weekends: value(params.weekends) === "1",
    kind: ["class", "lab", "test"].includes(kind) ? kind : "",
    course: courses.find((c) => c.id === value(params.course))?.id ?? "",
    teacher: teachers.find((t) => t === value(params.teacher)) ?? "",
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
  const all = calendar
    ? (weeks.length ? weeks.map((w) => w.week) : [weekStart]).flatMap((start) =>
        buildWeekEntries(start, calendar),
      )
    : [];
  const personal =
    calendar &&
    !context.access.isAdmin &&
    context.access.ownSeries === selectedSeries &&
    calendar.semester.routinePublishedAt;
  const sessions = personal ? semesterClasses(calendar) : [];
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
          sessions: sessions
            .filter(
              (entry) =>
                entry.courseId === c.id && groupsOverlap(group, entry.labGroup),
            )
            .map((entry) => ({
              id: occurrenceId(entry),
              date: entry.date,
              group: entry.labGroup,
              present: calendar?.attendance?.find(
                (row) =>
                  row.courseId === c.id &&
                  row.occurrence === occurrenceId(entry),
              )?.present,
            })),
          periods: calendar!.weeklyMeetings
            .filter(
              (meeting) =>
                meeting.courseId === c.id &&
                (alternatingLab(c) ||
                  c.labSwitchAfterWeek ||
                  groupsOverlap(group, meeting.labGroup)),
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
        },
      ]),
    ),
    vacations: calendar?.semester.vacations ?? [],
    entries: all.filter(
      (e) =>
        matchesFilters(e, filters) &&
        groupsOverlap(group, e.labGroup) &&
        (view !== "day" || e.date === date),
    ),
  };
  const weekTitle = calendar ? weekLabel(calendar, weekStart) : "";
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
  const editable = canEdit && !isArchived(context);
  return (
    <WeekOptions
      value={{
        weeks: semesterWeeks,
        series: selectedSeries,
        semester: data?.semester.id ?? "",
      }}
    >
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
      {!data ? (
        <p className="p-8 text-center">
          {!seriesOptions.length
            ? "Your series is not configured yet"
            : canEdit
              ? "Create a draft in Semester setup."
              : "No semester published yet"}
        </p>
      ) : !visible ? (
        <SectionLocked section="routine" canEdit={false} />
      ) : editable ? (
        <ClassRoutineActions
          key={data.semester.id + date + view}
          data={{ ...data, results: [], finalExams: [] }}
          seriesCode={selectedSeries}
          grid={grid}
        />
      ) : (
        <RoutineGrid {...grid} />
      )}
    </WeekOptions>
  );
}
