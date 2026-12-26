import {
  addDays,
  todayInDhaka,
  utcMilliseconds,
  weekStartFor,
} from "@/lib/schedule/dates";
import type { SemesterOption } from "@/lib/schedule/types";

export const CHAMPIONSHIP = "/dashboard/championship";
/** The address of one Friday, for those who look after another series too. */
export const fridayHref = (day: string, series?: string) =>
  `${CHAMPIONSHIP}?day=${day}` + (series ? "&series=" + series : "");

export const PAPER_SIZE = 20;
/** With fewer questions than this there is no championship. */
export const SMALLEST_PAPER = 10;
export const MINUTES = 25;
/** An answer already on its way when the time runs out still counts. */
export const GRACE = 5000;
/** Exams this many days after the championship still count for it. */
export const LOOK_AHEAD_DAYS = 14;

/** Why a solution stays closed while a championship on its course runs. */
export const HELD =
  "Tonight’s championship covers this course. Its quick questions open again at 10 PM.";

export const timesOf = (friday: string) => ({
  opensAt: utcMilliseconds(friday, "20:00"),
  closesAt: utcMilliseconds(friday, "22:00"),
});

/** The Friday whose championship is open, or comes next. */
export function nextFriday(now: number) {
  const friday = addDays(weekStartFor(todayInDhaka(new Date(now))), 6);
  return now <= timesOf(friday).closesAt + GRACE ? friday : addDays(friday, 7);
}

/** Why a Friday has no championship, whatever the questions are. */
export function dayOff(
  {
    firstTeachingDate,
    vacations = [],
  }: Pick<SemesterOption, "firstTeachingDate" | "vacations">,
  friday: string,
) {
  if (friday < firstTeachingDate) return "Your semester starts after it.";
  const off = vacations.find(
    ({ start, end }) => start <= friday && friday <= end,
  );
  return off ? `It falls in ${off.name}.` : null;
}

/** When an attempt that starts now has to end. */
export const endOf = (now: number, closesAt: number) =>
  Math.min(now + MINUTES * 60_000, closesAt);
