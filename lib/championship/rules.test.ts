import { expect, it } from "vitest";
import { utcMilliseconds } from "@/lib/schedule/dates";
import { dayOff, endOf, GRACE, MINUTES, nextFriday, timesOf } from "./rules";

const at = (day: string, time: string) => utcMilliseconds(day, time);

it("finds the Friday that is open or comes next", () => {
  expect(nextFriday(at("2026-12-26", "00:00"))).toBe("2027-01-01");
  expect(nextFriday(at("2027-01-01", "23:59"))).toBe("2027-01-08");
  const { opensAt, closesAt } = timesOf("2027-01-01");
  expect(nextFriday(opensAt)).toBe("2027-01-01");
  // The last answers may still arrive a moment after 10 PM.
  expect(nextFriday(closesAt + GRACE)).toBe("2027-01-01");
  expect(nextFriday(closesAt + GRACE + 1)).toBe("2027-01-08");
});

it("skips a vacation and what is before the semester", () => {
  const semester = {
    firstTeachingDate: "2026-12-28",
    vacations: [
      { name: "Winter break", start: "2027-01-08", end: "2027-01-12" },
    ],
  };
  expect(dayOff(semester, "2026-12-25")).toBe("Your semester starts after it.");
  expect(dayOff(semester, "2027-01-01")).toBeNull();
  expect(dayOff(semester, "2027-01-08")).toBe("It falls in Winter break.");
});

it("gives 25 minutes, or what is left until 10 PM", () => {
  const { closesAt } = timesOf("2027-01-01");
  const early = at("2027-01-01", "20:10");
  expect(endOf(early, closesAt) - early).toBe(MINUTES * 60_000);
  expect(endOf(at("2027-01-01", "21:48"), closesAt)).toBe(closesAt);
});
