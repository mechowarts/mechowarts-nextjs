import { PERIOD_SLOTS } from "@/constants";
import { duration } from "@/lib/focus/format";
import type { ScheduleDayName } from "./types";

export const DHAKA_TIME_ZONE = "Asia/Dhaka";
export const SCHOOL_DAYS: ScheduleDayName[] = [
  "Sat",
  "Sun",
  "Mon",
  "Tue",
  "Wed",
];
export const DAY_OFFSETS: Record<ScheduleDayName, number> = {
  Sat: 0,
  Sun: 1,
  Mon: 2,
  Tue: 3,
  Wed: 4,
};

export const PERIOD_START_MINUTES: Record<number, number> = {
  1: 8 * 60,
  2: 8 * 60 + 50,
  3: 9 * 60 + 40,
  4: 10 * 60 + 50,
  5: 11 * 60 + 40,
  6: 12 * 60 + 30,
  7: 14 * 60 + 30,
  8: 15 * 60 + 20,
  9: 16 * 60 + 10,
};

export const PERIOD_DURATION_MINUTES = 50;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;

export function isDateString(value: string) {
  if (!DATE_PATTERN.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && formatDateOnly(d) === value;
}

export function isTimeString(value: string) {
  return TIME_PATTERN.test(value);
}

export function parseDateOnly(value: string) {
  return new Date(`${value}T00:00:00Z`);
}

export function formatDateOnly(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(dateString: string, days: number) {
  const date = parseDateOnly(dateString);
  date.setUTCDate(date.getUTCDate() + days);
  return formatDateOnly(date);
}

export function weekdayIndex(dateString: string) {
  return parseDateOnly(dateString).getUTCDay();
}

export function dayNameForDate(
  dateString: string,
): ScheduleDayName | "Thu" | "Fri" {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
  return names[weekdayIndex(dateString)];
}

export function isSchoolDay(day: string): day is ScheduleDayName {
  return (SCHOOL_DAYS as string[]).includes(day);
}

export function weekStartFor(dateString: string) {
  const offset = (weekdayIndex(dateString) + 1) % 7;
  return addDays(dateString, -offset);
}

export function daysBetween(start: string, end: string) {
  return Math.round(
    (parseDateOnly(end).getTime() - parseDateOnly(start).getTime()) /
      86_400_000,
  );
}

/** "Today", "Tomorrow", "In 3 days", or an empty string for past dates. */
export function relativeDay(today: string, date: string) {
  const days = daysBetween(today, date);
  if (days < 0) return "";
  if (days === 0) return "Today";
  return days === 1 ? "Tomorrow" : "In " + days + " days";
}

/** How far off something is: "Now", "In 45 min", "Tomorrow" or "In 3 days". */
export function startsIn(
  now: number,
  { date, startMs, endMs }: { date: string; startMs: number; endMs: number },
) {
  if (now >= endMs) return "";
  if (now >= startMs) return "Now";
  const today = todayInDhaka(new Date(now));
  return date === today
    ? "In " + duration(Math.ceil((startMs - now) / 60_000))
    : relativeDay(today, date);
}

export function todayInDhaka(now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: DHAKA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function formatDateLabel(dateString: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parseDateOnly(dateString));
}

export function formatShortDate(dateString: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  }).format(parseDateOnly(dateString));
}

/** "today", "tomorrow", "on Monday" within a week, then "on 12 January". */
export function formatDayPhrase(today: string, date: string) {
  const days = daysBetween(today, date);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  const parts: Intl.DateTimeFormatOptions =
    days > 1 && days < 7
      ? { weekday: "long" }
      : { day: "numeric", month: "long" };
  return (
    "on " +
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...parts }).format(
      parseDateOnly(date),
    )
  );
}

