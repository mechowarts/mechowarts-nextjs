// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { buildWeekEntries } from "@/lib/schedule/routine";
import ExamActions from "./exam-actions";
import { buildExamView } from "@/lib/schedule/exam";
import TopicTracker from "./topic-tracker";
import {
  addCalendarChangeAction,
  changeVacationAction,
  savePrivateResultAction,
  saveFinalExamAction,
  updateTopicsAction,
  saveClassTestAction,
} from "@/lib/schedule/actions";
import RoutineGrid from "./routine-grid";
import SemesterSetup from "./semester-setup";
import ClassRoutineActions from "./class-routine-actions";
import type { SemesterData } from "@/lib/schedule/types";
import { updateCourseAction, addTeacherAction } from "@/lib/schedule/actions";

vi.mock("@/lib/schedule/attendance-action", () => ({
  recordAttendance: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/schedule/actions", () => ({
  savePrivateResultAction: vi.fn().mockResolvedValue({ ok: true }),
  saveFinalExamAction: vi.fn().mockResolvedValue({ ok: true }),
  addCalendarChangeAction: vi.fn().mockResolvedValue({ ok: true }),
  changeVacationAction: vi.fn().mockResolvedValue({ ok: true }),
  updateTopicsAction: vi.fn().mockResolvedValue({ ok: true }),
  saveClassTestAction: vi.fn().mockResolvedValue({ ok: true }),
  updateCourseAction: vi.fn().mockResolvedValue({ ok: true }),
  addTeacherAction: vi.fn().mockResolvedValue({ ok: true }),
}));

afterEach(cleanup);
const data: SemesterData = {
  semester: {
    id: "semester",
    level: "2-2",
    seriesCode: "24",
    state: "draft",
    version: 2,
    firstTeachingDate: "2026-11-16",
    academicSession: "2024-2025",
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
      type: "theory",
      teachers: [],
      credits: "3.00",
      contact: "3 h/week",
      syllabus: "Sensors",
    },
  ],
  weeklyMeetings: [],
  calendarChanges: [],
  classTests: [],
  finalExams: [],
  results: [],
};
it("keeps setup and semester creation off the routine toolbar", () => {
  render(
    <ClassRoutineActions
      data={data}
      seriesCode="24"
      grid={{ ...grid, entries: [] }}
    />,
  );
  expect(
    screen.getAllByRole("button").map((b) => b.getAttribute("aria-label")),
  ).toEqual(["Add entry", "Publish routine"]);
});
it("saves semester-specific details and reuses a teacher from the directory", async () => {
  const user = userEvent.setup();
  render(
    <SemesterSetup
      data={data}
      seriesCode="24"
      directory={[{ name: "FRB", fullName: "Faisal Rahman Badal", version: 1 }]}
    />,
  );
  await user.click(screen.getByText("MTE 2205"));
  await user.click(
    screen.getByRole("button", { name: "Edit course & syllabus" }),
  );
  await user.type(screen.getByLabelText("Syllabus"), " and controls");
  await user.click(screen.getByRole("button", { name: "Save course" }));
  expect(updateCourseAction).toHaveBeenCalledWith(
    expect.objectContaining({
      semesterId: "semester",
      courseId: "course",
      seriesCode: "24",
      type: "theory",
      syllabus: "Sensors and controls",
    }),
  );
  await user.type(
    screen.getByLabelText("Assign a teacher"),
    "Faisal Rahman Badal",
  );
  await user.click(screen.getByRole("button", { name: "Assign" }));
  expect(addTeacherAction).toHaveBeenCalledWith(
    expect.objectContaining({ courseId: "course", teacherName: "FRB" }),
  );
});

