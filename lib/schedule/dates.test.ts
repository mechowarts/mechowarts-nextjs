import { describe, expect, it } from "vitest";

import {
  addDays,
  classTestTimeRange,
  dayNameForDate,
  daysBetween,
  formatDateLabel,
  formatTime12,
  formatTimeRange,
  formatDateRange,
  formatWeekRange,
  isDateString,
  isSchoolDay,
  isTimeString,
  minutesToTime,
  normalizeTime,
  parseDateOnly,
  periodEndTime,
  periodLabel,
  periodRangesOverlap,
  periodStartTime,
  relativeDay,
  startsIn,
  timeRangeToPeriods,
  timeRangesOverlap,
  timeToMinutes,
  todayInDhaka,
  utcMilliseconds,
  validatePeriodSpan,
  weekStartFor,
} from "./dates";

describe("isDateString", () => {
  it("accepts a real calendar date", () => {
    expect(isDateString("2026-12-15")).toBe(true);
  });

  it("rejects an impossible day, a short form, and text", () => {
    expect(isDateString("2026-02-30")).toBe(false);
    expect(isDateString("2026-2-5")).toBe(false);
    expect(isDateString("next monday")).toBe(false);
  });
});

describe("isTimeString", () => {
  it("accepts 00:00 through 23:59 and seconds", () => {
    expect(isTimeString("00:00")).toBe(true);
    expect(isTimeString("23:59")).toBe(true);
    expect(isTimeString("09:40:30")).toBe(true);
  });

  it("rejects out of range and short values", () => {
    expect(isTimeString("24:00")).toBe(false);
    expect(isTimeString("9:40")).toBe(false);
    expect(isTimeString("09:60")).toBe(false);
  });
});

describe("week start and day names", () => {
  it("puts any day of a week on the Saturday that starts it", () => {
    expect(weekStartFor("2026-12-15")).toBe("2026-12-12");
    expect(weekStartFor("2026-12-12")).toBe("2026-12-12");
    expect(weekStartFor("2026-12-18")).toBe("2026-12-12");
    expect(weekStartFor("2026-12-19")).toBe("2026-12-19");
  });

  it("names Thursday and Friday as non school days", () => {
    expect(dayNameForDate("2026-12-15")).toBe("Tue");
    expect(dayNameForDate("2026-12-17")).toBe("Thu");
    expect(dayNameForDate("2026-12-18")).toBe("Fri");
    expect(isSchoolDay("Thu")).toBe(false);
    expect(isSchoolDay("Fri")).toBe(false);
    expect(isSchoolDay("Wed")).toBe(true);
  });
});

