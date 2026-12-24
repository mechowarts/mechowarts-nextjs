// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import ExamActions from "./exam-actions";
import ExamTableView from "./exam-table-view";
import { buildExamView } from "@/lib/schedule/exam";
import {
  publishSectionAction,
  deleteClassTestAction,
  saveWeeklyMeetingAction,
  saveClassTestAction,
  saveFinalExamAction,
} from "@/lib/schedule/actions";
import type { SemesterData } from "@/lib/schedule/types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/schedule/actions", () => ({
  publishSectionAction: vi.fn().mockResolvedValue({ ok: true }),
  saveWeeklyMeetingAction: vi.fn(),
  saveClassTestAction: vi.fn(),
  saveFinalExamAction: vi.fn(),
  deleteClassTestAction: vi.fn().mockResolvedValue({ ok: true }),
  deleteFinalExamAction: vi.fn(),
  savePrivateResultAction: vi.fn(),
}));

afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  vi.mocked(saveClassTestAction).mockResolvedValue({ ok: true });
  vi.mocked(saveFinalExamAction).mockResolvedValue({ ok: true });
});

const data: SemesterData = {
  semester: {
    id: "semester",
    seriesCode: "24",
    level: "2-2",
    academicSession: "2024-2025",
    state: "active",
    version: 2,
    firstTeachingDate: "2026-11-16",
    targetTeachingWeeks: 13,
    routinePublishedAt: null,
    testsPublishedAt: null,
    finalsPublishedAt: null,
  },
  courses: [
    {
      id: "course",
      code: "MTE 2205",
      title: "Sensors and Instrumentations",
      chapters: [
        { title: "Instruments", topics: [{ key: "sensor", text: "Sensors" }] },
      ],
      type: "theory",
      teachers: [
        {
          id: "t1",
          courseId: "course",
          teacherName: "FRB",
          topicKeys: ["sensor"],
        },
      ],
    },
    {
      id: "course2",
      code: "MTE 2207",
      title: "Thermodynamics",
      type: "theory",
      teachers: [{ id: "t2", courseId: "course2", teacherName: "MHR" }],
    },
  ],
  weeklyMeetings: [],
  calendarChanges: [],
  classTests: [
    {
      id: "test",
      courseId: "course",
      teacherAssignmentId: "t1",
      slotNumber: 1,
      plannedWeek: 2,
      plannedDay: "Sun",
      confirmedDate: "2026-11-22",
      periodStart: 1,
      periodCount: 1,
      customStartTime: null,
      customEndTime: null,
      room: "Room 3",
      topics: "Sensors",
      topicKeys: ["sensor"],
      slideCount: 3,
      state: "confirmed",
      cancellationNotice: null,
      version: 1,
    },
  ],
  finalExams: [
    {
      id: "exam",
      courseId: "course",
      examDate: "2026-12-22",
      startTime: "09:00",
      endTime: "12:00",
      room: "Hall 1",
      syllabus: "All chapters",
      version: 1,
    },
  ],
  results: [],
};

function cell(section: HTMLElement, week: string, day: string): HTMLElement {
  const target = section.querySelector<HTMLElement>(
    `[data-week="${week}"][data-day="${day}"]`,
  );
  if (!target) throw new Error("Cell not found: " + week + " " + day);
  return target;
}

it("renders class tests and semester exams by day and week", () => {
  render(<ExamTableView data={data} />);
  const tests = screen.getByRole("region", { name: "Class tests table" });
  const testRows = within(tests).getAllByRole("row");
  expect(within(testRows[0]).getAllByRole("columnheader")).toHaveLength(14);
  const weekTwo = cell(tests, "2026-11-21", "Sun");
  expect(within(weekTwo).getByText("MTE 2205")).toBeTruthy();
  expect(within(weekTwo).getByText("CT1")).toBeTruthy();
  expect(
    within(cell(tests, "2026-11-14", "Sun")).queryByText("MTE 2205"),
  ).toBeNull();

  const exams = screen.getByRole("region", { name: "Semester exams table" });
  const examCell = cell(exams, "2026-12-19", "Tue");
  expect(within(examCell).getByText("MTE 2205")).toBeTruthy();
  expect(within(examCell).getByText("Final")).toBeTruthy();
});

