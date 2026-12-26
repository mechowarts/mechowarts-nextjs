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
import { TAKEN_OUT } from "@/lib/questions/marking";
import {
  finishMock,
  markOwnAnswer,
  saveMockAnswers,
} from "@/lib/questions/mock";
import type {
  Mistakes,
  Mock,
  PracticeQuestion,
} from "@/lib/questions/practice";
import { serverClock } from "@/lib/use-server-time";
import MistakeList from "./mistakes";
import QuestionCard, { RetiredQuestion } from "./question-card";
import ReadList from "./read-list";
import RunningTest from "./running-test";
import TestPaper from "./test-paper";
import TestResult from "./test-result";
import { papers } from "./use-answers";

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
vi.mock("@/lib/championship/actions", () => ({}));
vi.mock("@/lib/questions/mock", () => ({
  saveMockAnswers: vi.fn(),
  finishMock: vi.fn(async () => ({ ok: true })),
  markOwnAnswer: vi.fn(async () => ({ ok: true })),
}));
/** The answers the server has. */
const server = new Map<number, string>();
const online = () =>
  vi.mocked(saveMockAnswers).mockImplementation(async ({ answers }) => {
    for (const [n, answer] of answers) server.set(n, answer);
    return { ok: true, data: { now: 0, answers: [...server] } };
  });
