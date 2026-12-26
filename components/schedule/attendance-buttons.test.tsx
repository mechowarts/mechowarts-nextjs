// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import AttendanceButtons from "./attendance-buttons";
import { recordAttendance } from "@/lib/schedule/attendance-action";
import { occurrenceId } from "@/lib/schedule/attendance";
import type { RoutineGridEntry } from "@/lib/schedule/types";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/lib/schedule/attendance-action", () => ({
  recordAttendance: vi.fn(),
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const entry: RoutineGridEntry = {
  key: "weekly:meeting:2026-12-12",
  source: "weekly",
  kind: "class",
  courseId: "course",
  courseCode: "MTE 2101",
  courseTitle: "Thermodynamics",
  teacherNames: ["Teacher"],
  room: "301",
  date: "2026-12-12",
  day: "Sat",
  firstPeriod: 1,
  periodCount: 1,
};
const buttons = (present?: boolean) => (
  <AttendanceButtons
    entry={entry}
    today={entry.date}
    info={{
      photos: {},
      semesterId: "term",
      sessions: [{ id: occurrenceId(entry), date: entry.date, present }],
    }}
  />
);
const button = () => screen.getByRole<HTMLButtonElement>("button");

it("can be changed again before the refreshed page arrives", async () => {
  const user = userEvent.setup();
  vi.mocked(recordAttendance).mockResolvedValue({ ok: true });
  const { rerender } = render(buttons());

  await user.click(button());
  expect(button().getAttribute("aria-label")).toMatch(/^Absent/);
  expect(button().disabled).toBe(false);
  expect(refresh).toHaveBeenCalledTimes(1);

  await user.click(button());
  expect(button().getAttribute("aria-label")).toMatch(/^Present/);
  expect(recordAttendance).toHaveBeenLastCalledWith(
    expect.objectContaining({ present: null }),
  );

  // Once the page agrees, later changes made elsewhere show up here too.
  rerender(buttons());
  rerender(buttons(false));
  expect(button().getAttribute("aria-label")).toMatch(/^Absent/);
});

it("is not offered before the class starts", () => {
  const session = { id: occurrenceId(entry), date: entry.date };
  const at = (started: boolean) => (
    <AttendanceButtons
      entry={entry}
      today={entry.date}
      info={{
        photos: {},
        semesterId: "term",
        sessions: [{ ...session, started }],
      }}
    />
  );
  const { rerender } = render(at(false));
  expect(screen.queryByRole("button")).toBeNull();
  rerender(at(true));
  expect(button().getAttribute("aria-label")).toMatch(/^Present/);
});

it("goes back to the saved mark when saving fails", async () => {
  const user = userEvent.setup();
  vi.mocked(recordAttendance).mockRejectedValue(new Error("offline"));
  render(buttons());
  await user.click(button());
  expect(screen.getByRole("alert").textContent).toContain("Try again");
  expect(
    screen.getByLabelText(/Mark absent$/).getAttribute("aria-label"),
  ).toMatch(/^Present/);
  expect(refresh).not.toHaveBeenCalled();
});