const withClasses: SemesterData = {
  ...data,
  weeklyMeetings: [
    {
      id: "monday",
      courseId: "course",
      teacherAssignmentId: "t1",
      day: "Mon",
      firstPeriod: 4,
      periodCount: 2,
      room: "R-404",
    },
  ],
};
it("converts the selected class on that date into a test with its teacher, room and periods", async () => {
  const user = userEvent.setup();
  render(<ExamTableView board="test" data={withClasses} />);
  await user.click(
    screen.getByRole("button", { name: "Add class test Monday Week 3" }),
  );
  const choices = within(screen.getByRole("dialog"));
  expect(choices.queryByText(/MTE 2207/)).toBeNull();
  await user.click(choices.getByRole("button", { name: /MTE 2205.*FRB/ }));
  expect(saveClassTestAction).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      semesterId: "semester",
      seriesCode: "24",
      expectedVersion: 2,
      courseId: "course",
      teacherAssignmentId: "t1",
      state: "confirmed",
      confirmedDate: "2026-11-30",
      plannedWeek: 3,
      plannedDay: "Mon",
      periodStart: 4,
      periodCount: 2,
      room: "R-404",
    }),
  );
});

it("hides earlier weeks without moving their tests into Unscheduled or resetting the teacher limit", async () => {
  const user = userEvent.setup();
  const original = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = vi.fn();
  try {
    render(
      <ExamTableView
        board="test"
        data={{
          ...withClasses,
          classTests: [
            ...data.classTests,
            {
              ...data.classTests[0],
              id: "second",
              confirmedDate: "2026-11-16",
              slotNumber: 2,
            },
          ],
        }}
      />,
    );
    const table = screen.getByRole("region", { name: "Class tests table" });
    expect(
      within(cell(table, "2026-11-14", "Mon")).getByText("CT1"),
    ).toBeTruthy();
    expect(
      within(cell(table, "2026-11-21", "Sun")).getByText("CT2"),
    ).toBeTruthy();
    screen.getByRole("combobox", { name: "Starting week" }).focus();
    await user.keyboard("{Enter}{ArrowDown}{ArrowDown}{Enter}");
    expect(table.querySelector('[data-week="2026-11-21"]')).toBeNull();
    expect(screen.queryByText(/Unscheduled/)).toBeNull();
    await user.click(
      screen.getByRole("button", { name: "Add class test Monday Week 3" }),
    );
    expect(screen.getByRole("status").textContent).toContain(
      "No eligible classes",
    );
  } finally {
    HTMLElement.prototype.scrollIntoView = original;
  }
});

it("blocks publication until each theory teacher has two scheduled tests", async () => {
  const user = userEvent.setup();
  const { rerender } = render(
    <ExamTableView board="test" data={withClasses} />,
  );
  await user.click(screen.getByRole("button", { name: "Publish class tests" }));
  expect(publishSectionAction).not.toHaveBeenCalled();
  expect(screen.getByRole("alert").textContent).toContain("FRB (1/2)");
  expect(screen.getByRole("alert").textContent).toContain("MHR (0/2)");
  rerender(
    <ExamTableView
      board="test"
      data={{
        ...withClasses,
        courses: [data.courses[0]],
        classTests: [
          ...data.classTests,
          {
            ...data.classTests[0],
            id: "second",
            confirmedDate: "2026-11-30",
            slotNumber: 2,
          },
        ],
      }}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Publish class tests" }));
  expect(publishSectionAction).toHaveBeenCalledWith({
    section: "tests",
    semesterId: "semester",
    seriesCode: "24",
    expectedVersion: 2,
  });
});

it("removes a class test from its settings", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
  try {
    const user = userEvent.setup();
    render(<ExamTableView board="test" data={withClasses} />);
    await user.click(screen.getByTitle(/Class test 1/));
    await user.click(screen.getByRole("button", { name: "Remove from slot" }));
    expect(deleteClassTestAction).toHaveBeenCalledWith({
      id: "test",
      semesterId: "semester",
      seriesCode: "24",
      expectedVersion: 2,
    });
  } finally {
    confirm.mockRestore();
  }
});

