// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  keepQuestion,
  openFix,
  openSolutions,
  rateQuestion,
  reportQuestion,
  saveQuestion,
  tryQuestion,
} from "@/lib/questions/community";
import {
  finishMock,
  markOwnAnswer,
  saveMockAnswer,
} from "@/lib/questions/mock";
import type { Mock, PracticeQuestion } from "@/lib/questions/practice";
import MistakeList from "./mistakes";
import QuestionCard from "./question-card";
import ReadList from "./read-list";
import RunningTest from "./running-test";
import TestPaper from "./test-paper";
import TestResult from "./test-result";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock("@/lib/questions/community", () => ({
  tryQuestion: vi.fn(),
  openSolutions: vi.fn(),
  saveQuestion: vi.fn(async () => ({ ok: true })),
  rateQuestion: vi.fn(async () => ({ ok: true })),
  reportQuestion: vi.fn(async () => ({ ok: true })),
  openFix: vi.fn(),
  fixQuestion: vi.fn(),
  keepQuestion: vi.fn(async () => ({ ok: true })),
  previewQuestion: vi.fn(),
}));
vi.mock("@/lib/questions/mock", () => ({
  saveMockAnswer: vi.fn(async () => ({ ok: true })),
  finishMock: vi.fn(async () => ({ ok: true })),
  markOwnAnswer: vi.fn(async () => ({ ok: true })),
}));
beforeEach(() => {
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

const question: PracticeQuestion = {
  id: "q1",
  version: 1,
  kind: "choice",
  course: { code: "EEE 2297", title: "Signals" },
  topic: "Convolution",
  topicKey: "k",
  marks: null,
  asked: ["Final 2019, 6(b)"],
  unit: null,
  body: ["What is it?"],
  choices: [["Red"], ["Green"], ["Blue"], ["White"]],
  right: null,
  saved: false,
  held: false,
  reports: [],
};
const solution = {
  answerIndex: 2,
  answerValue: null,
  tolerancePercent: null,
  unit: null,
  solution: ["Because of the sky."],
};
const written: PracticeQuestion = {
  ...question,
  id: "w1",
  kind: "written",
  choices: null,
};
const button = (name: string | RegExp) => screen.getByRole("button", { name });

it("checks a choice, then shows the right one and the solution", async () => {
  const user = userEvent.setup();
  vi.mocked(tryQuestion).mockResolvedValue({
    ok: true,
    data: { right: false, ...solution },
  });
  render(<QuestionCard question={question} next="/next" />);
  expect(button("Check my answer")).toHaveProperty("disabled", true);
  await user.click(screen.getByRole("radio", { name: /Green/ }));
  await user.click(button("Check my answer"));
  expect(tryQuestion).toHaveBeenCalledWith({ id: "q1", answer: "1" });
  expect(screen.getByRole("heading", { name: "Not quite" })).toBeTruthy();
  expect(screen.getByText("Because of the sky.")).toBeTruthy();
  expect(
    screen.getByRole("radio", { name: /Blue.*the right one/ }),
  ).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "Next question" }).getAttribute("href"),
  ).toBe("/next");
});

it("lets a student mark a written answer before going on", async () => {
  const user = userEvent.setup();
  vi.mocked(tryQuestion).mockResolvedValue({
    ok: true,
    data: { right: null, ...solution, answerIndex: null },
  });
  render(<QuestionCard question={written} next="/next" />);
  await user.click(button("Show the solution"));
  expect(screen.queryByRole("link", { name: "Next question" })).toBeNull();
  await user.click(button("Not yet"));
  expect(rateQuestion).toHaveBeenCalledWith({ id: "w1", right: false });
  expect(screen.getByRole("link", { name: "Next question" })).toBeTruthy();
});

it("sends a report", async () => {
  const user = userEvent.setup();
  render(<QuestionCard question={question} />);
  await user.click(button("Report a mistake"));
  await user.type(screen.getByLabelText("What should it be?"), "It is green.");
  await user.click(button("Send report"));
  expect(reportQuestion).toHaveBeenCalledWith({
    id: "q1",
    reason: "answer",
    note: "It is green.",
  });
});

