import "server-only";

import { canEditSeries, type ScheduleAccess } from "./access";
import { getDashboardAccess } from "./dashboard-access";
import {
  getBusyElsewhere,
  getMarked,
  loadSemesterData,
  getSemesterOptions,
  preloadSemesters,
} from "./queries";
import { getStudentSession } from "@/lib/student-session";
import { weekStartFor, isDateString, todayInDhaka } from "./dates";
import { teachingWeekStarts } from "./routine";
import type { SemesterData, SemesterOption, SeriesOption } from "./types";

export interface SchedulePageContext {
  access: ScheduleAccess;
  canEdit: boolean;
  /** Drafts and what is not published show too. */
  readsAll: boolean;
  seriesOptions: SeriesOption[];
  selectedSeries: string;
  selectedSeriesLabel: string;
  semesterOptions: SemesterOption[];
  selectedSemester: SemesterOption | null;
  data: SemesterData | null;
}

export function pickSeries(
  access: ScheduleAccess,
  requested: string | undefined,
) {
  const options = access.series;
  if (options.length === 0) return "";
  if (requested && options.some((option) => option.code === requested)) {
    return requested;
  }
  if (options.some((option) => option.code === access.ownSeries)) {
    return access.ownSeries;
  }
  return options[0].code;
}

export function pickSemester(
  options: SemesterOption[],
  requested: string | undefined,
) {
  if (options.length === 0) return null;
  if (requested) {
    const match = options.find((option) => option.id === requested);
    if (match) return match;
  }
  const active = options.find((option) => option.state === "active");
  if (active) return active;
  return options[0];
}

/** Loads the likely semesters alongside the access check, not after it. */
export async function preloadOwnSemesters(requested?: string) {
  const session = await getStudentSession();
  if (!session?.allowed || !session.profile || session.pendingApproval) return;
  const { roll, email } = session.profile;
  preloadSemesters(requested ?? (roll ?? email).slice(0, 2));
}

export async function getSchedulePageContext(
  input: {
    series?: string;
    semester?: string;
    routineOnly?: boolean;
    includeFinals?: boolean;
  },
  adminAccess?: ScheduleAccess,
): Promise<SchedulePageContext | null> {
  if (!adminAccess) await preloadOwnSemesters(input.series);
  const access = adminAccess ?? (await getDashboardAccess());
  if (!access) return null;

  const selectedSeries = pickSeries(access, input.series);
  const canEdit = selectedSeries
    ? canEditSeries(access, selectedSeries)
    : false;
  const readsAll = canEdit || !!access.readsAll;
  const semesterOptions = selectedSeries
    ? await getSemesterOptions(selectedSeries, readsAll)
    : [];
  const selectedSemester = pickSemester(semesterOptions, input.semester);
  const plans = canEdit && selectedSemester?.state !== "archived";
  const [data, elsewhere, marked] = await Promise.all([
    selectedSemester
      ? loadSemesterData(
          selectedSemester,
          access.isAdmin || access.ownSeries !== selectedSeries
            ? null
            : access.studentId,
          input.routineOnly,
          input.includeFinals,
          canEdit || !input.routineOnly,
        )
      : null,
    plans ? getBusyElsewhere(selectedSeries) : undefined,
    plans && selectedSemester ? getMarked(selectedSemester.id) : undefined,
  ]);

  return {
    access,
    canEdit,
    readsAll,
    seriesOptions: access.series,
    selectedSeries,
    selectedSeriesLabel: selectedSeries
      ? `${selectedSeries} Series`
      : "Series not configured",
    semesterOptions,
    selectedSemester,
    data: data && {
      ...data,
      elsewhere,
      ...(marked && {
        classTests: data.classTests.map((test) => ({
          ...test,
          marked: marked.has(test.id),
        })),
        finalExams: data.finalExams.map((exam) => ({
          ...exam,
          marked: marked.has(exam.id),
        })),
      }),
    },
  };
}

export function defaultWeekStart(
  data: SemesterData | null,
  requested?: string,
) {
  if (requested && isDateString(requested)) {
    return weekStartFor(requested);
  }
  const today = todayInDhaka();
  if (!data) return weekStartFor(today);
  const firstWeek = weekStartFor(data.semester.firstTeachingDate);
  if (today < firstWeek) return firstWeek;
  // One that is over opens at its last classes, not at an empty week.
  const last =
    data.semester.state === "archived" && teachingWeekStarts(data).at(-1);
  if (last && last < today) return last;
  return weekStartFor(today);
}

export function isArchived(context: SchedulePageContext) {
  return context.data?.semester.state === "archived";
}

export function isReadOnly(context: SchedulePageContext) {
  return !context.canEdit || isArchived(context);
}