it("opens a semester exam form prefilled with the clicked cell date", async () => {
  const user = userEvent.setup();
  render(<ExamTableView data={data} />);
  const exams = screen.getByRole("region", { name: "Semester exams table" });
  await user.click(
    within(exams).getByRole("button", {
      name: "Add semester exam Tuesday Week 14",
    }),
  );
  await user.click(screen.getByRole("button", { name: /MTE 2207.*Theory/ }));
  expect((screen.getByLabelText("Date") as HTMLInputElement).value).toBe(
    "2027-02-16",
  );
});

it("opens an existing class test from its chip", async () => {
  const user = userEvent.setup();
  render(<ExamTableView data={data} />);
  await user.click(screen.getByTitle(/Class test 1/));
  expect(
    (screen.getByLabelText("Planned week") as HTMLInputElement).value,
  ).toBe("2");
  expect(screen.getByDisplayValue("Room 3")).toBeTruthy();
  const link = screen.getByRole("link", {
    name: "View in Calendar",
  }) as HTMLAnchorElement;
  expect(link.pathname).toBe("/dashboard/schedule/class-routine");
  expect(Object.fromEntries(new URLSearchParams(link.search))).toEqual({
    series: "24",
    semester: "semester",
    view: "day",
    course: "course",
    week: "2026-11-22",
  });
  expect((screen.getByLabelText("Sensors") as HTMLInputElement).checked).toBe(
    true,
  );
  expect(screen.queryByLabelText("State")).toBeNull();
});

it("moves a class test to another day and week without opening it", async () => {
  render(<ExamTableView data={data} />);
  const tests = screen.getByRole("region", { name: "Class tests table" });
  const chip = screen.getByTitle(/Class test 1/);
  const target = cell(tests, "2026-11-28", "Sun");
  fireEvent.dragStart(chip, {
    dataTransfer: { setData: vi.fn(), effectAllowed: "" },
  });
  fireEvent.dragOver(target);
  fireEvent.drop(target);
  await waitFor(() =>
    expect(saveClassTestAction).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "test",
        semesterId: "semester",
        seriesCode: "24",
        courseId: "course",
        teacherAssignmentId: "t1",
        plannedWeek: 3,
        plannedDay: "Sun",
        state: "confirmed",
        confirmedDate: "2026-11-29",
        topicKeys: ["sensor"],
        slideCount: 3,
        expectedVersion: 2,
      }),
    ),
  );
  expect(screen.queryByLabelText("Planned week")).toBeNull();
});

it("links an existing semester exam to its calendar date", async () => {
  render(<ExamTableView data={data} />);
  await userEvent.setup().click(screen.getByTitle(/Semester exam/));
  expect(
    screen.getByRole("link", { name: "View in Calendar" }).getAttribute("href"),
  ).toContain("week=2026-12-22");
});

it("moves a semester exam to another date", async () => {
  render(<ExamTableView data={data} />);
  const chip = screen.getByTitle(/Semester exam/);
  const target = document.querySelector<HTMLElement>(
    '[data-week="2027-02-13"][data-day="Tue"]',
  );
  if (!target) throw new Error("Target cell not found");
  fireEvent.dragStart(chip, {
    dataTransfer: { setData: vi.fn(), effectAllowed: "" },
  });
  fireEvent.dragOver(target);
  fireEvent.drop(target);
  await waitFor(() =>
    expect(saveFinalExamAction).toHaveBeenCalledWith({
      id: "exam",
      semesterId: "semester",
      seriesCode: "24",
      courseId: "course",
      examDate: "2027-02-16",
      startTime: "09:00",
      endTime: "12:00",
      room: "Hall 1",
      expectedVersion: 2,
    }),
  );
});

it("offers only the routine tables", async () => {
  const user = userEvent.setup();
  const scroll = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = vi.fn();
  try {
    render(
      <ExamActions
        active
        isAdmin
        routineData={data}
        editorData={data}
        view={buildExamView(data, Date.parse("2026-12-10"))}
        finalMarks={{}}
      />,
    );
    screen.getByRole("combobox", { name: "Routine table" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Timetable",
      "Class tests",
      "Lab finals",
      "Semester exams",
    ]);
  } finally {
    HTMLElement.prototype.scrollIntoView = scroll;
  }
});