it("keeps what others reported out of sight until the answer is known", () => {
  const reported = {
    ...question,
    reports: [{ reason: "answer" as const, note: "It is C.", mine: false }],
  };
  const { rerender } = render(<QuestionCard question={reported} />);
  expect(screen.queryByText("It is C.")).toBeNull();
  rerender(<QuestionCard question={reported} alone />);
  expect(screen.getByText("It is C.")).toBeTruthy();
  // Nobody fixes what only they reported.
  rerender(
    <QuestionCard
      question={{
        ...question,
        reports: [{ ...reported.reports[0], mine: true }],
      }}
      alone
    />,
  );
  expect(screen.queryByRole("button", { name: "Look into it" })).toBeNull();
  expect(screen.getByText(/You reported this question/)).toBeTruthy();
});

it("answers a report, or opens the question to fix it", async () => {
  const user = userEvent.setup();
  vi.mocked(openFix).mockResolvedValue({
    ok: true,
    data: {
      version: 1,
      topicKey: "k",
      kind: "written",
      body: "What is it?",
      choices: null,
      answerIndex: null,
      answerValue: null,
      tolerancePercent: null,
      unit: null,
      explanation: "The sky.",
      figures: [],
      drawn: { body: ["What is it?"], choices: null, solution: ["The sky."] },
      topics: [{ key: "k", text: "Convolution", chapter: "One" }],
    },
  });
  render(
    <QuestionCard
      question={{
        ...written,
        reports: [{ reason: "answer", note: "It is C.", mine: false }],
      }}
      alone
    />,
  );
  await user.click(button("Look into it"));
  await user.click(button("Open the question"));
  expect(screen.getByDisplayValue("The sky.")).toBeTruthy();
  expect(screen.getByLabelText("What did you change?")).toBeTruthy();
  await user.click(
    within(screen.getByRole("dialog")).getByText("It is right as it is"),
  );
  await user.type(
    screen.getByLabelText("Why is it right?"),
    "The book says so.",
  );
  await user.click(button("Send answer"));
  expect(keepQuestion).toHaveBeenCalledWith({
    id: "w1",
    reply: "The book says so.",
  });
});

const test: Mock = {
  id: "t1",
  title: "Quick test",
  courseCode: "EEE 2297",
  over: false,
  unmarked: false,
  secondsLeft: 65,
  marks: { got: 0, outOf: 5, left: 2 },
  questions: [
    {
      ...question,
      outOf: 1,
      answer: null,
      got: null,
      correct: null,
      solution: null,
    },
    {
      ...written,
      outOf: 4,
      answer: null,
      got: null,
      correct: null,
      solution: null,
    },
  ],
};

it("saves each answer, and asks before finishing", async () => {
  const user = userEvent.setup();
  render(<TestPaper test={test} />);
  expect(screen.getByRole("timer").textContent).toContain("1:05");
  await user.click(button("Finish"));
  expect(screen.getByText(/1 of 1 questions have no answer/)).toBeTruthy();
  await user.keyboard("{Escape}");
  await user.click(screen.getByRole("radio", { name: /Blue/ }));
  expect(saveMockAnswer).toHaveBeenCalledWith({
    id: "t1",
    question: "q1",
    answer: "2",
  });
  expect(finishMock).not.toHaveBeenCalled();
});

it("says when an answer was not saved", async () => {
  const user = userEvent.setup();
  vi.mocked(saveMockAnswer).mockRejectedValueOnce(new Error("offline"));
  render(<TestPaper test={test} />);
  await user.click(screen.getByRole("radio", { name: /Blue/ }));
  expect((await screen.findByRole("alert")).textContent).toContain("not saved");
  await user.click(screen.getByRole("radio", { name: /Green/ }));
  expect(screen.queryByRole("alert")).toBeNull();
});

it("hands the paper in once when the time runs out", async () => {
  vi.useFakeTimers();
  render(<TestPaper test={{ ...test, secondsLeft: 2 }} />);
  await act(() => vi.advanceTimersByTimeAsync(6000));
  expect(finishMock).toHaveBeenCalledTimes(1);
  expect(finishMock).toHaveBeenCalledWith("t1");
});

it("lets a student give themselves marks, in halves", async () => {
  const user = userEvent.setup();
  render(
    <TestResult
      test={{
        ...test,
        over: true,
        questions: test.questions.map((q) => ({ ...q, solution })),
      }}
    />,
  );
  expect(screen.getByRole("heading", { name: "0 out of 5" })).toBeTruthy();
  await user.click(screen.getByRole("combobox", { name: "Your marks" }));
  await user.click(screen.getByRole("option", { name: "3.5 out of 4" }));
  expect(markOwnAnswer).toHaveBeenCalledWith({
    id: "t1",
    question: "w1",
    got: 3.5,
  });
});

