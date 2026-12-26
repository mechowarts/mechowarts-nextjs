// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  giveEveryoneTheMark,
  markAgain,
  saveAnswers,
  startChampionship,
  submitChampionship,
} from "@/lib/championship/actions";
import {
  listFridays,
  loadChampionship,
  loadResults,
  otherSeries,
  type PaperQuestion,
  type Results as Loaded,
} from "@/lib/championship/data";
import { HELD, timesOf } from "@/lib/championship/rules";
import { settleDue } from "@/lib/championship/settle";
import ChampionshipPage from "./page";
import Paper from "./paper";
import Results, { sentence } from "./results";
import Start from "./start";

const mocks = vi.hoisted(() => ({ refresh: vi.fn(), now: 0 }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: mocks.refresh }),
}));
vi.mock("@/lib/clock", () => ({ clock: () => new Date(mocks.now) }));
vi.mock("@/lib/championship/actions", () => ({
  startChampionship: vi.fn(async () => ({ ok: true })),
  saveAnswers: vi.fn(),
  submitChampionship: vi.fn(async () => ({ ok: true })),
  markAgain: vi.fn(async () => ({ ok: true })),
  giveEveryoneTheMark: vi.fn(async () => ({ ok: true })),
}));
vi.mock("@/lib/championship/data", () => ({
  loadChampionship: vi.fn(),
  loadResults: vi.fn(),
  listFridays: vi.fn(async () => []),
  otherSeries: vi.fn(() => []),
}));
vi.mock("@/lib/championship/settle", () => ({ settleDue: vi.fn() }));
vi.mock("@/lib/questions/community", () => ({}));
vi.mock("@/lib/questions/mock", () => ({}));
vi.mock("@/lib/student-session", () => ({ requireStudent: vi.fn() }));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => ({
    studentId: "student:2408901",
    ownSeries: "24",
  }),
}));

const friday = "2027-01-01";
const { opensAt, closesAt } = timesOf(friday);
const minutes = (count: number) => count * 60_000;
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const title = () => screen.getByRole("heading", { level: 1 }).textContent;