it("starts semester exams after teaching and hides earlier exam weeks", async () => {
  const user = userEvent.setup();
  const scroll = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = vi.fn();
  try {
    render(<ExamTableView board="final" data={data} />);
    expect(screen.queryByText("Week 13")).toBeNull();
    expect(screen.getByText("Week 14")).toBeTruthy();
    screen.getByRole("combobox", { name: "Starting week" }).focus();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    expect(screen.queryByText("Week 14")).toBeNull();
    expect(screen.getByText("Week 15")).toBeTruthy();
    expect(screen.getByText("Week 16")).toBeTruthy();
  } finally {
    HTMLElement.prototype.scrollIntoView = scroll;
  }
});

it("shows a single weekly template with parallel labs across their periods", async () => {
  const user = userEvent.setup();
  const { default: WeeklyTemplate } = await import("./weekly-template");
  render(
    <WeeklyTemplate
      editable
      data={{
        ...data,
        courses: data.courses.map((course) => ({ ...course, type: "lab" })),
        weeklyMeetings: data.courses.map((course, index) => ({
          id: course.id,
          courseId: course.id,
          teacherAssignmentId: course.teachers[0].id,
          day: "Sat",
          firstPeriod: 1,
          periodCount: 3,
          room: "Lab",
          labGroup: index ? "second" : "first",
        })),
      }}
    />,
  );
  expect(screen.getByRole("table", { name: "Timetable" })).toBeTruthy();
  expect(screen.queryByRole("heading")).toBeNull();
  expect(
    screen.getAllByRole("rowheader").map((node) => node.textContent),
  ).toEqual(["Sat", "Sun", "Mon", "Tue", "Wed"]);
  expect(screen.getAllByRole("columnheader")).toHaveLength(10);
  const labs = screen.getAllByRole("cell");
  expect(labs).toHaveLength(2);
  for (const lab of labs) {
    expect(lab.style.gridColumn).toBe("1 / span 3");
    expect(lab.classList.contains("row-span-2")).toBe(false);
  }
  await user.click(
    screen.getByRole("button", { name: "Add class or lab Wed P4" }),
  );
  await user.click(
    within(screen.getByRole("dialog")).getByRole("button", {
      name: /MTE 2205.*Lab/,
    }),
  );
  const dialog = within(screen.getByRole("dialog"));
  expect(dialog.queryByLabelText("Repeat")).toBeNull();
  expect(dialog.queryByRole("button", { name: "Vacation" })).toBeNull();
  expect(dialog.getByLabelText("Day").textContent).toContain("Wed");
  expect(dialog.getByLabelText("Start period").textContent).toContain("P4");
});