const editable: SemesterData = {
  ...data,
  courses: [
    {
      ...data.courses[0],
      teachers: [
        { id: "t1", courseId: "course", teacherName: "MMA" },
        { id: "t2", courseId: "course", teacherName: "FRB" },
      ],
    },
  ],
  weeklyMeetings: [
    {
      id: "meeting",
      courseId: "course",
      teacherAssignmentId: "t2",
      secondTeacherAssignmentId: "t1",
      day: "Sun",
      firstPeriod: 6,
      periodCount: 1,
      room: "R-404",
    },
  ],
};
const weekStart = "2026-12-12";
const grid = {
  weekStart,
  today: weekStart,
  entries: buildWeekEntries(weekStart, editable),
};
it("opens the selected weekly meeting on right-click with its existing details", async () => {
  render(<ClassRoutineActions data={editable} seriesCode="24" grid={grid} />);
  const cell = screen.getByRole("button", {
    name: "Edit class MTE 2205 Sun P6",
  });
  expect(fireEvent.contextMenu(cell)).toBe(false);
  expect(
    await screen.findByRole("dialog", { name: "Edit class" }),
  ).toBeTruthy();
  expect(screen.getByDisplayValue("R-404")).toBeTruthy();
  expect(screen.getByLabelText("Teacher").textContent).toContain("FRB");
  expect(screen.getByLabelText("Second teacher").textContent).toContain("MMA");
});
it("opens an empty period at the selected day and time", async () => {
  render(<ClassRoutineActions data={editable} seriesCode="24" grid={grid} />);
  fireEvent.contextMenu(screen.getAllByTitle("Add entry")[8]);
  expect(await screen.findByRole("dialog")).toBeTruthy();
  expect(screen.getByRole("combobox", { name: "Day" }).textContent).toContain(
    "Tue",
  );
  expect(
    screen.getByRole("combobox", { name: "Start period" }).textContent,
  ).toContain("P2");
});
it("leaves the browser context menu alone for read-only grids", () => {
  render(<RoutineGrid {...grid} />);
  expect(screen.queryByRole("button", { name: /Edit/ })).toBeNull();
  expect(screen.getByText("MTE 2205").closest("[draggable=true]")).toBeNull();
  expect(fireEvent.contextMenu(screen.getByText("MTE 2205"))).toBe(true);
});

it("shows an individual entry to a student without editing controls", async () => {
  render(<RoutineGrid {...grid} />);
  fireEvent.click(screen.getByRole("button", { name: /View MTE/ }));
  expect(await screen.findByRole("dialog")).toBeTruthy();
  expect(screen.queryByText("Save entry")).toBeNull();
});
it("switches templates and confirms an exam at the selected period", async () => {
  render(<ClassRoutineActions data={editable} seriesCode="24" grid={grid} />);
  fireEvent.click(screen.getByRole("button", { name: "Add entry" }));
  fireEvent.click(screen.getByRole("button", { name: "Lab" }));
  expect(
    screen.getByRole("combobox", { name: "Periods" }).textContent,
  ).toContain("3");
  fireEvent.click(screen.getByRole("button", { name: "Exam" }));
  fireEvent.click(screen.getByRole("button", { name: "Confirm test" }));
  expect(saveClassTestAction).toHaveBeenCalledWith(
    expect.objectContaining({
      state: "confirmed",
      confirmedDate: weekStart,
      periodStart: 1,
    }),
  );
});
it("assigns just one topic in a chapter shared by two teachers", () => {
  const editor = {
    seriesCode: "24",
    semesterId: "s",
    courseId: "c",
    expectedVersion: 2,
  };
  render(
    <TopicTracker
      chapters={[
        {
          title: "Sensors",
          topics: [
            { key: "motion", text: "Motion" },
            { key: "light", text: "Light" },
          ],
        },
      ]}
      teachers={[
        { id: "first", teacherName: "MMA" },
        { id: "second", teacherName: "FRB" },
      ]}
      progress={[
        { topicKey: "motion", teacherId: "first", status: "Taught" },
        { topicKey: "light", teacherId: "second", status: "Planned" },
      ]}
      editor={editor}
    />,
  );
  expect(
    (screen.getByLabelText("Teacher for Sensors") as HTMLSelectElement).value,
  ).toBe("mixed");
  const picker = screen.getByLabelText(
    "Teacher for Light",
  ) as HTMLSelectElement;
  expect(picker.multiple).toBe(false);
  expect(picker.value).toBe("second");
  fireEvent.change(picker, { target: { value: "first" } });
  expect(updateTopicsAction).toHaveBeenLastCalledWith({
    ...editor,
    keys: ["light"],
    teacherId: "first",
  });
});