beforeEach(() => {
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.scrollIntoView ??= () => {};
  localStorage.clear();
  mocks.now = opensAt - minutes(600);
  vi.mocked(saveAnswers).mockResolvedValue({
    ok: true,
    data: { secondsLeft: 1500 },
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

it.each([
  [60, "20 questions in 25 minutes. You can start once"],
  [12.9, "It closes at 10 PM, so you have only 12 minutes."],
  [1.5, "you have only 1 minute."],
  [0.5, "you have only less than a minute."],
])("says before the start how long they have: %d", (left, text) => {
  render(
    <Start
      count={20}
      closesAt={closesAt}
      serverNow={closesAt - minutes(left)}
    />,
  );
  expect(document.body.textContent).toContain(text);
});

it("starts once, however often they press", async () => {
  render(<Start count={20} closesAt={closesAt} serverNow={opensAt} />);
  const user = userEvent.setup();
  await user.click(button("Start"));
  expect(button("Getting your paper…")).toHaveProperty("disabled", true);
  expect(startChampionship).toHaveBeenCalledTimes(1);
});

const choice = (n: number, answer: string | null = null): PaperQuestion => ({
  n,
  kind: "choice",
  unit: null,
  body: ["Question " + n],
  choices: [["Red"], ["Green"], ["Blue"], ["White"]],
  answer,
});
const paper = (questions: PaperQuestion[], secondsLeft = 1500) => (
  <Paper
    day={friday}
    roll="2408901"
    secondsLeft={secondsLeft}
    endsAt={opensAt + secondsLeft * 1000}
    closesAt={closesAt}
    questions={questions}
  />
);
const pick = (n: number, name: string) =>
  within(screen.getAllByRole("listitem")[n - 1]).getByRole("radio", {
    name: new RegExp(name),
  });
const lastSent = () => vi.mocked(saveAnswers).mock.lastCall?.[0].answers;

it("saves each answer at once and says how many are empty", async () => {
  const user = userEvent.setup();
  render(paper([choice(1, "0"), choice(2), choice(3)]));
  expect(pick(1, "Red")).toHaveProperty("checked", true);
  await user.click(pick(2, "Blue"));
  expect(saveAnswers).toHaveBeenLastCalledWith({
    day: friday,
    answers: [[2, "2"]],
  });
  expect(screen.getByText(/^2 of 3 answered/)).toBeTruthy();
  await user.click(button("Hand in"));
  const dialog = screen.getByRole("alertdialog");
  expect(dialog.textContent).toContain("1 of 3 questions is empty.");
  expect(submitChampionship).not.toHaveBeenCalled();
  await user.click(within(dialog).getByRole("button", { name: "Hand in" }));
  expect(submitChampionship).toHaveBeenCalledWith({ day: friday, answers: [] });
  expect(mocks.refresh).toHaveBeenCalled();
});

it("keeps answers without a connection and sends them again by itself", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  vi.mocked(saveAnswers).mockRejectedValue(new Error("offline"));
  render(paper([choice(1), choice(2)]));
  await user.click(pick(1, "Green"));
  await user.click(pick(2, "White"));
  expect(screen.getByRole("status").textContent).toContain("No connection.");
  expect(pick(1, "Green")).toHaveProperty("checked", true);
  expect(localStorage.getItem("championship-answers")).toContain('[2,"3"]');

  vi.mocked(saveAnswers).mockResolvedValue({
    ok: true,
    data: { secondsLeft: 1400 },
  });
  await act(() => vi.advanceTimersByTimeAsync(4100));
  expect(lastSent()).toEqual([
    [1, "1"],
    [2, "3"],
  ]);
  expect(screen.getByRole("status").textContent).toBe("");
  expect(localStorage.getItem("championship-answers")).toBeNull();
});

it("brings back what a reload would lose, but not for someone else", async () => {
  const keep = (roll: string) =>
    localStorage.setItem(
      "championship-answers",
      JSON.stringify({ day: friday, roll, sent: [[2, "2"]] }),
    );
  keep("2408901");
  render(paper([choice(1), choice(2)]));
  await act(async () => {});
  expect(pick(2, "Blue")).toHaveProperty("checked", true);
  expect(lastSent()).toEqual([[2, "2"]]);

  cleanup();
  vi.mocked(saveAnswers).mockClear();
  keep("2408902");
  render(paper([choice(1), choice(2)]));
  await act(async () => {});
  expect(pick(2, "Blue")).toHaveProperty("checked", false);
  expect(saveAnswers).not.toHaveBeenCalled();
});

it("hands in together with what was still on its way", async () => {
  const user = userEvent.setup();
  render(paper([choice(1), choice(2)]));
  vi.mocked(saveAnswers).mockRejectedValue(new Error("offline"));
  await user.click(pick(1, "Red"));
  await user.click(button("Hand in"));
  await user.click(
    within(screen.getByRole("alertdialog")).getByRole("button", {
      name: "Hand in",
    }),
  );
  expect(submitChampionship).toHaveBeenCalledWith({
    day: friday,
    answers: [[1, "0"]],
  });
  expect(localStorage.getItem("championship-answers")).toBeNull();
});

it("ends by itself, without a mark", async () => {
  vi.useFakeTimers();
  vi.mocked(saveAnswers).mockResolvedValue({
    ok: true,
    data: { secondsLeft: 0 },
  });
  render(paper([choice(1, "0")], 3));
  await act(() => vi.advanceTimersByTimeAsync(3100));
  expect(title()).toBe("Results at 10 PM");
  expect(screen.queryByRole("radio")).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(1100));
  expect(mocks.refresh).toHaveBeenCalled();
});

it("says which answers came too late", async () => {
  const user = userEvent.setup();
  render(paper([choice(1)]));
  vi.mocked(saveAnswers).mockResolvedValue({
    ok: false,
    error: "The time is up.",
    stale: true,
  });
  await user.click(pick(1, "Red"));
  expect(document.body.textContent).toContain("1 answer came too late");
  expect(localStorage.getItem("championship-answers")).toBeNull();
});

const solved = (id: string, changes: object = {}) => ({
  id,
  version: 1,
  kind: "choice" as const,
  course: { code: "Math 2227", title: "Mathematics" },
  topic: null,
  topicKey: null,
  marks: null,
  asked: ["Final 2019, 6(b)"],
  unit: null,
  body: ["Question " + id],
  choices: [["Red"], ["Green"], ["Blue"], ["White"]],
  right: null,
  saved: false,
  held: false,
  reports: [],
  answer: "1" as string | null | undefined,
  correct: true as boolean | null,
  solution: {
    answerIndex: 1,
    answerValue: null,
    tolerancePercent: null,
    unit: null,
    solution: ["Because of the sky."],
  },
  everyoneRight: false,
  open: true,
  ...changes,
});
const results = (changes: object = {}) =>
  ({
    id: "c1",
    day: friday,
    series: "24",
    players: 6,
    own: { marks: 1, place: 1, xp: 1500 },
    first: [
      { roll: "2408901", place: 1, marks: 1, name: "Anna", image: null },
      { roll: "2408902", place: 1, marks: 1, name: "Bilal", image: null },
    ],
    correct: null,
    questions: [
      solved("a"),
      solved("b", { answer: "2", correct: false }),
      solved("c", { answer: null, correct: false }),
    ],
    ...changes,
  }) as Loaded;

it("says how it went in one sentence", () => {
  expect(sentence({ marks: 16, place: 3, xp: 1040 }, 20)).toBe(
    "You got 16 of 20, came 3rd and earned 1,040 XP",
  );
  expect(sentence({ marks: 16, place: null, xp: 840 }, 20)).toBe(
    "You got 16 of 20 and earned 840 XP",
  );
  expect(sentence({ marks: 0, place: null, xp: 0 }, 20)).toBe(
    "You got 0 of 20",
  );
});

it("shows the first places, and every question with its solution", () => {
  render(<Results results={results()} roll="2408901" />);
  expect(title()).toBe("You got 1 of 3, came 1st and earned 1,500 XP");
  const first = screen.getByRole("region", { name: "First ten places" });
  expect(
    within(first)
      .getAllByRole("listitem")
      .map((row) => /You|Bilal/.exec(row.textContent)?.[0]),
  ).toEqual(["You", "Bilal"]);
  const questions = screen.getByRole("region", { name: "The questions" });
  expect(questions.textContent).toMatch(/Right.*Wrong.*Empty/);
  expect(within(questions).getAllByText("Because of the sky.")).toHaveLength(3);
  expect(within(questions).getAllByText(/Final 2019/)).toHaveLength(3);
  expect(
    within(questions).getAllByRole("button", { name: /Report a mistake/ }),
  ).toHaveLength(3);
  expect(screen.queryByRole("button", { name: /everyone/ })).toBeNull();
});

it("also shows the paper to someone who did not take part", () => {
  render(
    <Results
      results={results({
        own: undefined,
        players: 3,
        first: [],
        questions: [solved("a", { answer: undefined, correct: null })],
      })}
      roll="2408903"
    />,
  );
  expect(title()).toBe("The questions of this Friday");
  expect(document.body.textContent).toContain(
    "3 students took part. There are places from five students on.",
  );
  expect(screen.queryByText("Empty")).toBeNull();
  expect(screen.queryByText("Wrong")).toBeNull();
});

it("keeps a question closed that is asked again tonight", () => {
  render(
    <Results
      results={results({
        questions: [solved("a", { held: true, correct: null, solution: null })],
      })}
      roll="2408901"
    />,
  );
  expect(screen.getByText(HELD)).toBeTruthy();
  expect(screen.queryByText("Wrong")).toBeNull();
});

it("lets whoever looks after the series correct it", async () => {
  const user = userEvent.setup();
  render(
    <Results
      results={results({
        correct: { changed: 1 },
        questions: [solved("a", { everyoneRight: true }), solved("b")],
      })}
      roll="2408904"
    />,
  );
  expect(screen.getByText("Everyone got this mark")).toBeTruthy();
  await user.click(button("Mark everyone again"));
  expect(markAgain).toHaveBeenCalledWith("c1");
  // Only once for each question, and it asks first.
  await user.click(button("Give everyone the mark"));
  expect(giveEveryoneTheMark).not.toHaveBeenCalled();
  await user.click(
    within(screen.getByRole("alertdialog")).getByRole("button", {
      name: "Give the mark",
    }),
  );
  expect(giveEveryoneTheMark).toHaveBeenCalledWith({ id: "c1", question: "b" });
});

const covers = [
  {
    course: "Math 2227",
    title: "Mathematics",
    topics: ["Matrices"],
    count: 14,
    tried: 3,
    href: "/practise",
  },
];
const times = { friday, opensAt, closesAt };
/** The page and the part inside it both load on the server. */
async function open(params: { day?: string; series?: string } = {}) {
  const page = await ChampionshipPage({
    searchParams: Promise.resolve(params),
  });
  const part = page!.props.children;
  render(await part.type(part.props));
}
/** The one filled button of the page. */
const main = () =>
  [...document.querySelectorAll('[data-slot="button"]')]
    .filter((e) => /(^| )bg-(primary|action)( |$)/.test(e.className))
    .map((e) => e.textContent);

it("says when it is, what it covers and how it works", async () => {
  vi.mocked(loadChampionship).mockResolvedValue({
    ...times,
    now: mocks.now,
    state: "before",
    count: 20,
    covers,
  });
  vi.mocked(listFridays).mockResolvedValue([
    { day: "2026-12-25", courses: ["Physics"], count: 20, marks: 12, place: 2 },
    {
      day: "2026-12-18",
      courses: ["Physics"],
      count: 20,
      marks: null,
      place: null,
    },
  ]);
  await open();
  expect(settleDue).toHaveBeenCalledWith("24");
  expect(title()).toMatch(/^The championship is .* at 8 PM$/);
  expect(main()).toEqual(["Practise for Friday"]);
  const covered = screen.getByRole("link", { name: /Matrices/ });
  expect(covered.getAttribute("href")).toBe("/practise");
  const past = screen.getByRole("link", { name: /12 of 20/ });
  expect(past.textContent).toContain("2nd place");
  expect(past.getAttribute("href")).toBe(
    "/dashboard/championship?day=2026-12-25",
  );
  expect(screen.getByRole("link", { name: /Not taken/ })).toBeTruthy();
});

it("offers Start as the one button while it is open", async () => {
  mocks.now = opensAt;
  vi.mocked(loadChampionship).mockResolvedValue({
    ...times,
    now: mocks.now,
    state: "open",
    count: 20,
    covers,
  });
  await open();
  expect(main()).toEqual(["Start"]);
  // The closed solutions there would show which questions are in the paper.
  expect(screen.getByText("Matrices")).toBeTruthy();
  expect(screen.queryByRole("link", { name: /Matrices/ })).toBeNull();
});

it("shows no mark before 10 PM", async () => {
  mocks.now = opensAt + minutes(40);
  vi.mocked(loadChampionship).mockResolvedValue({
    ...times,
    now: mocks.now,
    state: "done",
    count: 20,
    answered: 18,
    submitted: true,
  });
  await open();
  expect(title()).toBe("Results at 10 PM");
  expect(document.body.textContent).toContain("You answered 18 of 20");
});

it.each([
  [
    {
      state: "skipped",
      reason: "It falls in Winter break.",
      next: "2027-01-15",
    },
    "It falls in Winter break. The next one is",
  ],
  [{ state: "too few" }, "too few questions"],
] as const)("says why there is none: %j", async (state, text) => {
  vi.mocked(loadChampionship).mockResolvedValue({
    ...times,
    now: mocks.now,
    ...state,
  } as never);
  await open();
  expect(title()).toBe("There is no championship this Friday");
  expect(document.body.textContent).toContain(text);
  expect(main()).toEqual(["Practise questions"]);
});

it("opens another series only for whoever looks after it", async () => {
  vi.mocked(loadResults).mockResolvedValue(null);
  await open({ day: friday, series: "23" });
  expect(settleDue).not.toHaveBeenCalled();
  expect(title()).toBe("There is nothing to open here");
  vi.mocked(otherSeries).mockReturnValue(["23"]);
  await open({ day: friday, series: "23" });
  expect(settleDue).toHaveBeenCalledWith("23");
});