it("opens settings in place, searches teachers, and moves a weekly entry without losing its settings", async () => {
  const { default: WeeklyTemplate } = await import("./weekly-template");
  const user = userEvent.setup();
  const meeting = {
    id: "m",
    courseId: "course",
    teacherAssignmentId: "t1",
    day: "Sun" as const,
    firstPeriod: 2,
    periodCount: 1,
    room: "A",
  };
  const course = data.courses[0];
  const timetable = {
    ...data,
    courses: [
      {
        ...course,
        credits: "3.00",
        teachers: [
          ...course.teachers,
          { id: "t3", teacherName: "Guest", courseId: course.id },
        ],
      },
    ],
    weeklyMeetings: [meeting],
  };
  const { rerender, container } = render(
    <WeeklyTemplate data={timetable} editable={false} />,
  );
  const card = within(screen.getByRole("button", { name: /MTE 2205/ }));
  expect(card.getByText("3 cr")).toBeTruthy();
  expect(card.getByText("FR")).toBeTruthy();
  expect(card.queryByText("Guest")).toBeNull();
  await user.click(screen.getByRole("button", { name: /MTE 2205/ }));
  expect(
    screen.getByRole("dialog", { name: "MTE 2205 settings" }),
  ).toBeTruthy();
  expect(screen.queryByText("Delete")).toBeNull();
  expect(
    screen.getByRole("link", { name: "View in Calendar" }).getAttribute("href"),
  ).toContain("course=course");
  await user.keyboard("{Escape}");
  rerender(<WeeklyTemplate data={timetable} editable />);
  const entry = screen.getByRole("button", { name: /MTE 2205/ });
  await user.click(entry);
  expect(
    screen.getByRole("link", { name: "View in Calendar" }).getAttribute("href"),
  ).toContain("view=day");
  await user.click(screen.getByLabelText("Second teacher"));
  await user.type(screen.getByRole("searchbox"), "gue");
  await user.click(screen.getByRole("button", { name: "Guest" }));
  expect(screen.getByLabelText("Switch in teaching week")).toBeTruthy();
  await user.keyboard("{Escape}");
  vi.mocked(saveWeeklyMeetingAction).mockResolvedValue({
    ok: true,
    data: { id: "m" },
  });
  const dataTransfer = { setData: vi.fn() };
  fireEvent.dragStart(entry, { dataTransfer });
  fireEvent.drop(container.querySelector('[data-drop-slot="Wed:4"]')!, {
    dataTransfer,
  });
  expect(saveWeeklyMeetingAction).toHaveBeenCalledWith({
    ...meeting,
    day: "Wed",
    firstPeriod: 4,
    semesterId: "semester",
    seriesCode: "24",
    expectedVersion: 2,
  });
});

