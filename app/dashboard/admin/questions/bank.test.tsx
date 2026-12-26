// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  importQuestions,
  saveQuestion,
  setQuestionState,
  showAnswer,
  type Answer,
} from "@/lib/questions/actions";
import { keepQuestion } from "@/lib/questions/community";
import type { QuestionView } from "@/lib/questions/manage";
import QuestionBank from "./bank";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
}));
vi.mock("@/lib/questions/actions", () => ({
  importQuestions: vi.fn(),
  saveQuestion: vi.fn(),
  setQuestionState: vi.fn(async () => ({ ok: true })),
  showAnswer: vi.fn(),
}));
vi.mock("@/lib/questions/community", () => ({
  previewQuestion: vi.fn(),
  keepQuestion: vi.fn(async () => ({ ok: true })),
}));
beforeEach(() => {
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const question = (
  id: string,
  body: string,
  reports: QuestionView["reports"] = [],
): QuestionView => ({
  id,
  version: 3,
  kind: "choice",
  state: "draft",
  topic: "Convolution",
  marks: null,
  askedIn: [2019, 2023],
  body: [body],
  choices: [["3"], ["4"], ["5"], ["6"]],
  reports,
});
const report = {
  id: "r1",
  reason: "answer" as const,
  note: "It is 5.",
  by: "Maliha",
  mine: false,
};
const answer: Answer = {
  version: 3,
  topicKey: "k",
  kind: "choice",
  body: "First",
  choices: ["3", "4", "5", "6"],
  answerIndex: 1,
  answerValue: null,
  tolerancePercent: null,
  unit: null,
  explanation: "Count.",
  askedIn: [2019],
  figures: [],
  drawn: { body: ["First"], choices: null, solution: ["Count."] },
};
const bank = (
  questions: QuestionView[],
  more: Partial<ComponentProps<typeof QuestionBank>> = {},
) => (
  <QuestionBank
    courses={[
      { code: "EEE 2297", title: "Signals", level: "2-2" },
      { code: "MTE 1101", title: "Drawing", level: "1-1" },
    ]}
    course="EEE 2297"
    topics={[{ key: "k", text: "Convolution" }]}
    used={[{ id: "k1", name: "Convolution" }]}
    ready={questions.length + 1}
    count={{
      reported: questions.filter((q) => q.reports.length).length,
      draft: questions.length,
      checked: 1,
      retired: 0,
    }}
    list="draft"
    filters={{}}
    questions={questions}
    reported={[]}
    {...more}
  />
);
const button = (name: string | RegExp) => screen.getByRole("button", { name });

it("checks a question only after its answer is open, then opens the next", async () => {
  const user = userEvent.setup();
  vi.mocked(showAnswer).mockResolvedValue({ ok: true, data: answer });
  render(bank([question("one", "First"), question("two", "Second")]));
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "3 questions are ready",
  );
  await user.click(button(/First/));
  expect(screen.queryByText("Mark as checked")).toBeNull();
  await user.click(button("Show the answer"));
  expect(screen.getByText(", the answer").parentElement?.textContent).toContain(
    "4",
  );
  await user.click(button("Mark as checked"));
  expect(setQuestionState).toHaveBeenCalledWith({
    id: "one",
    version: 3,
    state: "checked",
  });
  expect(screen.getByRole("dialog").textContent).toContain("Second");
  expect(button("Show the answer")).toBeTruthy();
});

it("shows what a file would add before adding it", async () => {
  const user = userEvent.setup();
  vi.mocked(importQuestions).mockResolvedValue({
    ok: true,
    data: {
      good: 2,
      problems: [
        { row: 3, text: "Find the", problem: "Too short.", twin: "q9" },
      ],
    },
  });
  render(bank([]));
  await user.click(button("Import"));
  const box = screen.getByLabelText("Or paste it here");
  await user.click(box);
  await user.paste("not json");
  await user.click(button("Check the file"));
  expect(screen.getByText(/isn’t a JSON file/)).toBeTruthy();
  expect(importQuestions).not.toHaveBeenCalled();

  await user.clear(box);
  await user.click(box);
  await user.paste("[1, 2, 3]");
  await user.click(button("Check the file"));
  expect(screen.getByText(/Too short\./)).toBeTruthy();
  expect(screen.getByText("“Find the”")).toBeTruthy();
  expect(
    screen.getByRole("link", { name: /See it/ }).getAttribute("href"),
  ).toBe("/dashboard/admin/questions?question=q9");
  await user.click(button("Add 2 questions"));
  expect(importQuestions).toHaveBeenLastCalledWith({
    course: "EEE 2297",
    rows: [1, 2, 3],
    save: true,
  });
  expect(push).toHaveBeenCalledWith(expect.stringContaining("state=draft"));
});

it("reads no picture and no file that is too big", async () => {
  const user = userEvent.setup({ applyAccept: false });
  render(bank([]));
  await user.click(button("Import"));
  const pick = async (file: File) => {
    await user.upload(screen.getByLabelText("Open a file"), file);
    return (await screen.findByRole("alert")).textContent;
  };
  const picture = new File(["\0"], "photo.png", { type: "image/png" });
  const read = vi.spyOn(picture, "text");
  expect(await pick(picture)).toContain("“photo.png” is not a JSON file");
  expect(read).not.toHaveBeenCalled();
  const big = new File(["x".repeat(4_300_000)], "all.json");
  expect(await pick(big)).toContain("4.3 MB");
  expect(screen.getByLabelText("Or paste it here")).toHaveProperty("value", "");
});

it("shows who reported what, and asks if a change answers it", async () => {
  const user = userEvent.setup();
  vi.mocked(showAnswer).mockResolvedValue({ ok: true, data: answer });
  vi.mocked(saveQuestion).mockResolvedValue({ ok: true });
  render(bank([question("one", "First", [report])]));
  await user.click(button(/First.*Reported: The answer/));
  expect(screen.getByText("It is 5.")).toBeTruthy();
  expect(screen.getByText(/Maliha/)).toBeTruthy();
  await user.click(button("Show the answer"));
  // Nobody ticks a question off while someone says it is wrong.
  expect(screen.queryByText("Mark as checked")).toBeNull();
  await user.click(button("Edit"));
  await user.click(button("Save question"));
  expect(saveQuestion).not.toHaveBeenCalled();
  await user.click(screen.getByLabelText(/^No, someone still/));
  await user.click(button("Save question"));
  expect(saveQuestion).toHaveBeenLastCalledWith(
    expect.objectContaining({ id: "one", version: 3, answers: [] }),
  );

  await user.click(button(/First/));
  await user.click(button("Show the answer"));
  await user.click(button("Edit"));
  await user.click(screen.getByLabelText(/^Yes, it is fixed/));
  await user.click(button("Save question"));
  expect(saveQuestion).toHaveBeenLastCalledWith(
    expect.objectContaining({ answers: ["r1"] }),
  );
});

it("answers a report about a question that is right", async () => {
  const user = userEvent.setup();
  vi.mocked(showAnswer).mockResolvedValue({ ok: true, data: answer });
  render(bank([question("one", "First", [report])]));
  await user.click(button(/First/));
  await user.click(button("Show the answer"));
  await user.click(button("It is right as it is"));
  await user.type(
    screen.getByLabelText("Why is it right?"),
    "Two and two make four.",
  );
  await user.click(button("Send answer"));
  expect(keepQuestion).toHaveBeenCalledWith({
    id: "one",
    reply: "Two and two make four.",
  });
});

it("keeps what was typed when somebody else saved first", async () => {
  const user = userEvent.setup();
  vi.mocked(showAnswer).mockResolvedValueOnce({ ok: true, data: answer });
  vi.mocked(saveQuestion).mockResolvedValueOnce({
    ok: false,
    error: "Somebody changed this question meanwhile.",
    stale: true,
  });
  const { rerender } = render(bank([question("one", "First")]));
  await user.click(button(/First/));
  await user.click(button("Show the answer"));
  await user.click(button("Edit"));
  const solution = screen.getByLabelText("Solution");
  await user.clear(solution);
  await user.type(solution, "Mine");
  vi.mocked(showAnswer).mockResolvedValueOnce({
    ok: true,
    data: {
      ...answer,
      version: 4,
      drawn: { ...answer.drawn, solution: ["Theirs"] },
    },
  });
  await user.click(button("Save question"));
  expect(
    await screen.findByText(/changed this question meanwhile/),
  ).toBeTruthy();
  expect(screen.getByText("Theirs")).toBeTruthy();
  // The page loads again, and the question went to another list.
  rerender(bank([]));
  expect(screen.getByLabelText("Solution")).toHaveProperty("value", "Mine");
  vi.mocked(saveQuestion).mockResolvedValueOnce({ ok: true });
  await user.click(button("Save question"));
  expect(saveQuestion).toHaveBeenLastCalledWith(
    expect.objectContaining({ version: 4 }),
  );
});

it("asks before it closes over a question that was typed", async () => {
  const user = userEvent.setup();
  render(bank([]));
  await user.click(button("Add a question"));
  await user.click(button("Cancel"));
  expect(screen.queryByRole("dialog")).toBeNull();

  for (const way of ["Cancel", "Close"]) {
    await user.click(button("Add a question"));
    await user.type(screen.getByLabelText("Question"), "Find V.");
    await user.click(button(way));
    await user.click(button("Keep writing"));
    expect(screen.getByLabelText("Question")).toHaveProperty(
      "value",
      "Find V.",
    );
    await user.keyboard("{Escape}");
    await user.click(button("Close it"));
    expect(screen.queryByRole("dialog")).toBeNull();
  }
});

it("links to a question that is in the bank already", async () => {
  const user = userEvent.setup();
  vi.mocked(saveQuestion).mockResolvedValueOnce({
    ok: true,
    data: { twin: "q9" },
  });
  render(bank([]));
  await user.click(button("Add a question"));
  await user.click(button("Written answer"));
  await user.type(screen.getByLabelText("Question"), "Find V.");
  await user.type(screen.getByLabelText("Solution"), "Ohm.");
  await user.click(button("Save question"));
  expect(
    screen.getByText("This question is already in the bank."),
  ).toBeTruthy();
  expect(
    screen.getByRole("link", { name: /in the bank/ }).getAttribute("href"),
  ).toBe("/dashboard/admin/questions?question=q9");
  expect(push).not.toHaveBeenCalled();
});

it("searches, filters, and leads to the reports of every course", async () => {
  const user = userEvent.setup();
  render(
    bank([question("one", "First")], {
      filters: { kind: "choice" },
      reported: [
        { code: "MTE 1101", title: "Drawing", count: 2 },
        { code: "EEE 2297", title: "Signals", count: 1 },
      ],
    }),
  );
  expect(screen.getByText(/^3 questions are reported/)).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "Drawing" }).getAttribute("href"),
  ).toBe("/dashboard/admin/questions?course=MTE+1101&state=reported");
  await user.type(screen.getByRole("searchbox"), "ohm{Enter}");
  expect(push).toHaveBeenLastCalledWith(
    "/dashboard/admin/questions?course=EEE+2297&state=draft&kind=choice&q=ohm",
  );
  await user.click(screen.getByRole("combobox", { name: "Topic" }));
  await user.click(screen.getByRole("option", { name: "Convolution" }));
  expect(push).toHaveBeenLastCalledWith(
    "/dashboard/admin/questions?course=EEE+2297&state=draft&topic=k1&kind=choice",
  );
  // Courses stand under their semester, and another one starts afresh.
  await user.click(screen.getByRole("combobox", { name: "Course" }));
  const group = screen.getByRole("group", { name: "Semester 1-1" });
  await user.click(within(group).getByRole("option"));
  expect(push).toHaveBeenLastCalledWith(
    "/dashboard/admin/questions?course=MTE+1101",
  );
});
