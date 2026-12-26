// @vitest-environment jsdom
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { choose } from "@/test/choose";
import CourseBooks from "./course-books";
import CurriculumEditor from "@/components/admin/curriculum-editor";
import {
  changeCourseBookAction,
  saveLectureSlideAction,
  setSlideCoverageAction,
  setStudyProgressAction,
  setTopicStudyAction,
  swapSlidesAction,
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
  setTopicStudyAction: vi.fn().mockResolvedValue({ ok: true }),
  swapSlidesAction: vi.fn().mockResolvedValue({ ok: true }),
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
  driveUrl: "https://drive.google.com/file/d/1QEgOgQwAcAjjdEn4H33/view",
};

it("groups by teacher, opens one chapter at a time and lists each matching slide once with all of its topics", async () => {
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
  expect(
    screen.getByRole("heading", { level: 3, name: /Dr. Rahman/ }),
  ).toBeTruthy();
  expect(screen.queryByText(slide.title)).toBeNull();
  // Nothing to open where there are no slides.
  expect(screen.queryByRole("heading", { name: /Dr. Ahmed/ })).toBeNull();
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
  ).toContain("/1QEgOgQwAcAjjdEn4H33/preview");
  expect(screen.getByRole("link", { name: /Download/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Edit/ })).toBeNull();
  await user.click(screen.getByRole("button", { name: /Control/ }));
  expect(screen.getAllByText(slide.title)).toHaveLength(2);
});

