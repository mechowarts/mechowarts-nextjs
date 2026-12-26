// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import {
  activateSemesterAction,
  addCourseAction,
  addTeacherAction,
  createSemesterAction,
  deleteSemesterAction,
  deleteTeacherAction,
  endSemesterAction,
  updateSemesterAction,
} from "@/lib/schedule/actions";
import type { FinalExamView, SemesterData } from "@/lib/schedule/types";

import NewSemesterButton from "./new-semester-button";
import { semesterLabel } from "./schedule-pickers";
import SemesterSetup from "./semester-setup";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/admin/semesters",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }),
}));
vi.mock("@/lib/schedule/actions", () => {
  const ok = () => vi.fn().mockResolvedValue({ ok: true });
  return {
    activateSemesterAction: ok(),
    addCourseAction: ok(),
    addTeacherAction: ok(),
    createSemesterAction: ok(),
    deleteCourseAction: ok(),
    deleteSemesterAction: ok(),
    deleteTeacherAction: ok(),
    endSemesterAction: ok(),
    updateCourseAction: ok(),
    updateSemesterAction: ok(),
    updateTeacherAction: ok(),
  };
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const semester = {
  id: "now",
  seriesCode: "24",
  level: "2-1",
  academicSession: "2024-2025",
  firstTeachingDate: "2026-11-14",
  targetTeachingWeeks: 13,
  state: "active" as const,
  routinePublishedAt: "2026-11-10T00:00:00Z",
  testsPublishedAt: null,
  finalsPublishedAt: null,
  version: 3,
};
const running: SemesterData = {
  semester,
  courses: [
    {
      id: "a",
      code: "Chem 1127",
      title: "Chemistry",
      type: "theory",
      credits: "1.00",
      teachers: [
        {
          id: "t",
          courseId: "a",
          teacherName: "Anika Rahman",
          topicKeys: ["one"],
          slides: [{ id: "s", title: "L1", topicKeys: [], driveUrl: "" }],
        },
      ],
    },
  ],
  weeklyMeetings: [],
  calendarChanges: [],
  classTests: [],
  finalExams: [],
  results: [],
};
const draft: SemesterData = {
  ...running,
  semester: {
    ...semester,
    id: "next",
    level: "2-2",
    state: "draft",
    firstTeachingDate: "2027-06-05",
    routinePublishedAt: null,
    version: 1,
  },
  courses: [{ ...running.courses[0], teachers: [] }],
};
function setup(data: SemesterData, current: SemesterData | null = null) {
  cleanup();
  render(
    <SemesterSetup
      data={data}
      current={current}
      today="2026-12-16"
      seriesCode="24"
      directory={[
        { name: "Anika Rahman", fullName: null, version: 1 },
        { name: "FRB", fullName: "Faisal Rahman Badal", version: 1 },
      ]}
      catalog={[
        {
          code: "Math 2113",
          title: "Complex variables",
          level: "2-1",
          type: "theory",
          credits: "3.00",
          elective: false,
        },
      ]}
    />,
  );
}

it("says what activating a draft does before it happens", async () => {
  const user = userEvent.setup();
  setup(draft, running);
  await user.click(screen.getByRole("button", { name: "Activate semester" }));
  const question = screen.getByRole("alertdialog").textContent;
  expect(question).toContain("Semester 2-1 moves to the archive.");
  expect(question).toContain("It is in week 5 of 13.");
  expect(question).toContain("It starts on Sat, 5 Jun 2027.");
  expect(question).toContain("None of its courses has a teacher.");
  expect(question).toContain("It has no timetable.");
  expect(activateSemesterAction).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Activate" }));
  expect(activateSemesterAction).toHaveBeenCalledWith({
    semesterId: "next",
    seriesCode: "24",
    expectedVersion: 1,
  });
});

it("lists what a semester still needs, also when it has begun", () => {
  setup(draft, running);
  const steps = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(steps).toEqual([
    "Add the courses",
    "Give every course a teacherNone of its courses has a teacher.",
    "Fill the timetableIt has no timetable.",
    "Publish the timetable",
    "Activate the semesterStudents see nothing of a draft.",
  ]);
  expect(screen.getAllByLabelText("Done")).toHaveLength(1);

  const open = () =>
    screen.queryAllByRole("listitem").map((li) => li.textContent);
  setup({ ...draft, semester: { ...draft.semester, state: "active" } });
  expect(screen.getByRole("heading", { name: "Still to do" })).toBeTruthy();
  expect(open()).toEqual([
    "Give every course a teacherNone of its courses has a teacher.",
    "Fill the timetableIt has no timetable.",
    "Publish the timetable",
  ]);
  const lab = { ...running.courses[0], type: "lab" as const };
  setup({
    ...running,
    courses: [{ ...lab, credits: "0.75" }],
    weeklyMeetings: [
      {
        id: "w",
        courseId: "a",
        teacherAssignmentId: "t",
        day: "Sat",
        firstPeriod: 1,
        periodCount: 3,
        room: "Lab 1",
      },
    ],
  });
  expect(open()).toEqual([
    "Fill the timetableIts timetable is not complete. Chem 1127 (one alternating slot with a starting group).",
  ]);
  setup({ ...draft, semester: { ...draft.semester, state: "archived" } });
  expect(open()).toEqual([]);
});

it("says at once that a course with marks can’t be deleted", async () => {
  const user = userEvent.setup();
  const open = async (data: SemesterData) => {
    setup(data);
    await user.click(screen.getByRole("button", { name: /Chem 1127/ }));
    return screen.queryByRole("button", { name: "Delete course" });
  };
  expect(await open(running)).toBeTruthy();
  const exam = { id: "e", courseId: "a", marked: true } as FinalExamView;
  expect(await open({ ...running, finalExams: [exam] })).toBeNull();
  expect(screen.getByText(/Students saved marks in this course/)).toBeTruthy();
});

it("leaves no error behind when the details close", async () => {
  const user = userEvent.setup();
  vi.mocked(updateSemesterAction).mockResolvedValueOnce({
    ok: false,
    error: "There are no classes on Thursday and Friday.",
  });
  setup(running);
  await user.click(screen.getByRole("button", { name: "Edit semester" }));
  await user.click(
    screen.getByRole("button", { name: "Save semester details" }),
  );
  expect(screen.getByText(/no classes on Thursday/)).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByText(/no classes on Thursday/)).toBeNull();
});

it("deletes a draft, ends the current semester and brings an old one back", async () => {
  const user = userEvent.setup();
  setup(draft, running);
  await user.click(screen.getByRole("button", { name: "Delete draft" }));
  const question = within(screen.getByRole("alertdialog"));
  expect(question.getByText(/1 course and everything/)).toBeTruthy();
  await user.click(question.getByRole("button", { name: "Delete draft" }));
  expect(deleteSemesterAction).toHaveBeenCalled();

  setup(running);
  expect(screen.queryByRole("button", { name: "Delete draft" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "End this semester" }));
  await user.click(screen.getByRole("button", { name: "End semester" }));
  expect(endSemesterAction).toHaveBeenCalled();

  const old = {
    ...running,
    semester: { ...semester, id: "old", state: "archived" as const },
  };
  setup(old, { ...draft, semester: { ...draft.semester, state: "active" } });
  await user.click(
    screen.getByRole("button", { name: "Make it the current semester again" }),
  );
  expect(screen.getByRole("alertdialog").textContent).toContain(
    "Semester 2-2 becomes a draft again",
  );
  await user.click(screen.getByRole("button", { name: "Make it current" }));
  expect(activateSemesterAction).toHaveBeenCalledWith(
    expect.objectContaining({ semesterId: "old" }),
  );
});

it("suggests the next level and session, and refuses other sessions", async () => {
  const user = userEvent.setup();
  render(
    <NewSemesterButton
      seriesCode="24"
      electives={[]}
      latest={{ ...semester, level: "2-2" }}
      today="2026-12-16"
    />,
  );
  await user.click(screen.getByRole("button", { name: "New semester" }));
  expect(screen.getByLabelText("Level").textContent).toBe("3-1");
  const session = screen.getByLabelText("Academic session");
  expect((session as HTMLInputElement).value).toBe("2025-2026");
  await user.clear(session);
  await user.type(session, "sdfg");
  await user.type(screen.getByLabelText("First teaching date"), "2027-01-05");
  const create = screen.getByRole("button", { name: "Create draft semester" });
  await user.click(create);
  expect(screen.getByText(/like 2024-2025/)).toBeTruthy();
  expect(createSemesterAction).not.toHaveBeenCalled();
  await user.clear(session);
  await user.type(session, "2025-2026");
  await user.click(create);
  expect(createSemesterAction).toHaveBeenCalledWith(
    expect.objectContaining({ level: "3-1", academicSession: "2025-2026" }),
  );
});

it("shows the session of a level that is there twice", () => {
  const other = { ...semester, id: "b", academicSession: "2023-2024" };
  expect(semesterLabel(semester, [semester, other])).toContain("2024-2025");
  expect(semesterLabel(semester, [semester])).not.toContain("2024-2025");
});

it("takes a known course from the curriculum and refuses a second one", async () => {
  const user = userEvent.setup();
  setup(running);
  await user.click(screen.getByRole("button", { name: "Add course" }));
  const code = screen.getByLabelText("Code");
  await user.type(code, "chem  1127");
  expect(
    screen.getByText("Chem 1127 is in this semester already."),
  ).toBeTruthy();
  const dialog = within(screen.getByRole("dialog"));
  const add = dialog.getByRole("button", { name: "Add course" });
  expect((add as HTMLButtonElement).disabled).toBe(true);
  await user.clear(code);
  await user.type(code, "math 2113");
  expect(screen.getByText(/The syllabus comes with it/)).toBeTruthy();
  expect(screen.queryByLabelText("Title")).toBeNull();
  await user.click(add);
  expect(addCourseAction).toHaveBeenCalledWith(
    expect.objectContaining({ code: "math 2113" }),
  );
});

it("asks before a name becomes a new teacher, and before one is removed", async () => {
  const user = userEvent.setup();
  setup(running);
  await user.click(screen.getByRole("button", { name: /Chem 1127/ }));
  const field = screen.getByLabelText("Assign a teacher");
  await user.type(field, "Anika Rahmen{Enter}");
  expect(addTeacherAction).not.toHaveBeenCalled();
  expect(screen.getByText(/Did you mean one of these/)).toBeTruthy();
  await user.click(
    screen.getByRole("button", { name: "Add Anika Rahmen as a new teacher" }),
  );
  expect(addTeacherAction).toHaveBeenCalledWith(
    expect.objectContaining({ teacherName: "Anika Rahmen", isNew: true }),
  );
  await user.type(field, "faisal  rahman badal{Enter}");
  expect(addTeacherAction).toHaveBeenLastCalledWith(
    expect.objectContaining({ teacherName: "FRB", isNew: false }),
  );

  await user.click(screen.getByRole("button", { name: "Remove" }));
  const question = within(screen.getByRole("alertdialog"));
  expect(question.getByText(/1 slide of this teacher is deleted/)).toBeTruthy();
  expect(deleteTeacherAction).not.toHaveBeenCalled();
  await user.click(question.getByRole("button", { name: "Remove" }));
  expect(deleteTeacherAction).toHaveBeenCalled();
});