it("selects only the teacher's slide topics and saves manual exclusions", async () => {
  const user = userEvent.setup();
  const topics = Array.from({ length: 11 }, (_, i) => ({
    key: "k" + i,
    text: "Topic " + i,
  }));
  const course = data.courses[0];
  const teacher = {
    ...course.teachers[0],
    topicKeys: topics.slice(0, 10).map((t) => t.key),
    slides: [
      {
        id: "slides",
        title: "Lecture 1",
        driveUrl: "https://example.org",
        topicKeys: topics.map((t) => t.key),
      },
    ],
  };
  const enriched = {
    ...data,
    courses: [
      {
        ...course,
        chapters: [{ title: "Chapter", topics }],
        teachers: [teacher],
      },
    ],
  };
  const { unmount } = render(<ExamTableView board="test" data={enriched} />);
  expect(
    screen.queryByRole("button", { name: "Add class test Sunday Week 2" }),
  ).toBeNull();
  await user.click(screen.getByTitle(/Class test 1/));
  expect(screen.queryByLabelText("Topic 10")).toBeNull();
  await user.click(screen.getByRole("checkbox", { name: "Lecture 1" }));
  expect(screen.getByText("10 selected")).toBeTruthy();
  for (const i of [7, 8, 9])
    await user.click(screen.getByLabelText("Topic " + i));
  expect(screen.getByText("7 selected")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Save test" }));
  expect(saveClassTestAction).toHaveBeenCalledWith(
    expect.objectContaining({
      slideIds: ["slides"],
      topicKeys: teacher.topicKeys.slice(0, 7),
    }),
  );
  unmount();
  const { slideIds, topicKeys } =
    vi.mocked(saveClassTestAction).mock.calls[0][0];
  render(
    <ExamTableView
      board="test"
      data={{
        ...enriched,
        classTests: [
          {
            ...data.classTests[0],
            slideIds: slideIds ?? [],
            topicKeys: topicKeys ?? [],
          },
        ],
      }}
    />,
  );
  await user.click(screen.getByTitle(/Class test 1/));
  expect(
    screen.getByRole("checkbox", { name: "Lecture 1", checked: true }),
  ).toBeTruthy();
  expect(screen.getByText("7 selected")).toBeTruthy();
  expect(
    screen.getByRole("checkbox", { name: "Topic 9", checked: false }),
  ).toBeTruthy();
});
it("offers only theory courses for semester exams", async () => {
  const user = userEvent.setup();
  const labData: SemesterData = {
    ...withClasses,
    courses: [data.courses[0], { ...data.courses[1], type: "lab" }],
    weeklyMeetings: [
      ...withClasses.weeklyMeetings,
      {
        ...withClasses.weeklyMeetings[0],
        id: "lab",
        courseId: "course2",
        teacherAssignmentId: "t2",
        firstPeriod: 1,
      },
    ],
    finalExams: [],
  };
  render(<ExamTableView board="final" data={labData} />);
  await user.click(
    screen.getByRole("button", { name: "Add semester exam Tuesday Week 14" }),
  );
  expect(screen.getByRole("button", { name: /MTE 2205.*Theory/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /MTE 2207/ })).toBeNull();
});

it("defaults a new semester exam to 2 PM-5 PM, allows editing times, and hides syllabus", async () => {
  const user = userEvent.setup();
  render(<ExamTableView board="final" data={{ ...data, finalExams: [] }} />);
  await user.click(
    screen.getByRole("button", { name: "Add semester exam Tuesday Week 14" }),
  );
  await user.click(screen.getByRole("button", { name: /MTE 2205.*Theory/ }));
  expect(screen.queryByLabelText("Syllabus")).toBeNull();
  const start = screen.getByLabelText("Start") as HTMLInputElement;
  const end = screen.getByLabelText("End") as HTMLInputElement;
  expect(start.value).toBe("14:00");
  expect(end.value).toBe("17:00");
  fireEvent.change(start, { target: { value: "15:00" } });
  fireEvent.change(end, { target: { value: "18:00" } });
  expect(screen.queryByLabelText("Syllabus")).toBeNull();
  expect(start.value).toBe("15:00");
  expect(end.value).toBe("18:00");
  await user.click(screen.getByRole("button", { name: "Save semester exam" }));
  expect(saveFinalExamAction).toHaveBeenCalledWith(
    expect.objectContaining({
      startTime: "15:00",
      endTime: "18:00",
    }),
  );
});

it("remembers the chosen starting week for semester exams", async () => {
  const user = userEvent.setup();
  const scroll = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = vi.fn();
  try {
    const { unmount } = render(<ExamTableView board="final" data={data} />);
    expect(screen.getByText("Week 14")).toBeTruthy();
    screen.getByRole("combobox", { name: "Starting week" }).focus();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    expect(screen.queryByText("Week 14")).toBeNull();
    expect(screen.getByText("Week 15")).toBeTruthy();
    expect(
      window.localStorage.getItem(
        "mechowarts:schedule:start-week:final:semester",
      ),
    ).not.toBeNull();
    unmount();
    render(<ExamTableView board="final" data={data} />);
    expect(screen.queryByText("Week 14")).toBeNull();
    expect(screen.getByText("Week 15")).toBeTruthy();
  } finally {
    HTMLElement.prototype.scrollIntoView = scroll;
  }
});

it("remembers the chosen starting week for class tests", async () => {
  const user = userEvent.setup();
  const scroll = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = vi.fn();
  try {
    const { unmount } = render(<ExamTableView board="test" data={data} />);
    screen.getByRole("combobox", { name: "Starting week" }).focus();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    expect(screen.queryByText("Week 1")).toBeNull();
    expect(screen.getByText("Week 2")).toBeTruthy();
    unmount();
    render(<ExamTableView board="test" data={data} />);
    expect(screen.queryByText("Week 1")).toBeNull();
    expect(screen.getByText("Week 2")).toBeTruthy();
  } finally {
    HTMLElement.prototype.scrollIntoView = scroll;
  }
});

it("hides empty class test weeks once every test is placed", () => {
  const template = data.classTests[0];
  const placed: SemesterData = {
    ...data,
    classTests: [
      { ...template, id: "t1a", confirmedDate: "2026-11-22" },
      { ...template, id: "t1b", confirmedDate: "2026-11-23" },
      {
        ...template,
        id: "t2a",
        courseId: "course2",
        teacherAssignmentId: "t2",
        confirmedDate: "2026-11-30",
      },
      {
        ...template,
        id: "t2b",
        courseId: "course2",
        teacherAssignmentId: "t2",
        confirmedDate: "2026-12-01",
      },
    ],
  };
  render(<ExamTableView board="test" data={placed} />);
  const tests = screen.getByRole("region", { name: "Class tests table" });
  const headers = within(tests).getAllByRole("columnheader");
  expect(headers).toHaveLength(3);
  expect(headers[1].textContent).toContain("Week 2");
  expect(headers[2].textContent).toContain("Week 3");
});

it("hides empty semester exam weeks once every final is placed", () => {
  const exam = data.finalExams[0];
  const placed: SemesterData = {
    ...data,
    finalExams: [
      { ...exam, examDate: "2027-02-23" },
      {
        ...exam,
        id: "exam2",
        courseId: "course2",
        examDate: "2027-03-09",
      },
    ],
  };
  render(<ExamTableView board="final" data={placed} />);
  const exams = screen.getByRole("region", { name: "Semester exams table" });
  const headers = within(exams).getAllByRole("columnheader");
  expect(headers).toHaveLength(3);
  expect(headers[1].textContent).toContain("Week 15");
  expect(headers[2].textContent).toContain("Week 17");
});
it("fills a single lab cell and limits lab creation and drops to three-period blocks", async () => {
  const { default: WeeklyTemplate } = await import("./weekly-template");
  const user = userEvent.setup();
  const lab = { ...data.courses[0], type: "lab" as const, credits: "1.50" };
  const meeting = {
    ...withClasses.weeklyMeetings[0],
    firstPeriod: 1,
    periodCount: 3,
    labGroup: "first" as const,
  };
  const { container } = render(
    <WeeklyTemplate
      data={{
        ...data,
        courses: [lab, data.courses[1]],
        weeklyMeetings: [meeting],
      }}
      editable
    />,
  );
  const cell = screen.getByRole("cell");
  expect(cell.classList.contains("row-span-2")).toBe(true);
  const button = within(cell).getByRole("button", { name: /MTE 2205/ });
  fireEvent.dragStart(button, { dataTransfer: { setData: vi.fn() } });
  expect(
    Array.from(container.querySelectorAll('[data-drop-slot^="Wed:"]'), (e) =>
      e.getAttribute("data-drop-slot"),
    ),
  ).toEqual(["Wed:1", "Wed:4", "Wed:7"]);
  fireEvent.dragEnd(button);
  await user.click(
    screen.getByRole("button", { name: "Add class or lab Wed P2" }),
  );
  expect(within(screen.getByRole("dialog")).queryByText(/MTE 2205/)).toBeNull();
  await user.keyboard("{Escape}");
  await user.click(
    screen.getByRole("button", { name: "Add class or lab Wed P7" }),
  );
  await user.click(screen.getByRole("button", { name: /MTE 2205.*Lab/ }));
  expect(screen.getByLabelText("Periods").textContent).toBe("3");
  expect(screen.getByLabelText("Periods").hasAttribute("disabled")).toBe(true);
});

it("adds an exam beyond the last scheduled week even when it is past the default range", async () => {
  const user = userEvent.setup();
  render(
    <ExamTableView
      board="final"
      data={{
        ...data,
        finalExams: [{ ...data.finalExams[0], examDate: "2027-03-23" }],
      }}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Show another week" }));
  await user.click(
    screen.getByRole("button", { name: "Add semester exam Tuesday Week 20" }),
  );
  await user.click(screen.getByRole("button", { name: /MTE 2207.*Theory/ }));
  await user.click(screen.getByRole("button", { name: "Save semester exam" }));
  expect(saveFinalExamAction).toHaveBeenCalledWith(
    expect.objectContaining({ courseId: "course2", examDate: "2027-03-30" }),
  );
});

it("keeps a manually added week available for moving a fully scheduled exam", async () => {
  const user = userEvent.setup();
  render(
    <ExamTableView
      board="final"
      data={{
        ...data,
        courses: [data.courses[0]],
        finalExams: [{ ...data.finalExams[0], examDate: "2027-02-23" }],
      }}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Show another week" }));
  await user.click(
    screen.getByRole("button", {
      name: "Move semester exam to Tuesday Week 16",
    }),
  );
  await user.click(screen.getByRole("button", { name: /Move MTE 2205/ }));
  await user.click(screen.getByRole("button", { name: "Save semester exam" }));
  expect(saveFinalExamAction).toHaveBeenCalledWith(
    expect.objectContaining({ id: "exam", examDate: "2027-03-02" }),
  );
});
it("counts all rolls as a complete lab and reserves a second slot only for the other 30", async () => {
  const { default: WeeklyTemplate } = await import("./weekly-template");
  const user = userEvent.setup();
  const courses = data.courses.map((c) => ({
    ...c,
    type: "lab" as const,
    credits: "1.50",
  }));
  const meeting = { ...withClasses.weeklyMeetings[0], periodCount: 3 };
  const { rerender } = render(
    <WeeklyTemplate
      data={{
        ...data,
        courses,
        weeklyMeetings: [{ ...meeting, labGroup: null }],
      }}
      editable
    />,
  );
  await user.click(
    screen.getByRole("button", { name: "Add class or lab Wed P1" }),
  );
  expect(within(screen.getByRole("dialog")).queryByText(/MTE 2205/)).toBeNull();
  await user.click(screen.getByRole("button", { name: /MTE 2207.*Lab/ }));
  expect(screen.getByLabelText("Course").textContent).toContain("MTE 2207");
  await user.keyboard("{Escape}");
  rerender(
    <WeeklyTemplate
      data={{
        ...data,
        courses,
        weeklyMeetings: [{ ...meeting, labGroup: "first" }],
      }}
      editable
    />,
  );
  expect(
    screen.queryByRole("button", { name: /Add parallel lab|Add 2nd 30/ }),
  ).toBeNull();
  await user.click(
    screen.getByRole("button", { name: "Add class or lab Wed P1" }),
  );
  await user.click(screen.getByRole("button", { name: /MTE 2205.*Lab/ }));
  const group = screen.getByLabelText("Lab group");
  expect(group.textContent).toContain("2nd 30");
  expect(group.hasAttribute("disabled")).toBe(true);
});

function student(schedule: SemesterData, now: string) {
  return (
    <ExamActions
      active
      isAdmin={false}
      initialBoard="test"
      routineData={schedule}
      editorData={null}
      view={buildExamView(schedule, Date.parse(now))}
      finalMarks={{}}
    />
  );
}

it("counts down to the next class test and asks for marks afterwards", () => {
  vi.useFakeTimers({ now: Date.parse("2026-11-20T12:00:00+06:00") });
  try {
    const { rerender } = render(student(data, "2026-11-20T12:00:00+06:00"));
    const row = () => screen.getByRole("button", { name: /MTE 2205/ });
    expect(row().textContent).toContain("In 2 days");
    rerender(student(data, "2026-11-23T12:00:00+06:00"));
    expect(row().textContent).toContain("Add marks");
    expect(screen.queryByText("My averages")).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});

it("shows the best-three average with how it was counted", () => {
  const scores = [1200, 1800, 1500, 1650];
  const tests = scores.map((_, i) => ({
    ...data.classTests[0],
    id: "test" + i,
    slotNumber: i + 1,
  }));
  const result = (count: number) => ({
    ...data,
    classTests: tests,
    results: scores.slice(0, count).map((scoreCents, i) => ({
      classTestId: "test" + i,
      state: "score" as const,
      scoreCents,
      version: 1,
    })),
  });
  const now = "2026-11-23T12:00:00+06:00";
  const { rerender } = render(student(result(2), now));
  const average = () =>
    screen.getByText("My averages").closest("section")!.textContent;
  expect(average()).toContain("2 of 3 marks added");
  rerender(student(result(3), now));
  expect(average()).toContain("Provisional · best 3 of 3");
  expect(average()).toContain("15.00 / 20");
  rerender(student(result(4), now));
  expect(average()).toContain("Final · best 3");
  expect(average()).toContain("16.50 / 20");
});

it("adds a weekend row only when something is scheduled there", () => {
  render(<ExamTableView board="test" data={data} />);
  expect(screen.queryByRole("rowheader", { name: /Thu/ })).toBeNull();
  cleanup();
  render(
    <ExamTableView
      board="test"
      data={{
        ...data,
        classTests: [
          {
            ...data.classTests[0],
            confirmedDate: "2026-11-26",
            plannedDay: null,
          },
        ],
      }}
    />,
  );
  expect(screen.getByRole("rowheader", { name: /Thu/ })).toBeTruthy();
});
