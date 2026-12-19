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
  saveClassTestAction,
  saveFinalExamAction,
} from "@/lib/schedule/actions";
import type { SemesterData } from "@/lib/schedule/types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/schedule/actions", () => ({
  saveClassTestAction: vi.fn(),
  saveFinalExamAction: vi.fn(),
  deleteClassTestAction: vi.fn(),
  deleteFinalExamAction: vi.fn(),
  savePrivateResultAction: vi.fn(),
}));

afterEach(cleanup);
beforeEach(() => {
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
      teachers: [{ id: "t1", courseId: "course", teacherName: "FRB" }],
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

it("opens a class test form prefilled from the clicked cell", async () => {
  const user = userEvent.setup();
  render(<ExamTableView data={data} />);
  const tests = screen.getByRole("region", { name: "Class tests table" });
  await user.click(
    within(tests).getByRole("button", {
      name: "Add class test Monday Week 3",
    }),
  );
  expect(
    (screen.getByLabelText("Planned week") as HTMLInputElement).value,
  ).toBe("3");
  expect(
    screen.getByRole("combobox", { name: "Planned day" }).textContent,
  ).toContain("Mon");
  expect(screen.getByRole("status").textContent).toContain("Mon, 30 Nov 2026");
});

it("opens a semester exam form prefilled with the clicked cell date", async () => {
  const user = userEvent.setup();
  render(<ExamTableView data={data} />);
  const exams = screen.getByRole("region", { name: "Semester exams table" });
  await user.click(
    within(exams).getByRole("button", {
      name: "Add semester exam Tuesday Exam week 1",
    }),
  );
  expect((screen.getByLabelText("Date") as HTMLInputElement).value).toBe(
    "2027-02-16",
  );
});

it("shows only weekday lab quizzes and opens student details without editing", async () => {
  const onView = vi.fn();
  const lab = { ...data.courses[1], type: "lab" as const };
  const quiz = {
    ...data.classTests[0],
    id: "quiz",
    courseId: lab.id,
    teacherAssignmentId: "t2",
  };
  render(
    <ExamTableView
      board="quiz"
      onView={onView}
      data={{
        ...data,
        courses: [data.courses[0], lab],
        classTests: [...data.classTests, quiz],
      }}
    />,
  );
  expect(screen.queryByText("Thu")).toBeNull();
  expect(screen.queryByText("Fri")).toBeNull();
  expect(screen.queryByText("MTE 2205")).toBeNull();
  expect(screen.queryByRole("button", { name: /Add / })).toBeNull();
  await userEvent.setup().click(screen.getByTitle(/Lab quiz 1/));
  expect(onView).toHaveBeenCalledWith("test", "quiz");
});

it("opens an existing class test from its chip", async () => {
  const user = userEvent.setup();
  render(<ExamTableView data={data} />);
  await user.click(screen.getByTitle(/Class test 1/));
  expect(
    (screen.getByLabelText("Planned week") as HTMLInputElement).value,
  ).toBe("2");
  expect(screen.getByDisplayValue("Room 3")).toBeTruthy();
  expect((screen.getByLabelText("Sensors") as HTMLInputElement).checked).toBe(
    true,
  );
  expect(
    (screen.getByLabelText("Lecture slides to study") as HTMLInputElement)
      .value,
  ).toBe("3");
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
      syllabus: "All chapters",
      expectedVersion: 2,
    }),
  );
});

it("opens editors in the table view and can switch to cards", async () => {
  const user = userEvent.setup();
  render(
    <ExamActions
      active
      isAdmin
      editorData={data}
      view={buildExamView(data, Date.parse("2026-12-10"))}
      finalMarks={{}}
    />,
  );
  expect(
    screen.getByRole("region", { name: "Class tests table" }),
  ).toBeTruthy();
  expect(screen.queryByRole("region", { name: "Class tests" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Cards" }));
  expect(screen.getByRole("region", { name: "Class tests" })).toBeTruthy();
  expect(
    screen.queryByRole("region", { name: "Class tests table" }),
  ).toBeNull();
  await user.click(screen.getByRole("button", { name: "Table" }));
  expect(
    screen.getByRole("region", { name: "Class tests table" }),
  ).toBeTruthy();
});
