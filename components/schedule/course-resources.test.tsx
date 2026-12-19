// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import CourseBooks from "./course-books";
import AdminPanel from "@/components/admin/admin-panel";
import CurriculumEditor from "@/components/admin/curriculum-editor";
import {
  changeCourseBookAction,
  saveLectureSlideAction,
  setSlideCoverageAction,
  setStudyProgressAction,
  updateCourseAction,
} from "@/lib/schedule/actions";
import CourseSyllabus from "./course-syllabus";
import LectureSlides from "./lecture-slides";
import SlideProgress from "./slide-progress";
import { splitSyllabus } from "@/lib/schedule/syllabus";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/schedule/actions", () => ({
  changeCourseBookAction: vi.fn().mockResolvedValue({ ok: true }),
  saveLectureSlideAction: vi.fn().mockResolvedValue({ ok: true }),
  setSlideCoverageAction: vi.fn().mockResolvedValue({ ok: true }),
  setStudyProgressAction: vi.fn().mockResolvedValue({ ok: true }),
  updateCourseAction: vi.fn().mockResolvedValue({ ok: true }),
}));
afterEach(cleanup);

const teachers = [{ id: "teacher", teacherName: "Dr. Rahman" }];
const chapters = [
  {
    title: "Sensors",
    topics: [{ key: "angle", text: "Angular displacement" }],
  },
];
const editor = {
  courseId: "course",
  seriesCode: "24",
  semesterId: "semester",
  expectedVersion: 3,
};
const course = {
  title: "Instrumentation",
  code: "MTE 2205",
  syllabus: "Sensors: Angular displacement",
  version: 3,
};

const slide = {
  taughtTopicKeys: [],
  taughtWithoutTopics: false,
  id: "slide",
  courseId: "course",
  teacherAssignmentId: "teacher",
  title: "Measurement basics",
  topicKeys: ["angle", "speed", "feedback"],
  sortOrder: 0,
  version: 1,
  driveUrl: "https://drive.google.com/file/d/abc123/view",
};

it("opens teacher and chapter levels and lists each matching slide once with all of its topics", async () => {
  const user = userEvent.setup();
  render(
    <LectureSlides
      teachers={[...teachers, { id: "second", teacherName: "Dr. Ahmed" }]}
      topics={[
        {
          title: "Sensors",
          topics: [...chapters[0].topics, { key: "speed", text: "Speed" }],
        },
        { title: "Control", topics: [{ key: "feedback", text: "Feedback" }] },
        { title: "Robotics", topics: [{ key: "robot", text: "Robot arm" }] },
      ]}
      assignments={[{ teacherId: "second", topicKey: "robot" }]}
      slides={[slide]}
    />,
  );
  const first = screen.getByRole("button", { name: /Dr. Rahman/ });
  expect(first.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByRole("button", { name: /Sensors/ })).toBeNull();
  await user.click(first);
  expect(screen.queryByText(slide.title)).toBeNull();
  expect(screen.queryByRole("button", { name: /Robotics/ })).toBeNull();
  await user.click(screen.getByRole("button", { name: /Sensors/ }));
  expect(screen.getAllByText(slide.title)).toHaveLength(1);
  const topics = within(
    screen.getByRole("list", { name: "Topics for " + slide.title }),
  );
  expect(topics.getAllByRole("listitem")).toHaveLength(2);
  const expand = screen.getByRole("button", { name: /Show 1 more topic for/ });
  expect(expand.textContent).toBe("+1");
  await user.click(expand);
  expect(
    topics.getAllByRole("listitem").map((item) => item.textContent),
  ).toEqual(["Angular displacement", "Speed", "Feedback"]);
  await user.click(expand);
  expect(topics.getAllByRole("listitem")).toHaveLength(2);
  expect(
    screen.getByRole("link", { name: /Preview/ }).getAttribute("href"),
  ).toContain("/abc123/preview");
  expect(screen.getByRole("link", { name: /Download/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Edit/ })).toBeNull();
  await user.click(screen.getByRole("button", { name: /Control/ }));
  expect(screen.getAllByText(slide.title)).toHaveLength(2);
  await user.click(first);
  await user.click(screen.getByRole("button", { name: /Dr. Ahmed/ }));
  await user.click(screen.getByRole("button", { name: /Robotics/ }));
  expect(screen.getByText("No resources for this chapter yet.")).toBeTruthy();
  expect(screen.queryByText(slide.title)).toBeNull();
});