beforeEach(() => {
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.scrollIntoView ??= () => {};
  localStorage.clear();
  papers.clear();
  serverClock.ahead = -Infinity;
  server.clear();
  online();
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
  retired: false,
  reports: [],
  answered: null,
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
  roll: "2408901",
  title: "Quick test",
  courseCode: "EEE 2297",
  over: false,
  unmarked: false,
  now: 0,
  endsAt: 65_000,
  marks: { got: 0, outOf: 5, left: 2 },
  questions: [
    {
      ...question,
      n: 1,
      outOf: 1,
      answer: null,
      got: null,
      correct: null,
      solution: null,
    },
    {
      ...written,
      n: 2,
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
  expect(saveMockAnswers).toHaveBeenLastCalledWith({
    id: "t1",
    answers: [[1, "2"]],
  });
  expect(finishMock).not.toHaveBeenCalled();
});

it("keeps answers without a connection and sends them by itself", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  const lost = new Error("offline");
  vi.mocked(saveMockAnswers).mockRejectedValue(lost);
  render(<TestPaper test={test} />);
  await user.click(screen.getByRole("radio", { name: /Blue/ }));
  const note = () => screen.getByRole("status").textContent;
  expect(note()).toContain("No connection.");
  vi.mocked(finishMock).mockRejectedValueOnce(lost);
  await user.click(button("Finish"));
  await user.click(
    within(screen.getByRole("alertdialog")).getByRole("button", {
      name: "Finish",
    }),
  );
  expect(note()).toContain("it is not handed in yet");
  // Coming back to it shows what was answered.
  cleanup();
  render(<TestPaper test={test} />);
  expect(screen.getByRole("radio", { name: /Blue/ })).toHaveProperty(
    "checked",
    true,
  );
  online();
  await act(() => vi.advanceTimersByTimeAsync(4100));
  expect(server.get(1)).toBe("2");
  expect(note()).toBe("");
});

it("says before finishing who marks it, and when", async () => {
  const user = userEvent.setup();
  const [quick, own] = test.questions;
  const asked = async (questions: Mock["questions"]) => {
    cleanup();
    papers.clear();
    render(<TestPaper test={{ ...test, questions }} />);
    await user.click(button("Finish"));
    return screen.getByRole("alertdialog").textContent;
  };
  const done = { ...quick, answer: "2" };
  server.set(1, "2");
  expect(await asked([done])).toContain("You see your marks and the solutions");
  expect(await asked([own])).toContain("mark your written answers yourself");
  expect(await asked([{ ...done, held: true }])).toContain("at 10 PM");
});

it("says in the result which answers came too late", () => {
  localStorage.setItem("late:test t1 2408901", "2");
  render(<TestResult test={{ ...test, over: true }} />);
  expect(document.body.textContent).toContain(
    "2 answers from this device came too late",
  );
});

it("hands the paper in once when the time runs out", async () => {
  vi.useFakeTimers();
  render(<TestPaper test={{ ...test, endsAt: 2000 }} />);
  await act(() => vi.advanceTimersByTimeAsync(6000));
  expect(finishMock).toHaveBeenCalledTimes(1);
  expect(finishMock).toHaveBeenCalledWith("t1", []);
});

it("shows no marks while a championship covers the course", () => {
  render(
    <TestResult
      test={{
        ...test,
        over: true,
        marks: null,
        questions: test.questions.map((q) => ({ ...q, held: true })),
      }}
    />,
  );
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Your marks come at 10 PM",
  );
  expect(document.body.textContent).not.toMatch(/out of/);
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
  expect(
    screen.getByRole("heading", { name: "Mark your answers" }),
  ).toBeTruthy();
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

it("lets nobody work on a question that was taken out", () => {
  const retired = {
    ...question,
    retired: true,
    answered: { note: "B and C are the same.", fixed: false, reply: TAKEN_OUT },
  };
  render(<RetiredQuestion question={retired} />);
  expect(screen.getByRole("group")).toHaveProperty("disabled", true);
  expect(screen.queryByRole("button")).toBeNull();
  expect(
    screen.getByRole("heading", { name: "The question you reported is gone" }),
  ).toBeTruthy();
  expect(screen.getByText("B and C are the same.")).toBeTruthy();
});

it("shows the answer to a report once the solution may be seen", async () => {
  const user = userEvent.setup();
  vi.mocked(tryQuestion).mockResolvedValue({
    ok: true,
    data: { right: true, ...solution },
  });
  const answered = {
    ...question,
    answered: { note: "It is C.", fixed: false, reply: "Only B gives 1." },
  };
  const { rerender } = render(<QuestionCard question={answered} />);
  expect(screen.queryByText("Only B gives 1.")).toBeNull();
  await user.click(screen.getByRole("radio", { name: /Green/ }));
  await user.click(button("Check my answer"));
  expect(screen.getByText("Only B gives 1.")).toBeTruthy();
  rerender(
    <QuestionCard
      question={{
        ...answered,
        answered: { ...answered.answered, fixed: true },
      }}
      alone
    />,
  );
  expect(
    screen.getByRole("heading", { name: "Your report was right" }),
  ).toBeTruthy();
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
  // Only spaces are no answer.
  await user.clear(box);
  await user.type(box, "   ");
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(server.get(1)).toBe("");
  await user.click(button("Finish"));
  expect(screen.getByText(/1 of 1 questions have no answer/)).toBeTruthy();
});

it("reminds of a test whose time is running", async () => {
  vi.useFakeTimers();
  render(<RunningTest id="t1" title="Quick test" endsAt={65_000} now={0} />);
  expect(document.body.textContent).toContain("1:05");
  expect(screen.getByRole("link").getAttribute("href")).toBe(
    "/dashboard/questions?test=t1",
  );
  await act(() => vi.advanceTimersByTimeAsync(66_000));
  expect(screen.getByRole("link").textContent).toBe("See your marks");
});

const course = { code: "EEE 2297", title: "Signals" };

it("lists reports of the open course first, and names the other ones", () => {
  const report = (id: string, code: string, title: string) =>
    ({
      id,
      body: ["Reported " + id],
      code,
      course: title,
      reasons: ["answer"],
      yours: false,
    }) satisfies Mistakes["open"][number];
  const other = report("b", "ME 2255", "Manufacturing");
  const { rerender } = render(
    <MistakeList
      course={course}
      open={[other, report("a", "EEE 2297", "Signals")]}
      fixes={[]}
    />,
  );
  const list = (name: string) => screen.getByRole("region", { name });
  expect(list("Reported in Signals").textContent).toContain("Reported a");
  const others = list("Reported in your other courses").textContent;
  expect(others).toContain("Reported b");
  expect(others).toContain("Manufacturing");
  rerender(<MistakeList course={course} open={[other]} fixes={[]} />);
  expect(screen.getByText("No reports in this course")).toBeTruthy();
  expect(list("Reported in your other courses")).toBeTruthy();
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
  const { rerender } = render(
    <MistakeList course={course} open={[]} fixes={[fix]} />,
  );
  expect(screen.queryByText("Changed lately")).toBeNull();
  rerender(
    <MistakeList
      course={course}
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
