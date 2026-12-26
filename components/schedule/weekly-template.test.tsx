// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import { labsBeside, waitsForGroup } from "@/lib/schedule/timetable";
import type { SemesterData, WeeklyMeetingView } from "@/lib/schedule/types";
import WeeklyTemplate from "./weekly-template";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));
vi.mock("@/lib/schedule/actions", () => ({}));
afterEach(cleanup);

const lab = (code: string, credits = "1.50") => ({
  id: code,
  code,
  title: code + " sessional",
  type: "lab" as const,
  credits,
  teachers: [{ id: code + "-t", courseId: code, teacherName: "FRB" }],
});
const slot = (
  course: string,
  labGroup: WeeklyMeetingView["labGroup"],
  day: WeeklyMeetingView["day"] = "Sun",
): WeeklyMeetingView => ({
  id: course + day,
  courseId: course,
  teacherAssignmentId: course + "-t",
  labGroup,
  day,
  firstPeriod: 4,
  periodCount: 3,
  room: "Lab 1",
});
const timetable = (...weeklyMeetings: WeeklyMeetingView[]): SemesterData => ({
  semester: {
    id: "semester",
    level: "2-2",
    seriesCode: "24",
    state: "draft",
    version: 1,
    firstTeachingDate: "2026-12-12",
    academicSession: "2024-2025",
    targetTeachingWeeks: 13,
    routinePublishedAt: null,
    testsPublishedAt: null,
    finalsPublishedAt: null,
  },
  courses: [lab("EEE 2202"), lab("ME 2204")],
  weeklyMeetings,
  calendarChanges: [],
  classTests: [],
  finalExams: [],
  results: [],
});

it("knows which labs the other half can have at the same time", () => {
  const half = slot("EEE 2202", "first");
  const beside = labsBeside(half, timetable(half));
  expect(beside?.labGroup).toBe("second");
  expect(beside?.labs.map(({ id }) => id)).toContain("ME 2204");

  // Neither for everybody, nor when the other half has something there.
  expect(labsBeside(slot("EEE 2202", null), timetable())).toBeNull();
  const full = timetable(half, slot("ME 2204", "second"));
  expect(labsBeside(half, full)).toBeNull();
});

it("offers the free half of a lab, with its course and group", async () => {
  const user = userEvent.setup();
  render(
    <WeeklyTemplate data={timetable(slot("EEE 2202", "first"))} editable />,
  );
  await user.click(
    screen.getByRole("button", { name: "Add a lab for 2nd 30 Sun P4" }),
  );
  await user.click(screen.getByRole("button", { name: /ME 2204/ }));
  const dialog = within(screen.getByRole("dialog"));
  expect(dialog.getByLabelText("Course").textContent).toContain("ME 2204");
  expect(dialog.getByLabelText("Lab group").textContent).toBe("2nd 30");
  expect(dialog.getByLabelText("Start period").textContent).toBe("P4");
});

it("says why a lab without a group has no second class yet", async () => {
  const user = userEvent.setup();
  const pending = slot("EEE 2202", "pending");
  const data = timetable(pending);
  expect(waitsForGroup(data.courses[0], [pending])).toBe(true);
  expect(waitsForGroup(data.courses[1], [pending])).toBe(false);
  render(<WeeklyTemplate data={data} editable />);
  await user.click(
    screen.getByRole("button", { name: "Add class or lab Mon P1" }),
  );
  expect(
    screen.getByText(/EEE 2202 needs a group for its first class/),
  ).toBeTruthy();
});