it("keeps untagged and outdated slides accessible for editing", async () => {
  const user = userEvent.setup();
  render(
    <LectureSlides
      teachers={teachers}
      topics={chapters}
      editor={editor}
      slides={[
        { ...slide, topicKeys: [] },
        { ...slide, id: "old", title: "Earlier notes", topicKeys: ["removed"] },
      ]}
    />,
  );
  await user.click(screen.getByRole("button", { name: /Dr. Rahman/ }));
  await user.click(screen.getByRole("button", { name: /Other resources/ }));
  expect(screen.getByText("Earlier notes")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Edit " + slide.title }));
  expect(
    screen.getByRole("dialog", { name: "Edit lecture slide" }),
  ).toBeTruthy();
  expect(screen.getByDisplayValue(slide.title)).toBeTruthy();
});

it("keeps the topic list out of the course page until the syllabus opens", async () => {
  const user = userEvent.setup();
  render(
    <CourseSyllabus
      code={course.code}
      syllabus={course.syllabus}
      chapters={chapters}
      progress={[]}
      teachers={teachers}
    />,
  );
  expect(screen.queryByText("Angular displacement")).toBeNull();
  await user.click(screen.getByRole("button", { name: "View syllabus" }));
  const modal = within(screen.getByRole("dialog", { name: /MTE 2205/ }));
  expect(modal.queryByText("Angular displacement")).toBeNull();
  await user.click(modal.getByRole("button", { name: /Sensors/ }));
  expect(modal.getByText("Angular displacement")).toBeTruthy();
  expect(modal.queryByRole("checkbox")).toBeNull();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("uses original chapter text with independent class and personal markers", async () => {
  const user = userEvent.setup();
  const syllabus =
    "Control: open loop, PID control; gain at 1.5 V. Motors: DC motors.";
  const parsed = splitSyllabus(syllabus, true);
  const [first, second] = parsed[0].topics;
  render(
    <CourseSyllabus
      tracked
      code={course.code}
      syllabus={syllabus}
      chapters={parsed}
      teachers={teachers}
      progress={[{ topicKey: first.key, teacherId: null, status: "Taught" }]}
      slides={[
        { ...slide, studyStatus: "Done", topicKeys: [first.key] },
        {
          ...slide,
          id: "next",
          studyStatus: "In progress",
          topicKeys: [second.key],
        },
      ]}
    />,
  );
  await user.click(screen.getByRole("button", { name: "View syllabus" }));
  await user.click(screen.getByRole("button", { name: /Control/ }));
  expect(screen.getByTitle("Taught · Learned").textContent).toContain(
    "open loop",
  );
  expect(screen.getByTitle("Planned · Studying").textContent).toContain(
    "PID control",
  );
  expect(screen.queryByText("DC motors.")).toBeNull();
});

it("saves partial coverage or marks the full slide taught", async () => {
  const user = userEvent.setup();
  const labels = new Map([
    ["angle", "Angle"],
    ["speed", "Speed"],
  ]);
  const props = { editor, labels, canStudy: false };
  const view = render(<SlideProgress {...props} slide={slide} />);
  await user.click(
    screen.getByRole("button", { name: /Class progress.*Planned/ }),
  );
  await user.click(screen.getByRole("checkbox", { name: "Angle" }));
  expect(screen.getByText(/In progress · 1 of 2/)).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Save selection" }));
  expect(setSlideCoverageAction).toHaveBeenLastCalledWith({
    ...editor,
    slideId: slide.id,
    keys: ["angle"],
    taughtWithoutTopics: false,
  });
  view.rerender(
    <SlideProgress
      {...props}
      slide={{ ...slide, taughtTopicKeys: ["angle"] }}
    />,
  );
  await user.click(
    screen.getByRole("button", { name: /Class progress.*In progress/ }),
  );
  await user.click(screen.getByRole("button", { name: "Mark all taught" }));
  expect(setSlideCoverageAction).toHaveBeenLastCalledWith({
    ...editor,
    slideId: slide.id,
    keys: ["angle", "speed"],
    taughtWithoutTopics: false,
  });
  view.rerender(
    <SlideProgress
      {...props}
      slide={{ ...slide, taughtTopicKeys: ["angle", "speed"] }}
    />,
  );
  expect(
    screen.getByRole("button", { name: /Class progress.*Taught/ }),
  ).toBeTruthy();
});

it("saves a private study update without offering class editing", async () => {
  const user = userEvent.setup();
  const scroll = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = vi.fn();
  try {
    render(
      <SlideProgress
        canStudy
        slide={{ ...slide, studyStatus: null }}
        labels={new Map()}
      />,
    );
    expect(screen.queryByRole("button", { name: /Class progress/ })).toBeNull();
    const picker = screen.getByRole("combobox", { name: /My progress/ });
    expect(picker.textContent).toContain("Set progress");
    picker.focus();
    await user.keyboard("{Enter}");
    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual(["In progress", "Done"]);
    await user.keyboard("{End}{Enter}");
    expect(setStudyProgressAction).toHaveBeenCalledWith({
      slideId: slide.id,
      status: "Done",
    });
  } finally {
    HTMLElement.prototype.scrollIntoView = scroll;
  }
});

it("isolates course and shared curriculum editing and discards cancelled changes", async () => {
  const user = userEvent.setup();
  render(
    <>
      <CurriculumEditor
        course={course}
        semester={{ ...editor, type: "theory" }}
      />
      <CurriculumEditor course={course} />
    </>,
  );
  expect(screen.queryByLabelText("Course title")).toBeNull();
  await user.click(
    screen.getByRole("button", { name: "Edit shared curriculum" }),
  );
  const shared = within(
    screen.getByRole("dialog", { name: /Edit shared curriculum/ }),
  );
  await user.clear(shared.getByLabelText("Course title"));
  await user.click(shared.getByRole("button", { name: "Cancel" }));
  await user.click(screen.getByRole("button", { name: "Edit course" }));
  const modal = within(screen.getByRole("dialog", { name: /Edit course/ }));
  expect(modal.getByDisplayValue(course.title)).toBeTruthy();
  await user.click(modal.getByRole("button", { name: "Save course" }));
  expect(updateCourseAction).toHaveBeenCalledWith(
    expect.objectContaining({ ...editor, title: course.title }),
  );
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("selects a whole chapter from a filtered result without losing other selections", async () => {
  const user = userEvent.setup();
  render(
    <LectureSlides
      slides={[]}
      teachers={teachers}
      editor={editor}
      topics={[
        ...chapters,
        {
          title: "Motors",
          topics: [
            { key: "speed", text: "Speed" },
            { key: "torque", text: "Torque" },
          ],
        },
      ]}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Add slide" }));
  const modal = within(screen.getByRole("dialog"));
  await user.click(modal.getByLabelText("Angular displacement"));
  const search = modal.getByRole("searchbox");
  await user.type(search, "SPEED");
  expect(modal.queryByText("Torque")).toBeNull();
  await user.click(
    modal.getByRole("checkbox", { name: "Select entire chapter: Motors" }),
  );
  expect(modal.getByText("3 selected")).toBeTruthy();
  await user.clear(search);
  await user.type(search, "motors");
  expect((modal.getByLabelText("Torque") as HTMLInputElement).checked).toBe(
    true,
  );
  await user.click(modal.getByLabelText("Speed"));
  expect(
    (
      modal.getByRole("checkbox", {
        name: "Select entire chapter: Motors",
      }) as HTMLInputElement
    ).indeterminate,
  ).toBe(true);
  await user.clear(search);
  expect(
    (modal.getByLabelText("Angular displacement") as HTMLInputElement).checked,
  ).toBe(true);
});

it("only offers the selected teacher's topics and unassigned topics for slide links", async () => {
  const user = userEvent.setup();
  render(
    <LectureSlides
      teachers={[...teachers, { id: "second", teacherName: "Dr. Ahmed" }]}
      slides={[]}
      editor={editor}
      topics={[
        {
          title: "Sensors",
          topics: [
            ...chapters[0].topics,
            { key: "speed", text: "Speed" },
            { key: "light", text: "Light" },
          ],
        },
      ]}
      assignments={[
        { teacherId: "teacher", topicKey: "angle" },
        { teacherId: "second", topicKey: "speed" },
      ]}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Add slide" }));
  const modal = within(screen.getByRole("dialog"));
  expect(modal.queryByText("Speed")).toBeNull();
  await user.click(modal.getByLabelText("Angular displacement"));
  await user.click(modal.getByLabelText("Light"));
  await user.selectOptions(modal.getByLabelText("Teacher"), "second");
  expect(modal.queryByText("Angular displacement")).toBeNull();
  expect(modal.getByLabelText("Speed")).toBeTruthy();
  expect(modal.getByText("1 selected")).toBeTruthy();
  expect((modal.getByLabelText("Light") as HTMLInputElement).checked).toBe(
    true,
  );
});

it("validates the first slide inside its dialog and saves the selected topic", async () => {
  const user = userEvent.setup();
  render(
    <LectureSlides
      slides={[]}
      teachers={teachers}
      topics={chapters}
      editor={editor}
    />,
  );
  expect(screen.queryByLabelText("Google Drive link")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Add slide" }));
  const modal = within(
    screen.getByRole("dialog", { name: "Add lecture slide" }),
  );
  await user.type(modal.getByLabelText("Title"), "Week 1");
  const save = modal.getByRole("button", { name: "Save slide" });
  const link = modal.getByLabelText("Google Drive link");
  await user.type(link, "invalid");
  await user.click(save);
  expect(modal.getByText(/Enter a valid Google Drive/)).toBeTruthy();
  await user.clear(link);
  const driveUrl = "https://drive.google.com/file/d/abc123/view";
  await user.type(link, driveUrl);
  await user.click(modal.getByLabelText("Angular displacement"));
  await user.click(save);
  expect(saveLectureSlideAction).toHaveBeenCalledWith(
    expect.objectContaining({
      ...editor,
      driveUrl,
      title: "Week 1",
      teacherAssignmentId: "teacher",
      topicKeys: ["angle"],
    }),
  );
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("shows unrepresented series only when assigning a representative", async () => {
  const user = userEvent.setup();
  render(
    <AdminPanel
      rows={[{ code: "24", label: "24 Series", representatives: [] }]}
    />,
  );
  expect(screen.queryByText("24 Series")).toBeNull();
  await user.click(
    screen.getByRole("button", { name: "Assign representative" }),
  );
  expect(screen.getByRole("option", { name: "24 Series" })).toBeTruthy();
});
it("provides book links to readers and a modal for editors", async () => {
  const user = userEvent.setup();
  const books = [
    {
      id: "b",
      courseId: "course",
      title: "Controls",
      author: "A. Roy",
      url: "https://drive.google.com/file/d/example/view",
    },
  ];
  const view = render(<CourseBooks books={books} />);
  expect(screen.getByRole("link", { name: "Preview Controls" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Download Controls" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Add book" })).toBeNull();
  view.rerender(<CourseBooks books={books} editor={editor} />);
  await user.click(screen.getByRole("button", { name: "Add book" }));
  await user.type(screen.getByLabelText("Title"), "Mechanics");
  await user.click(screen.getByRole("button", { name: "Save book" }));
  expect(changeCourseBookAction).toHaveBeenCalledWith(
    expect.objectContaining({ ...editor, title: "Mechanics", remove: false }),
  );
});
