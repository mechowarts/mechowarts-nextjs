// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import WeekPicker, { WeekOptions } from "./week-picker";
import RoutineGrid from "./routine-grid";
import {
  recordAttendance,
  recordAttendanceBatch,
} from "@/lib/schedule/attendance-action";
import { savePrivateResultAction } from "@/lib/schedule/actions";
import { occurrenceId } from "@/lib/schedule/attendance";
import type { RoutineGridEntry } from "@/lib/schedule/types";

const push = vi.fn();
vi.mock("@/lib/schedule/actions", () => ({ savePrivateResultAction: vi.fn() }));
vi.mock("@/lib/schedule/attendance-action", () => ({
  recordAttendance: vi.fn(),
  recordAttendanceBatch: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
}));
const weeks = [
  { week: "2026-12-12", label: "Week 1" },
  { week: "2026-12-19", label: "Vacation" },
];
const options = { weeks, series: "24", semester: "term" };
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  push.mockClear();
  history.replaceState(null, "", "/");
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
const grid = {
  weekStart: entry.date,
  today: entry.date,
  entries: [entry],
  weeks,
  courseInfo: {
    course: {
      photos: {},
      semesterId: "term",
      sessions: [{ id: occurrenceId(entry), date: entry.date, present: false }],
    },
  },
};