describe("day arithmetic", () => {
  it("adds days across a month and a year boundary", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("counts whole days between two dates", () => {
    expect(daysBetween("2026-12-12", "2026-12-19")).toBe(7);
    expect(daysBetween("2026-12-19", "2026-12-12")).toBe(-7);
  });

  it("reads a date string as UTC midnight", () => {
    expect(parseDateOnly("2026-12-15").toISOString()).toBe(
      "2026-12-15T00:00:00.000Z",
    );
  });
});

describe("todayInDhaka", () => {
  it("uses the Dhaka day, not the UTC day, near midnight", () => {
    const lateUtc = new Date("2026-12-15T19:30:00.000Z");
    expect(lateUtc.toISOString().slice(0, 10)).toBe("2026-12-15");
    expect(todayInDhaka(lateUtc)).toBe("2026-12-16");
  });

  it("keeps the same day during Dhaka daytime", () => {
    expect(todayInDhaka(new Date("2026-12-15T06:00:00.000Z"))).toBe(
      "2026-12-15",
    );
  });
});

describe("labels", () => {
  it("formats a date and a week that shares one month", () => {
    expect(formatDateLabel("2026-12-15")).toBe("Tue, 15 Dec 2026");
    expect(formatWeekRange("2026-12-12")).toBe("12 – 18 Dec 2026");
  });

  it("names both months when a week crosses one", () => {
    expect(formatWeekRange("2026-12-26")).toBe("26 Dec – 1 Jan 2027");
  });

  it("writes a vacation the same way, also one of a single day", () => {
    expect(formatDateRange("2027-01-10", "2027-01-14")).toBe(
      "10 – 14 Jan 2027",
    );
    expect(formatDateRange("2027-01-10", "2027-01-10")).toBe("10 Jan 2027");
  });

  it("formats 12 hour times and ranges", () => {
    expect(formatTime12("00:05")).toBe("12:05 AM");
    expect(formatTime12("12:00")).toBe("12:00 PM");
    expect(formatTime12("15:20")).toBe("3:20 PM");
    expect(formatTimeRange("09:40", "10:30")).toBe("9:40 AM – 10:30 AM");
  });
});

describe("period timing", () => {
  it("takes period start times from the shared period slots", () => {
    expect(periodStartTime(1)).toBe("08:00");
    expect(periodStartTime(3)).toBe("09:40");
    expect(periodStartTime(8)).toBe("15:20");
  });

  it("ends a period block 50 minutes after each period start", () => {
    expect(periodEndTime(1, 1)).toBe("08:50");
    expect(periodEndTime(1, 2)).toBe("09:40");
    expect(periodEndTime(3, 1)).toBe("10:30");
  });

  it("labels one period, a range, and an overflowing span", () => {
    expect(periodLabel(3, 1)).toBe("P3");
    expect(periodLabel(1, 2)).toBe("P1–P2");
    expect(periodLabel(7, 3)).toBe("P7–P9");
    expect(periodLabel(8, 3)).toBe("P8+3");
  });

  it("converts minutes both ways and clamps the top of the day", () => {
    expect(timeToMinutes("09:40")).toBe(580);
    expect(minutesToTime(580)).toBe("09:40");
    expect(minutesToTime(2000)).toBe("23:59");
    expect(normalizeTime("09:40:00")).toBe("09:40");
    expect(normalizeTime(null)).toBeNull();
    expect(normalizeTime("nope")).toBeNull();
  });
});

describe("validatePeriodSpan", () => {
  it("accepts a span inside P1 to P9", () => {
    expect(validatePeriodSpan(1, 2)).toBe(true);
    expect(validatePeriodSpan(4, 3)).toBe(true);
  });

  it("rejects a span that would jump the lunch break", () => {
    expect(validatePeriodSpan(6, 2)).toBe(false);
  });

  it("rejects a span past P9 or outside the period list", () => {
    expect(validatePeriodSpan(7, 3)).toBe(true);
    expect(periodEndTime(7, 3)).toBe("17:00");
    expect(validatePeriodSpan(9, 2)).toBe(false);
    expect(validatePeriodSpan(0, 1)).toBe(false);
    expect(validatePeriodSpan(1, 9)).toBe(false);
    expect(validatePeriodSpan(1.5, 1)).toBe(false);
  });
});

describe("overlap helpers", () => {
  it("detects overlapping period blocks and touching ones", () => {
    expect(periodRangesOverlap(1, 2, 2, 2)).toBe(true);
    expect(periodRangesOverlap(1, 2, 3, 1)).toBe(false);
    expect(periodRangesOverlap(3, 1, 1, 2)).toBe(false);
  });

  it("treats back to back times as not overlapping", () => {
    const nine = utcMilliseconds("2026-12-15", "09:00");
    const ten = utcMilliseconds("2026-12-15", "10:00");
    expect(timeRangesOverlap(nine, ten, ten, ten + 3_600_000)).toBe(false);
    expect(timeRangesOverlap(nine, ten, nine + 1, ten)).toBe(true);
  });
});

describe("timeRangeToPeriods", () => {
  it("maps a clean period range back to periods", () => {
    expect(timeRangeToPeriods("09:40", "10:30")).toEqual({
      firstPeriod: 3,
      periodCount: 1,
    });
    expect(timeRangeToPeriods("08:00", "09:40")).toEqual({
      firstPeriod: 1,
      periodCount: 2,
    });
  });

  it("returns null for times that touch no period", () => {
    expect(timeRangeToPeriods("10:30", "10:50")).toBeNull();
  });

  it("maps a range that crosses the break to the periods it touches", () => {
    expect(timeRangeToPeriods("09:40", "11:40")).toEqual({
      firstPeriod: 3,
      periodCount: 2,
    });
  });
});

describe("classTestTimeRange", () => {
  it("prefers custom times when both are set", () => {
    expect(
      classTestTimeRange({
        periodStart: 3,
        periodCount: 1,
        customStartTime: "09:00",
        customEndTime: "10:30",
      }),
    ).toEqual({ startTime: "09:00", endTime: "10:30", usesCustom: true });
  });

  it("derives period times and returns null when nothing is set", () => {
    expect(
      classTestTimeRange({
        periodStart: 3,
        periodCount: 1,
        customStartTime: null,
        customEndTime: null,
      }),
    ).toEqual({ startTime: "09:40", endTime: "10:30", usesCustom: false });

    expect(
      classTestTimeRange({
        periodStart: null,
        periodCount: null,
        customStartTime: null,
        customEndTime: null,
      }),
    ).toBeNull();
  });
});

describe("utcMilliseconds", () => {
  it("reads a Dhaka date and time as UTC", () => {
    expect(utcMilliseconds("2026-12-15", "09:00")).toBe(
      Date.parse("2026-12-15T03:00:00.000Z"),
    );
  });
});

describe("relativeDay and startsIn", () => {
  it("names nearby days and leaves past ones blank", () => {
    expect(relativeDay("2026-12-24", "2026-12-24")).toBe("Today");
    expect(relativeDay("2026-12-24", "2026-12-25")).toBe("Tomorrow");
    expect(relativeDay("2026-12-24", "2027-01-03")).toBe("In 10 days");
    expect(relativeDay("2026-12-24", "2026-12-23")).toBe("");
  });

  it("counts down on the day in Dhaka time", () => {
    const date = "2026-12-24";
    const exam = {
      date,
      startMs: utcMilliseconds(date, "09:00"),
      endMs: utcMilliseconds(date, "10:00"),
    };
    const at = (day: string, time: string) =>
      startsIn(utcMilliseconds(day, time), exam);
    expect(at("2026-12-23", "23:30")).toBe("Tomorrow");
    expect(at(date, "00:30")).toBe("In 8 h 30 min");
    expect(at(date, "09:00")).toBe("Now");
    expect(at(date, "10:00")).toBe("");
  });
});
