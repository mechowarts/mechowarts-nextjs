// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import {
  importQuestions,
  setQuestionState,
  showAnswer,
} from "@/lib/questions/actions";
import type { QuestionView } from "@/lib/questions/data";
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
vi.mock("@/lib/questions/community", () => ({ previewQuestion: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const question = (id: string, body: string): QuestionView => ({
  id,
  version: 3,
  kind: "choice",
  state: "draft",
  topic: "Convolution",
  askedIn: [2019, 2023],
  body: [body],
  choices: [["3"], ["4"], ["5"], ["6"]],
  seen: false,
});
const bank = (questions: QuestionView[]) => (
  <QuestionBank
    courses={[{ code: "EEE 2297", title: "Signals" }]}
    course="EEE 2297"
    topics={[{ key: "k", text: "Convolution" }]}
    count={{ draft: questions.length, checked: 1, retired: 0 }}
    state="draft"
    questions={questions}
  />
);
const button = (name: string | RegExp) => screen.getByRole("button", { name });

it("checks a question only after its answer is open, then opens the next", async () => {
  const user = userEvent.setup();
  vi.mocked(showAnswer).mockResolvedValue({
    ok: true,
    data: {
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
      askedIn: [],
      figures: [],
      drawn: ["Count."],
    },
  });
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
    data: { good: 2, problems: [{ row: 3, problem: "Too short." }] },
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
  expect(screen.getByText("Too short.")).toBeTruthy();
  await user.click(button("Add 2 questions"));
  expect(importQuestions).toHaveBeenLastCalledWith({
    course: "EEE 2297",
    rows: [1, 2, 3],
    save: true,
  });
  expect(push).toHaveBeenCalledWith(expect.stringContaining("state=draft"));
});