export function formatWeekRange(weekStart: string) {
  const weekEnd = addDays(weekStart, 6);
  const start = parseDateOnly(weekStart);
  const end = parseDateOnly(weekEnd);
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  if (sameMonth && sameYear) {
    const startDay = start.getUTCDate();
    const endText = new Intl.DateTimeFormat("en-GB", {
      timeZone: "UTC",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(end);
    return `${startDay} – ${endText}`;
  }
  return `${formatShortDate(weekStart)} – ${formatShortDate(weekEnd)}, ${end.getUTCFullYear()}`;
}

export function normalizeTime(timeValue: string | null | undefined) {
  if (!timeValue) return null;
  const trimmed = timeValue.slice(0, 5);
  return TIME_PATTERN.test(trimmed) ? trimmed : null;
}

export function timeToMinutes(timeValue: string) {
  const normalized = normalizeTime(timeValue);
  if (!normalized) return 0;
  const [h, m] = normalized.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number) {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTime12(timeValue: string) {
  const normalized = normalizeTime(timeValue);
  if (!normalized) return "";
  const [h, m] = normalized.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatTimeRange(start: string, end: string) {
  return `${formatTime12(start)} – ${formatTime12(end)}`;
}

export function periodStartTime(period: number) {
  const slot = PERIOD_SLOTS.find((s) => s.period === period);
  return slot?.time ?? minutesToTime(PERIOD_START_MINUTES[period] ?? 8 * 60);
}

export function periodEndTime(periodStart: number, periodCount: number) {
  const startMinutes = PERIOD_START_MINUTES[periodStart];
  if (startMinutes === undefined) {
    return periodStartTime(periodStart);
  }
  return minutesToTime(startMinutes + periodCount * PERIOD_DURATION_MINUTES);
}

export function periodLabel(periodStart: number, periodCount: number) {
  const end = periodStart + periodCount - 1;
  if (periodCount <= 1) return `P${periodStart}`;
  if (end <= 9) return `P${periodStart}–P${end}`;
  return `P${periodStart}+${periodCount}`;
}

export function classTestTimeRange(test: {
  periodStart: number | null;
  periodCount: number | null;
  customStartTime: string | null;
  customEndTime: string | null;
}) {
  if (test.customStartTime && test.customEndTime) {
    return {
      startTime: normalizeTime(test.customStartTime) ?? "08:00",
      endTime: normalizeTime(test.customEndTime) ?? "09:00",
      usesCustom: true,
    };
  }
  if (test.periodStart !== null && test.periodCount !== null) {
    return {
      startTime: periodStartTime(test.periodStart),
      endTime: periodEndTime(test.periodStart, test.periodCount),
      usesCustom: false,
    };
  }
  return null;
}

export function utcMilliseconds(dateString: string, timeValue: string) {
  const normalized = normalizeTime(timeValue) ?? "00:00";
  return Date.parse(`${dateString}T${normalized}:00+06:00`);
}

export function formatDhakaDateTime(dateString: string, timeValue: string) {
  const normalized = normalizeTime(timeValue) ?? "00:00";
  return `${formatDateLabel(dateString)} · ${formatTime12(normalized)}`;
}

export function validatePeriodSpan(firstPeriod: number, periodCount: number) {
  if (!Number.isInteger(firstPeriod) || !Number.isInteger(periodCount))
    return false;
  if (firstPeriod < 1 || firstPeriod > 9) return false;
  if (periodCount < 1 || periodCount > 9) return false;
  if (firstPeriod + periodCount - 1 > 9) return false;
  for (let p = firstPeriod; p < firstPeriod + periodCount - 1; p += 1) {
    const currentStart = PERIOD_START_MINUTES[p];
    const nextStart = PERIOD_START_MINUTES[p + 1];
    if (nextStart - currentStart !== PERIOD_DURATION_MINUTES) return false;
  }
  return true;
}

export function periodRangesOverlap(
  aStart: number,
  aCount: number,
  bStart: number,
  bCount: number,
) {
  const aEnd = aStart + aCount - 1;
  const bEnd = bStart + bCount - 1;
  return aStart <= bEnd && bStart <= aEnd;
}

export function timeRangesOverlap(
  aStartMs: number,
  aEndMs: number,
  bStartMs: number,
  bEndMs: number,
) {
  return aStartMs < bEndMs && bStartMs < aEndMs;
}

export function timeRangeToPeriods(startTime: string, endTime: string) {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  const periods: number[] = [];
  for (let p = 1; p <= 9; p += 1) {
    const periodStart = PERIOD_START_MINUTES[p];
    const periodEnd = periodStart + PERIOD_DURATION_MINUTES;
    if (periodStart < end && start < periodEnd) {
      periods.push(p);
    }
  }
  if (periods.length === 0) return null;
  let contiguous = true;
  for (let i = 1; i < periods.length; i += 1) {
    if (periods[i] !== periods[i - 1] + 1) contiguous = false;
  }
  if (!contiguous) return null;
  return { firstPeriod: periods[0], periodCount: periods.length };
}

export function dayOffset(day: ScheduleDayName) {
  return DAY_OFFSETS[day];
}