it("assigns an entire chapter without overwriting statuses", () => {
  render(
    <TopicTracker
      chapters={[
        {
          title: "Sensors",
          topics: [
            { key: "a", text: "Motion" },
            { key: "b", text: "Light" },
          ],
        },
      ]}
      teachers={[{ id: "t", teacherName: "MMA" }]}
      progress={[]}
      editor={{
        seriesCode: "24",
        semesterId: "s",
        courseId: "c",
        expectedVersion: 1,
      }}
    />,
  );
  fireEvent.change(screen.getByLabelText("Teacher for Sensors"), {
    target: { value: "t" },
  });
  expect(updateTopicsAction).toHaveBeenCalledWith({
    seriesCode: "24",
    semesterId: "s",
    courseId: "c",
    expectedVersion: 1,
    keys: ["a", "b"],
    teacherId: "t",
  });
});

it("keeps syllabus previews read only and free of inferred progress", () => {
  render(
    <TopicTracker
      tracked={false}
      chapters={[{ title: "Sensors", topics: [{ key: "a", text: "Motion" }] }]}
      teachers={[]}
      progress={[]}
    />,
  );
  expect(screen.getByText("Motion")).toBeTruthy();
  expect(screen.queryByText("Not started")).toBeNull();
  expect(screen.queryByRole("combobox")).toBeNull();
});

it("shows both weekend days consistently and keeps them read-only", () => {
  const view = render(<RoutineGrid {...grid} weekends onAdd={vi.fn()} />);
  expect(screen.getByText("Thu")).toBeTruthy();
  expect(screen.getByText("Fri")).toBeTruthy();
  expect(screen.getAllByTitle("Add entry")).toHaveLength(45);
  view.rerender(
    <RoutineGrid
      {...grid}
      weeks={[{ week: weekStart, label: "Week 1" }]}
      view="month"
    />,
  );
  expect(screen.queryByText("Fri")).toBeNull();
});
it("lets editors assign selected topics across chapters together", () => {
  render(
    <TopicTracker
      chapters={[
        {
          title: "One",
          topics: [
            { key: "1", text: "Light" },
            { key: "2", text: "Sound" },
          ],
        },
        { title: "Two", topics: [{ key: "3", text: "Motion" }] },
      ]}
      teachers={[{ id: "t", teacherName: "MMA" }]}
      progress={[]}
      editor={{
        seriesCode: "24",
        semesterId: "s",
        courseId: "c",
        expectedVersion: 1,
      }}
    />,
  );
  fireEvent.click(screen.getByLabelText("Light"));
  fireEvent.click(screen.getByLabelText("Motion"));
  fireEvent.change(screen.getByLabelText("Teacher for selection"), {
    target: { value: "t" },
  });
  expect(updateTopicsAction).toHaveBeenLastCalledWith(
    expect.objectContaining({ keys: ["1", "3"], teacherId: "t" }),
  );
});