it("opens solutions while reading, and asks for each only once", async () => {
  const user = userEvent.setup();
  const two = [question, written];
  vi.mocked(openSolutions).mockImplementation(async (ids) => ({
    ok: true,
    data: ids.map((id) => [id, { ...solution, solution: ["Of " + id] }]),
  }));
  render(<ReadList questions={two} first={21} total={22} />);
  expect(screen.getByText("21 to 22 of 22")).toBeTruthy();
  const first = within(screen.getByRole("listitem", { name: "Question 21" }));
  await user.click(first.getByRole("button", { name: "Show solution" }));
  expect(openSolutions).toHaveBeenLastCalledWith(["q1"]);
  expect(screen.getByText("Of q1")).toBeTruthy();
  expect(screen.queryByText("Of w1")).toBeNull();
  await user.click(button("Show all solutions"));
  expect(openSolutions).toHaveBeenLastCalledWith(["w1"]);
  expect(screen.getByText("Of w1")).toBeTruthy();
  expect(tryQuestion).not.toHaveBeenCalled();
  await user.click(button("Hide all solutions"));
  expect(screen.queryByText("Of q1")).toBeNull();
  await user.click(button("Show all solutions"));
  expect(openSolutions).toHaveBeenCalledTimes(2);
});

it("saves a question and takes it off again", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<QuestionCard question={question} />);
  await user.click(button("Save"));
  expect(saveQuestion).toHaveBeenLastCalledWith({ id: "q1", saved: true });
  rerender(<QuestionCard question={{ ...question, saved: true }} />);
  expect(button("Saved").getAttribute("aria-pressed")).toBe("true");
  await user.click(button("Saved"));
  expect(saveQuestion).toHaveBeenLastCalledWith({ id: "q1", saved: false });
});

const number = {
  ...test.questions[0],
  id: "n1",
  kind: "number" as const,
  choices: null,
  unit: "µF",
};

it("says at once when a number can’t be read", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  render(<TestPaper test={{ ...test, questions: [number] }} />);
  const box = screen.getByLabelText("Your answer, in µF");
  await user.type(box, "0.21144 mF");
  expect(screen.queryByRole("alert")).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(screen.getByRole("alert").textContent).toContain(
    "Write only the number, in µF",
  );
  await user.click(button("Finish"));
  expect(screen.getByText(/1 answer can’t be read/)).toBeTruthy();
  await user.keyboard("{Escape}");
  await user.clear(box);
  await user.type(box, "২১১.৪৪ µF");
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(screen.queryByRole("alert")).toBeNull();
});

it("reminds of a test whose time is running", async () => {
  vi.useFakeTimers();
  render(<RunningTest id="t1" title="Quick test" secondsLeft={65} />);
  expect(document.body.textContent).toContain("1:05");
  expect(screen.getByRole("link").getAttribute("href")).toBe(
    "/dashboard/questions?test=t1",
  );
  await act(() => vi.advanceTimersByTimeAsync(66_000));
  expect(screen.getByRole("link").textContent).toBe("See your marks");
});

it("keeps fixed mistakes and other changes apart", () => {
  const fix = {
    id: "f1",
    questionId: "q1",
    body: ["Fixed one"],
    course: "Signals",
    note: "The sign",
    undone: false,
    fixed: true,
    by: "Niloy",
    canUndo: false,
  };
  const { rerender } = render(<MistakeList open={[]} fixes={[fix]} />);
  expect(screen.queryByText("Changed lately")).toBeNull();
  rerender(
    <MistakeList
      open={[]}
      fixes={[
        fix,
        { ...fix, id: "f2", body: ["Changed one"], note: null, fixed: false },
      ]}
    />,
  );
  const changed = within(
    screen.getByRole("region", { name: "Changed lately" }),
  );
  expect(changed.getByText("Changed one")).toBeTruthy();
  expect(changed.queryByText("Fixed one")).toBeNull();
});

it("keeps a fix that is being written when the question changes", async () => {
  const user = userEvent.setup();
  const reported = {
    ...question,
    reports: [{ reason: "answer" as const, note: "It is C.", mine: false }],
  };
  const { rerender } = render(<QuestionCard question={reported} alone />);
  await user.click(button("Look into it"));
  await user.click(screen.getByText("It is right as it is"));
  await user.type(screen.getByLabelText("Why is it right?"), "The book");
  // Another student was faster.
  rerender(<QuestionCard question={{ ...question, version: 2 }} alone />);
  expect(screen.getByLabelText("Why is it right?")).toHaveProperty(
    "value",
    "The book",
  );
});