it.each(["week", "day", "month", "semester"] as const)(
  "marks attendance without opening the %s entry",
  async (view) => {
    const user = userEvent.setup();
    vi.mocked(recordAttendance).mockResolvedValue({ ok: true });
    const { rerender } = render(
      <WeekOptions value={options}>
        <RoutineGrid {...grid} date={entry.date} view={view} />
      </WeekOptions>,
    );
    const absent = screen.getByRole("button", { name: /^Absent/ });
    expect(screen.queryByRole("button", { name: /^Present/ })).toBeNull();
    await user.click(absent);
    expect(recordAttendance).toHaveBeenLastCalledWith({
      semesterId: "term",
      courseId: "course",
      occurrence: occurrenceId(entry),
      present: null,
    });
    rerender(
      <WeekOptions value={options}>
        <RoutineGrid
          {...grid}
          date={entry.date}
          view={view}
          courseInfo={{
            course: {
              ...grid.courseInfo.course,
              sessions: [{ id: occurrenceId(entry), date: entry.date }],
            },
          }}
        />
      </WeekOptions>,
    );
    expect(screen.queryByRole("button", { name: /^Absent/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: /^Present/ }));
    expect(recordAttendance).toHaveBeenLastCalledWith({
      semesterId: "term",
      courseId: "course",
      occurrence: occurrenceId(entry),
      present: false,
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  },
);

it("gives the keyboard back to the class that was open", async () => {
  const user = userEvent.setup();
  render(
    <WeekOptions value={options}>
      <RoutineGrid {...grid} date={entry.date} view="week" />
    </WeekOptions>,
  );
  const open = screen
    .getAllByRole("button")
    .find((button) => button.textContent?.includes("MTE 2101"))!;
  await user.click(open);
  expect(screen.getByRole("dialog")).toBeTruthy();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(open);
});

it("says that a class was cancelled, and can bring it back", async () => {
  const user = userEvent.setup();
  const onRestore = vi.fn();
  render(
    <WeekOptions value={options}>
      <RoutineGrid
        {...grid}
        date={entry.date}
        view="week"
        entries={[{ ...entry, cancelled: "change" }]}
        onRestore={onRestore}
      />
    </WeekOptions>,
  );
  expect(
    screen.queryByRole("button", { name: /^(Absent|Present)/ }),
  ).toBeNull();
  await user.click(screen.getByRole("button", { name: /cancelled/i }));
  await user.click(screen.getByRole("button", { name: "Bring it back" }));
  expect(onRestore).toHaveBeenCalled();
});

it("says where a class went, and what changed for one day", async () => {
  const user = userEvent.setup();
  const onRestore = vi.fn();
  render(
    <WeekOptions value={options}>
      <RoutineGrid
        {...grid}
        weeks={undefined}
        entries={[
          { ...entry, cancelled: "change", movedTo: "Mon 8:00 AM" },
          {
            ...entry,
            key: "change:change",
            source: "calendar",
            date: "2026-12-14",
            day: "Mon",
            changed: "Moved from Sat 8:00 AM, new room",
          },
        ]}
        onRestore={onRestore}
      />
    </WeekOptions>,
  );
  await user.click(screen.getByRole("button", { name: /, Moved from Sat/ }));
  const panel = screen.getByRole("dialog");
  expect(panel.textContent).toContain("Moved from Sat 8:00 AM, new room");
  // Else a phone opens its keyboard for the first field.
  expect(document.activeElement).toBe(panel);
  await user.keyboard("{Escape}");

  await user.click(screen.getByRole("button", { name: /, moved to Mon/ }));
  expect(screen.getByRole("dialog").textContent).toContain(
    "This class was moved to Mon 8:00 AM.",
  );
  await user.click(screen.getByRole("button", { name: "Move it back" }));
  expect(onRestore).toHaveBeenCalledWith(
    expect.objectContaining({ cancelled: "change" }),
  );
});

it("saves selected classes in one batch, excluding tests and future dates", async () => {
  const user = userEvent.setup();
  vi.mocked(recordAttendanceBatch).mockResolvedValue({ ok: true });
  const lab: RoutineGridEntry = {
    ...entry,
    kind: "lab",
    key: "lab",
    firstPeriod: 2,
    courseId: "lab",
    courseCode: "MTE 2102",
  };
  const future = {
    ...entry,
    key: "future",
    date: "2026-12-13",
    day: "Sun" as const,
  };
  const test = {
    ...entry,
    key: "test:id",
    kind: "test" as const,
    firstPeriod: 3,
  };
  const info = grid.courseInfo.course;
  render(
    <RoutineGrid
      {...grid}
      weeks={[]}
      entries={[entry, lab, test, future]}
      courseInfo={{
        course: {
          ...info,
          sessions: [
            ...info.sessions,
            { id: occurrenceId(future), date: future.date },
          ],
        },
        lab: { ...info, sessions: [{ id: occurrenceId(lab), date: lab.date }] },
      }}
    />,
  );
  await user.click(
    screen.getByRole("button", { name: "Mark attendance in bulk" }),
  );
  await user.click(screen.getByRole("button", { name: "Select all" }));
  await user.click(screen.getByRole("button", { name: "Mark absent" }));
  expect(recordAttendanceBatch).toHaveBeenCalledExactlyOnceWith({
    semesterId: "term",
    present: false,
    classes: [
      { courseId: "course", occurrence: occurrenceId(entry) },
      { courseId: "lab", occurrence: occurrenceId(lab) },
    ],
  });
});

it("starts the attendance planner at 90 percent", async () => {
  const user = userEvent.setup();
  render(<RoutineGrid {...grid} weeks={[]} />);
  await user.click(screen.getByRole("button", { name: /View MTE/ }));
  expect((screen.getByRole("spinbutton") as HTMLInputElement).value).toBe("90");
});

it("edits an existing private CT mark from a calendar cell", async () => {
  const user = userEvent.setup();
  vi.mocked(savePrivateResultAction).mockResolvedValue({
    ok: true,
    data: { version: 3 },
  });
  const test = { ...entry, key: "test:ct1", kind: "test" as const };
  render(
    <RoutineGrid
      {...grid}
      weeks={[]}
      entries={[test]}
      courseInfo={{
        course: {
          photos: {},
          tests: [
            {
              id: "ct1",
              date: test.date,
              slot: 1,
              week: 1,
              topics: "Heat",
              canMark: true,
              result: { state: "score", scoreCents: 1200, version: 2 },
            },
          ],
        },
      }}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Edit marks for CT 1" }));
  const score = screen.getByLabelText("Score out of 20");
  await user.clear(score);
  await user.type(score, "16.5");
  await user.click(screen.getByRole("button", { name: "Save marks" }));
  expect(savePrivateResultAction).toHaveBeenCalledWith({
    kind: "test",
    assessmentId: "ct1",
    score: "16.5",
    state: "score",
    expectedVersion: 2,
  });
});

it("does not offer attendance before the class date", () => {
  render(<RoutineGrid {...grid} today="2026-12-11" />);
  expect(screen.queryByRole("group", { name: /Attendance for/ })).toBeNull();
});

it("jumps to a vacation week while keeping calendar filters", async () => {
  history.replaceState(
    null,
    "",
    "/dashboard/schedule/class-routine?view=month&group=first&course=abc&weekends=1",
  );
  const user = userEvent.setup();
  render(
    <WeekOptions value={options}>
      <RoutineGrid
        view="month"
        weeks={weeks}
        weekStart={weeks[0].week}
        entries={[]}
      />
    </WeekOptions>,
  );
  await user.click(screen.getByRole("button", { name: /Week 1, jump/ }));
  expect(screen.getByRole("button", { name: /Week 1/, current: "date" })).toBe(
    document.activeElement,
  );
  await user.click(screen.getByRole("button", { name: /Vacation.*19/ }));
  expect(push).toHaveBeenCalledWith(
    "/dashboard/schedule/class-routine?view=week&group=first&course=abc&weekends=1&series=24&semester=term&week=2026-12-19",
  );
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("opens the Saturday week containing an arbitrary date", async () => {
  const user = userEvent.setup();
  render(
    <WeekOptions value={options}>
      <WeekPicker {...weeks[0]} />
    </WeekOptions>,
  );
  await user.click(screen.getByRole("button"));
  fireEvent.change(screen.getByLabelText("Date in week"), {
    target: { value: "2027-01-04" },
  });
  await user.click(screen.getByRole("button", { name: "Go to week" }));
  expect(push).toHaveBeenCalledWith(expect.stringContaining("week=2027-01-02"));
});
it("keeps scrollbar offsets aligned with resized sticky headings", () => {
  let resize = () => {};
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  render(<RoutineGrid weekStart={weeks[0].week} entries={[]} />);
  const corner = screen.getByText("Period");
  Object.defineProperties(corner, {
    offsetWidth: { value: 88 },
    offsetHeight: { value: 64 },
  });
  resize();
  const viewport = corner.closest<HTMLElement>(".calendar-scroll")!;
  expect(viewport.style.getPropertyValue("--calendar-axis")).toBe("88px");
  expect(viewport.style.getPropertyValue("--calendar-header")).toBe("64px");
});

it.each(["day", "week", "month", "semester"] as const)(
  "shows semester exams in %s view",
  (view) => {
    render(
      <RoutineGrid
        weekStart={entry.date}
        date={entry.date}
        view={view}
        entries={[]}
        weeks={view === "month" || view === "semester" ? weeks : []}
        exams={[
          {
            id: "exam",
            code: "MTE 2101",
            date: entry.date,
            startTime: "14:00",
            endTime: "17:00",
            room: "Hall 1",
          },
        ]}
      />,
    );
    expect(screen.getByText("MTE 2101 · Semester exam")).toBeTruthy();
    expect(screen.getByText("2:00 PM – 5:00 PM")).toBeTruthy();
    expect(screen.getByText("Hall 1")).toBeTruthy();
  },
);