it("saves a dropped class only for that occurrence and preserves both teachers", async () => {
  render(<ClassRoutineActions data={editable} seriesCode="24" grid={grid} />);
  const dataTransfer = { setData: vi.fn() };
  fireEvent.dragStart(screen.getByText("MTE 2205"), { dataTransfer });
  fireEvent.drop(screen.getAllByTitle("Add entry")[8], { dataTransfer });
  expect(screen.getByRole("combobox", { name: "Day" }).textContent).toContain(
    "Tue",
  );
  expect(
    screen.getByRole("combobox", { name: "Start period" }).textContent,
  ).toContain("P2");
  expect(screen.getByDisplayValue("R-404")).toBeTruthy();
  expect(screen.queryByLabelText("Repeat")).toBeNull();
  await userEvent
    .setup()
    .click(screen.getByRole("button", { name: "Save entry" }));
  expect(addCalendarChangeAction).toHaveBeenLastCalledWith(
    expect.objectContaining({
      action: "add",
      scope: "date",
      originalDate: "2026-12-13",
      targetDate: "2026-12-15",
      weeklyMeetingId: "meeting",
      firstPeriod: 2,
      teacherAssignmentId: "t2",
      secondTeacherAssignmentId: "t1",
    }),
  );
});
it("rejects a lab drop spanning a break", () => {
  const onEdit = vi.fn();
  render(
    <RoutineGrid
      {...grid}
      entries={[
        { ...grid.entries[0], kind: "lab", firstPeriod: 4, periodCount: 3 },
      ]}
      onAdd={vi.fn()}
      onEdit={onEdit}
    />,
  );
  fireEvent.dragStart(screen.getByText("MTE 2205"), {
    dataTransfer: { setData: vi.fn() },
  });
  fireEvent.drop(screen.getAllByTitle("Add entry")[8]);
  expect(onEdit).not.toHaveBeenCalled();
});
it("moves a vacation by the grabbed date and saves edits against the original range", async () => {
  const vacations = [{ name: "Break", start: weekStart, end: "2026-12-13" }];
  render(
    <ClassRoutineActions
      data={{ ...editable, semester: { ...editable.semester, vacations } }}
      seriesCode="24"
      grid={{ ...grid, vacations, entries: [] }}
    />,
  );
  fireEvent.dragStart(
    screen.getAllByRole("button", { name: "Vacation · Break" })[1],
    { dataTransfer: { setData: vi.fn() } },
  );
  fireEvent.drop(screen.getAllByTitle("Add entry")[3]);
  expect(screen.getByDisplayValue("2026-12-14")).toBeTruthy();
  expect(screen.getByDisplayValue("2026-12-15")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Vacation name"), {
    target: { value: "Winter break" },
  });
  await userEvent
    .setup()
    .click(screen.getByRole("button", { name: "Save vacation" }));
  expect(changeVacationAction).toHaveBeenCalledWith(
    expect.objectContaining({
      originalStart: weekStart,
      name: "Winter break",
      start: "2026-12-14",
      end: "2026-12-15",
      expectedVersion: 2,
    }),
  );
});