it("opens the chapter of a slide that was just saved and moves slides in it", async () => {
  const user = userEvent.setup();
  vi.mocked(saveLectureSlideAction).mockResolvedValueOnce({
    ok: true,
    data: { id: "second" },
  });
  const props = { teachers, topics: chapters, editor };
  const first = { ...slide, topicKeys: ["angle"] };
  const { rerender } = render(<LectureSlides {...props} slides={[first]} />);
  await user.click(screen.getByRole("button", { name: "Add slide" }));
  await user.type(screen.getByLabelText("Title"), "Week 2");
  await user.type(
    screen.getByLabelText("Google Drive link"),
    "drive.google.com/file/d/1kculvdzdBWR43g_xV5M/view",
  );
  await user.click(screen.getByRole("button", { name: "Save slide" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  const second = { ...first, id: "second", title: "Week 2", sortOrder: 1 };
  rerender(<LectureSlides {...props} slides={[first, second]} />);
  expect(screen.getByText("Week 2")).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "More for Week 2" }));
  expect(screen.queryByRole("button", { name: "Move down" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Move up" }));
  expect(swapSlidesAction).toHaveBeenCalledWith({
    ...editor,
    slides: ["second", "slide"],
  });
});

it("sends the newest version of a slide with what was typed", async () => {
  const user = userEvent.setup();
  const props = { teachers, topics: chapters, editor };
  const { rerender } = render(<LectureSlides {...props} slides={[slide]} />);
  await user.click(screen.getByRole("button", { name: /Sensors/ }));
  await user.click(screen.getByRole("button", { name: "Edit " + slide.title }));
  await user.type(screen.getByLabelText("Title"), " again");
  rerender(
    <LectureSlides
      {...props}
      slides={[{ ...slide, title: "Changed", version: 2 }]}
    />,
  );
  const dialog = within(screen.getByRole("dialog"));
  expect(dialog.getByText(/changed this slide meanwhile/)).toBeTruthy();
  expect(dialog.getByRole("link", { name: /^Changed/ })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Save slide" }));
  expect(saveLectureSlideAction).toHaveBeenLastCalledWith(
    expect.objectContaining({ version: 2, title: slide.title + " again" }),
  );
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
  await user.click(screen.getByRole("button", { name: "Syllabus" }));
  const modal = within(screen.getByRole("dialog", { name: /MTE 2205/ }));
  expect(modal.queryByText("Angular displacement")).toBeNull();
  await user.click(modal.getByRole("button", { name: /Sensors/ }));
  expect(modal.getByText("Angular displacement")).toBeTruthy();
  expect(modal.queryByRole("checkbox")).toBeNull();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("lets a student tick a topic, and takes the tick back when saving fails", async () => {
  const user = userEvent.setup();
  const syllabus = (study: Map<string, "Learned">) => (
    <CourseSyllabus
      code={course.code}
      syllabus={course.syllabus}
      chapters={chapters}
      progress={[{ topicKey: "angle", teacherId: null, status: "Taught" }]}
      teachers={teachers}
      study={study}
      tick="course"
      topic="angle"
    />
  );
  const { rerender } = render(syllabus(new Map()));
  // A link to a topic opens its chapter and starts at its mark.
  const mark = screen.getByRole("button", {
    name: "I know Angular displacement",
  });
  expect(document.activeElement).toBe(mark);
  expect(screen.getByText("Taught in class")).toBeTruthy();
  const pressed = () => mark.getAttribute("aria-pressed");
  await user.click(mark);
  expect(pressed()).toBe("true");
  expect(screen.getByText(/1 of 1 learned/)).toBeTruthy();
  expect(setTopicStudyAction).toHaveBeenLastCalledWith({
    courseId: "course",
    topicKey: "angle",
    status: "Learned",
  });
  rerender(syllabus(new Map([["angle", "Learned"]])));
  vi.mocked(setTopicStudyAction).mockResolvedValueOnce({
    ok: false,
    error: "No.",
  });
  await user.click(mark);
  expect(setTopicStudyAction).toHaveBeenLastCalledWith(
    expect.objectContaining({ status: null }),
  );
  expect(pressed()).toBe("true");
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
      study={
        new Map([
          [first.key, "Learned"],
          [second.key, "Studying"],
        ])
      }
    />,
  );
  await user.click(screen.getByRole("button", { name: "Syllabus" }));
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
  const view = render(
    <SlideProgress {...props} taught={new Set()} slide={slide} />,
  );
  await user.click(
    screen.getByRole("button", { name: /Class progress.*Planned/ }),
  );
  await user.click(screen.getByRole("checkbox", { name: "Angle" }));
  expect(screen.getByText(/In progress · 1 of 2/)).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Save selection" }));
  expect(setSlideCoverageAction).toHaveBeenLastCalledWith({
    ...editor,
    slideId: slide.id,
    taught: ["angle"],
    planned: [],
    taughtWithoutTopics: false,
  });
  view.rerender(
    <SlideProgress {...props} taught={new Set(["angle"])} slide={slide} />,
  );
  await user.click(
    screen.getByRole("button", { name: /Class progress.*In progress/ }),
  );
  await user.click(screen.getByRole("button", { name: "Mark all taught" }));
  expect(setSlideCoverageAction).toHaveBeenLastCalledWith({
    ...editor,
    slideId: slide.id,
    taught: ["angle", "speed"],
    planned: [],
    taughtWithoutTopics: false,
  });
  view.rerender(
    <SlideProgress
      {...props}
      taught={new Set(["angle", "speed"])}
      slide={slide}
    />,
  );
  expect(
    screen.getByRole("button", { name: /Class progress.*Taught/ }),
  ).toBeTruthy();
});

it("sends only the topics that were changed, so another person's marks stay", async () => {
  const user = userEvent.setup();
  const labels = new Map([
    ["angle", "Angle"],
    ["speed", "Speed"],
    ["feedback", "Feedback"],
  ]);
  const progress = (taught: string[]) => (
    <SlideProgress
      editor={editor}
      labels={labels}
      canStudy={false}
      taught={new Set(taught)}
      slide={slide}
    />
  );
  const { rerender } = render(progress(["angle"]));
  await user.click(screen.getByRole("button", { name: /Class progress/ }));
  await user.click(screen.getByRole("checkbox", { name: "Angle" }));
  await user.click(screen.getByRole("checkbox", { name: "Feedback" }));
  // Somebody else marks one, and the page loads again meanwhile.
  rerender(progress(["angle", "speed"]));
  expect(screen.getByRole("checkbox", { name: "Speed" })).toHaveProperty(
    "ariaChecked",
    "true",
  );
  await user.click(screen.getByRole("button", { name: "Save selection" }));
  expect(setSlideCoverageAction).toHaveBeenLastCalledWith({
    ...editor,
    slideId: slide.id,
    taught: ["feedback"],
    planned: ["angle"],
    taughtWithoutTopics: false,
  });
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
        taught={new Set()}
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
        semester={{ ...editor, expectedVersion: 3, type: "theory" }}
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
  await user.click(screen.getByRole("button", { name: "Close it" }));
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
  await choose(modal.getByLabelText("Teacher"), "Dr. Ahmed");
  expect(modal.queryByLabelText("Angular displacement")).toBeNull();
  expect(modal.getByLabelText("Speed")).toBeTruthy();
  expect(modal.getByText("1 selected")).toBeTruthy();
  expect((modal.getByLabelText("Light") as HTMLInputElement).checked).toBe(
    true,
  );
});

it("asks what happens to the topics when a slide goes to another teacher", async () => {
  const user = userEvent.setup();
  render(
    <LectureSlides
      teachers={[...teachers, { id: "second", teacherName: "Dr. Ahmed" }]}
      slides={[{ ...slide, topicKeys: ["angle", "light"] }]}
      editor={editor}
      topics={[
        {
          title: "Sensors",
          topics: [...chapters[0].topics, { key: "light", text: "Light" }],
        },
      ]}
      assignments={[{ teacherId: "teacher", topicKey: "angle" }]}
    />,
  );
  await user.click(screen.getByRole("button", { name: /Sensors/ }));
  await user.click(screen.getByRole("button", { name: "Edit " + slide.title }));
  const modal = within(screen.getByRole("dialog"));
  const teacher = modal.getByLabelText("Teacher");
  const save = modal.getByRole("button", { name: "Save slide" });
  await choose(teacher, "Dr. Ahmed");
  expect(
    modal.getByText("This topic belongs to Dr. Rahman: Angular displacement"),
  ).toBeTruthy();
  // Nothing is saved before somebody decides.
  vi.mocked(saveLectureSlideAction).mockClear();
  await user.click(save);
  expect(saveLectureSlideAction).not.toHaveBeenCalled();

  // Nothing was lost by looking at the other teacher.
  await choose(teacher, "Dr. Rahman");
  expect(modal.queryByText(/belongs to/)).toBeNull();
  expect(modal.getByText("2 selected")).toBeTruthy();

  await choose(teacher, "Dr. Ahmed");
  vi.mocked(saveLectureSlideAction).mockResolvedValueOnce({
    ok: false,
    error: "No.",
  });
  await user.click(modal.getByLabelText("Take it off this slide"));
  await user.click(save);
  expect(saveLectureSlideAction).toHaveBeenLastCalledWith(
    expect.objectContaining({ topicKeys: ["light"], takeTopics: false }),
  );
  await user.click(modal.getByLabelText("Give it to Dr. Ahmed instead"));
  await user.click(save);
  expect(saveLectureSlideAction).toHaveBeenLastCalledWith(
    expect.objectContaining({
      teacherAssignmentId: "second",
      topicKeys: ["angle", "light"],
      takeTopics: true,
    }),
  );
});

it("asks before it closes over a slide that was typed", async () => {
  const user = userEvent.setup();
  render(
    <LectureSlides
      slides={[]}
      teachers={teachers}
      topics={chapters}
      editor={editor}
    />,
  );
  const open = () =>
    user.click(screen.getByRole("button", { name: "Add slide" }));
  await open();
  // A search is nothing to lose.
  await user.type(screen.getByRole("searchbox"), "ang");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();

  await open();
  await user.type(screen.getByLabelText("Title"), "Week 1");
  await user.keyboard("{Escape}");
  await user.click(screen.getByRole("button", { name: "Keep writing" }));
  expect(screen.getByLabelText("Title")).toHaveProperty("value", "Week 1");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await user.click(screen.getByRole("button", { name: "Close it" }));
  expect(screen.queryByRole("dialog")).toBeNull();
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
  expect(modal.getByText(/not the link of a file/)).toBeTruthy();
  await user.clear(link);
  await user.type(
    link,
    "https://drive.google.com/drive/folders/1QEgOgQwAcAjjdEn4H33",
  );
  await user.click(save);
  expect(modal.getByText(/This is a folder/)).toBeTruthy();
  await user.clear(link);
  const driveUrl = "https://drive.google.com/file/d/1QEgOgQwAcAjjdEn4H33/view";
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
it("provides book links to readers and a modal for editors", async () => {
  const user = userEvent.setup();
  const books = [
    {
      id: "b",
      courseId: "course",
      title: "Controls",
      author: "A. Roy",
      url: "https://drive.google.com/file/d/1OAoNUBBJMWa1uOYG11s/view",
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

it("shows what somebody else saved for the same book", async () => {
  const user = userEvent.setup();
  const book = {
    id: "b",
    courseId: "course",
    title: "Controls",
    author: "A. Roy",
    url: null,
  };
  const { rerender } = render(<CourseBooks books={[book]} editor={editor} />);
  await user.click(screen.getByRole("button", { name: "Edit Controls" }));
  await user.type(screen.getByLabelText("Title"), " 2");
  vi.mocked(changeCourseBookAction).mockResolvedValueOnce({
    ok: false,
    error: "Somebody changed this book meanwhile.",
    stale: true,
  });
  const save = screen.getByRole("button", { name: "Save book" });
  await user.click(save);
  expect(changeCourseBookAction).toHaveBeenLastCalledWith(
    expect.objectContaining({ title: "Controls 2", seen: book }),
  );
  await user.click(screen.getByRole("button", { name: "Load the latest" }));
  const theirs = { ...book, author: "B. Sen" };
  rerender(<CourseBooks books={[theirs]} editor={editor} />);
  expect(screen.getByRole("status").textContent).toContain("B. Sen");
  expect(screen.queryByRole("alert")).toBeNull();
  await user.click(save);
  expect(changeCourseBookAction).toHaveBeenLastCalledWith(
    expect.objectContaining({ title: "Controls 2", seen: theirs }),
  );
});