const examData: SemesterData = {
  ...editable,
  semester: { ...editable.semester, state: "active" },
  classTests: [
    {
      id: "test",
      courseId: "course",
      teacherAssignmentId: "t1",
      slotNumber: 1,
      plannedWeek: null,
      confirmedDate: "2026-12-13",
      periodStart: 1,
      periodCount: 1,
      customStartTime: null,
      customEndTime: null,
      room: "Room 3",
      topics: "Sensors",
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
};
function exams(admin: boolean, schedule = examData) {
  return (
    <ExamActions
      active
      isAdmin={admin}
      editorData={admin ? schedule : null}
      view={buildExamView(schedule, Date.parse("2026-12-10"))}
      finalMarks={{ exam: { state: "score", scoreCents: 7250, version: 2 } }}
    />
  );
}
it("opens a complete class test form from the empty section", async () => {
  const user = userEvent.setup();
  render(exams(true, editable));
  await user.click(screen.getByRole("button", { name: "Cards" }));
  expect(screen.getAllByRole("button", { name: /^Add / })).toHaveLength(3);
  await user.click(screen.getByRole("button", { name: "Add class test" }));
  expect(screen.queryByLabelText("Date")).toBeNull();
  fireEvent.change(screen.getByLabelText("Planned week"), {
    target: { value: "4" },
  });
  expect(screen.getByDisplayValue("R-404")).toBeTruthy();
  expect(
    screen.getByRole("combobox", { name: "Start period" }).textContent,
  ).toContain("P6");
  fireEvent.change(screen.getByLabelText("Room"), {
    target: { value: "Other room" },
  });
  await user.click(screen.getByRole("button", { name: "Save test" }));
  expect(saveClassTestAction).toHaveBeenCalledWith(
    expect.objectContaining({
      courseId: "course",
      teacherAssignmentId: "t1",
      confirmedDate: "2026-12-13",
      periodStart: 6,
      periodCount: 1,
      room: "Other room",
      state: "confirmed",
    }),
  );
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("edits the selected semester exam in place", async () => {
  const user = userEvent.setup();
  render(exams(true));
  await user.click(screen.getByRole("button", { name: "Cards" }));
  await user.click(
    within(screen.getByRole("region", { name: "Semester exams" })).getByRole(
      "button",
      { name: /Hall 1/ },
    ),
  );
  expect(screen.getByDisplayValue("All chapters")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Save semester exam" }));
  expect(saveFinalExamAction).toHaveBeenCalledWith(
    expect.objectContaining({ id: "exam", courseId: "course", room: "Hall 1" }),
  );
});
it.each([
  ["Semester exams", "final", "exam", "Semester exam marks", "78.5", 2],
  ["Class tests", "test", "test", "Score out of 20", "17", 0],
] as const)(
  "keeps %s private and hides management buttons",
  async (section, kind, assessmentId, label, score, expectedVersion) => {
    const user = userEvent.setup();
    render(exams(false));
    expect(screen.queryByRole("button", { name: /^Add/ })).toBeNull();
    await user.click(
      within(screen.getByRole("region", { name: section })).getByRole(
        "button",
        { name: /MTE 2205/ },
      ),
    );
    if (kind === "final") expect(screen.getByDisplayValue("72.5")).toBeTruthy();
    fireEvent.change(screen.getByLabelText(label), {
      target: { value: score },
    });
    await user.click(screen.getByRole("button", { name: "Save marks" }));
    expect(savePrivateResultAction).toHaveBeenCalledWith({
      kind,
      assessmentId,
      state: "score",
      score,
      expectedVersion,
    });
  },
);
it("keeps credits next to the course code and shows both teacher avatars", () => {
  render(
    <RoutineGrid
      {...grid}
      courseInfo={{ course: { credits: "3.00", photos: {} } }}
    />,
  );
  expect(screen.getByText("3 cr").parentElement?.textContent).toContain(
    "MTE 2205",
  );
  expect(document.querySelectorAll('[data-slot="avatar"]')).toHaveLength(2);
});

it("shows the assigned teacher on the test card and in the student dialog", async () => {
  const user = userEvent.setup();
  render(exams(false));
  const card = within(
    screen.getByRole("region", { name: "Class tests" }),
  ).getByRole("button", { name: /MTE 2205/ });
  expect(card.querySelector('[data-slot="avatar"]')).toBeTruthy();
  await user.click(card);
  expect(
    screen.getByRole("dialog").querySelector('[data-slot="avatar"]'),
  ).toBeTruthy();
});

it("folds exam sections independently and restores the entries", async () => {
  const user = userEvent.setup();
  render(exams(false));
  for (const title of [
    "Upcoming assessments",
    "Class tests",
    "Semester exams",
  ]) {
    const section = within(screen.getByRole("region", { name: title }));
    const toggle = section.getByRole("button", { expanded: true });
    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(section.queryAllByRole("listitem")).toHaveLength(0);
  }
  const tests = within(screen.getByRole("region", { name: "Class tests" }));
  await user.click(tests.getByRole("button", { expanded: false }));
  expect(tests.getAllByRole("listitem")).toHaveLength(1);
  expect(screen.getAllByRole("button", { expanded: false })).toHaveLength(2);
});

it("deletes a calendar occurrence without deleting its weekly meeting", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
  try {
    render(<ClassRoutineActions data={editable} seriesCode="24" grid={grid} />);
    const user = userEvent.setup();
    fireEvent.click(
      screen.getByRole("button", { name: "Edit class MTE 2205 Sun P6" }),
    );
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(addCalendarChangeAction).toHaveBeenLastCalledWith(
      expect.objectContaining({
        action: "remove",
        weeklyMeetingId: "meeting",
        scope: "week",
        weekStartDate: weekStart,
      }),
    );
  } finally {
    confirm.mockRestore();
  }
});

it("only adds dated classes from Calendar", async () => {
  render(<ClassRoutineActions data={editable} seriesCode="24" grid={grid} />);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Add entry" }));
  const dialog = within(screen.getByRole("dialog"));
  expect(dialog.queryByLabelText("Repeat")).toBeNull();
  await user.type(dialog.getByLabelText("Room"), "Room 302");
  await user.click(dialog.getByRole("button", { name: "Add entry" }));
  expect(addCalendarChangeAction).toHaveBeenLastCalledWith(
    expect.objectContaining({
      action: "add",
      scope: "date",
      targetDate: weekStart,
      room: "Room 302",
    }),
  );
});
