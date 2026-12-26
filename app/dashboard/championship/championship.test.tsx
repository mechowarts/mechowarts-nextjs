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
import { serverClock } from "@/lib/use-server-time";
import SendWaiting from "../questions/send-waiting";
import { papers } from "../questions/use-answers";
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
/** The answers the server has. */
const server = new Map<number, string>();
const online = () =>
  vi.mocked(saveAnswers).mockImplementation(async ({ answers }) => {
    for (const [n, answer] of answers) server.set(n, answer);
    return { ok: true, data: { now: opensAt, answers: [...server] } };
  });
const offline = () => {
  const lost = new Error("offline");
  vi.mocked(saveAnswers).mockRejectedValue(lost);
  vi.mocked(submitChampionship).mockRejectedValue(lost);
};

beforeEach(() => {
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.scrollIntoView ??= () => {};
  localStorage.clear();
  papers.clear();
  serverClock.ahead = -Infinity;
  server.clear();
  mocks.now = opensAt - minutes(600);
  online();
  vi.mocked(submitChampionship).mockResolvedValue({ ok: true });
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
  [0.5, "It closes at 10 PM, so you have less than a minute."],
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

const roll = "2408901";
const choice = (n: number, answer: string | null = null): PaperQuestion => ({
  n,
  kind: "choice",
  unit: null,
  body: ["Question " + n],
  choices: [["Red"], ["Green"], ["Blue"], ["White"]],
  answer,
});
const paper = (questions: PaperQuestion[], seconds = 1500) => (
  <Paper
    day={friday}
    roll={roll}
    now={opensAt}
    endsAt={opensAt + seconds * 1000}
    closesAt={closesAt}
    questions={questions}
  />
);
const KEPT = "answers:championship 2027-01-01 2408901";
const pick = (n: number, name: string) =>
  within(screen.getAllByRole("listitem")[n - 1]).getByRole("radio", {
    name: new RegExp(name),
  });
/** What an earlier page could not send. */
const keep = (kept: [n: number, answers: string[]][], whose = roll) =>
  localStorage.setItem(
    "answers:championship 2027-01-01 " + whose,
    JSON.stringify(kept),
  );
const lastSent = () => vi.mocked(saveAnswers).mock.lastCall?.[0].answers;
const handIn = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(button("Hand in"));
  await user.click(
    within(screen.getByRole("alertdialog")).getByRole("button", {
      name: "Hand in",
    }),
  );
};

it("saves each answer at once and says how many are empty", async () => {
  const user = userEvent.setup();
  server.set(1, "0");
  render(paper([choice(1, "0"), choice(2), choice(3)]));
  expect(pick(1, "Red")).toHaveProperty("checked", true);
  await user.click(pick(2, "Blue"));
  expect(saveAnswers).toHaveBeenLastCalledWith({
    day: friday,
    roll,
    answers: [[2, "2"]],
  });
  expect(screen.getByText(/^2 of 3 answered/)).toBeTruthy();
  await user.click(button("Hand in"));
  const dialog = screen.getByRole("alertdialog");
  expect(dialog.textContent).toContain("1 of 3 questions is empty.");
  expect(submitChampionship).not.toHaveBeenCalled();
  await user.click(within(dialog).getByRole("button", { name: "Hand in" }));
  expect(submitChampionship).toHaveBeenCalledWith({
    day: friday,
    roll,
    answers: [],
  });
  await vi.waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
});

it("keeps answers without a connection and sends them again by itself", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  offline();
  render(paper([choice(1), choice(2)]));
  await user.click(pick(1, "Green"));
  await user.click(pick(2, "White"));
  expect(screen.getByRole("status").textContent).toContain("No connection.");
  expect(pick(1, "Green")).toHaveProperty("checked", true);
  expect(localStorage.getItem(KEPT)).toContain('[2,["3"');

  online();
  await act(() => vi.advanceTimersByTimeAsync(4100));
  expect(lastSent()).toEqual([
    [1, "1"],
    [2, "3"],
  ]);
  expect(screen.getByRole("status").textContent).toBe("");
  expect(localStorage.getItem(KEPT)).toBeNull();
});

it("brings back what a reload would lose, but not for someone else", async () => {
  keep([[2, ["2", ""]]]);
  render(paper([choice(1), choice(2)]));
  await act(async () => {});
  expect(pick(2, "Blue")).toHaveProperty("checked", true);
  expect(lastSent()).toEqual([[2, "2"]]);

  cleanup();
  papers.clear();
  server.clear();
  keep([[2, ["2", ""]]], "2408902");
  render(paper([choice(1), choice(2)]));
  await act(async () => {});
  expect(pick(2, "Blue")).toHaveProperty("checked", false);
  expect(lastSent()).toEqual([]);
});

it("shows the newest answers and the real time on an old copy of the page", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  const first = paper([choice(1), choice(2)]);
  render(first);
  await user.click(pick(1, "Green"));
  await user.click(pick(2, "White"));
  cleanup();
  await act(() => vi.advanceTimersByTimeAsync(minutes(5)));
  // Back shows the page as it was at the start, here without a connection.
  offline();
  render(first);
  expect(pick(1, "Green")).toHaveProperty("checked", true);
  expect(pick(2, "White")).toHaveProperty("checked", true);
  expect(screen.getByText(/^2 of 2 answered/)).toBeTruthy();
  expect(screen.getByRole("timer").textContent).toMatch(/(20:00|19:5\d)$/);
});

it("takes over what another device or another tab answered", async () => {
  // The server has more than this old copy of the page.
  server.set(1, "1");
  render(paper([choice(1), choice(2)]));
  await act(async () => {});
  expect(pick(1, "Green")).toHaveProperty("checked", true);

  // Another tab without a connection leaves its answer in the browser.
  offline();
  keep([[2, ["0", ""]]]);
  act(
    () => void window.dispatchEvent(new StorageEvent("storage", { key: KEPT })),
  );
  expect(pick(2, "Red")).toHaveProperty("checked", true);
});

it("keeps a newer answer of another device", async () => {
  // The server was last seen with these: 1 empty, 2 with "0", 3 with "0".
  server.set(1, "3");
  server.set(2, "0");
  server.set(3, "2");
  keep([
    [1, ["1", ""]],
    [2, ["1", "0"]],
    // The first of the two arrived, but nobody heard that it did.
    [3, ["1", "2", "0"]],
  ]);
  render(paper([choice(1), choice(2, "0"), choice(3, "0")]));
  await vi.waitFor(() => expect(localStorage.getItem(KEPT)).toBeNull());
  expect([...server]).toEqual([
    [1, "3"],
    [2, "1"],
    [3, "1"],
  ]);
  expect(pick(1, "White")).toHaveProperty("checked", true);
});

it("sends what waits from any page, but never for someone else", async () => {
  vi.useFakeTimers();
  offline();
  keep([[2, ["2", ""]]]);
  keep([[1, ["1", ""]]], "2408902");
  render(<SendWaiting roll={roll} />);
  await act(() => vi.advanceTimersByTimeAsync(100));
  expect(server.size).toBe(0);
  expect(localStorage.getItem(KEPT)).toContain('[2,["2"');
  online();
  act(() => void window.dispatchEvent(new Event("online")));
  await act(() => vi.advanceTimersByTimeAsync(100));
  expect([...server]).toEqual([[2, "2"]]);
  expect(saveAnswers).toHaveBeenLastCalledWith({
    day: friday,
    roll,
    answers: [[2, "2"]],
  });
  expect(Object.keys(localStorage)).toEqual([
    "answers:championship 2027-01-01 2408902",
  ]);
});

it("forgets what came too late, and the page says how many", async () => {
  mocks.now = opensAt + minutes(40);
  vi.mocked(loadChampionship).mockResolvedValue({
    ...times,
    now: mocks.now,
    state: "done",
    count: 20,
    answered: 18,
    submitted: false,
  });
  vi.mocked(saveAnswers).mockImplementation(async ({ answers }) =>
    answers.length
      ? { ok: false, error: "The time is up.", stale: true }
      : { ok: true, data: { now: mocks.now, answers: [] } },
  );
  keep([
    [1, ["1", ""]],
    [2, ["2", ""]],
  ]);
  await open();
  render(<SendWaiting roll={roll} />);
  const LATE = "2 answers from this device came too late and do not count.";
  expect(await screen.findByText(LATE)).toBeTruthy();
  expect(localStorage.getItem(KEPT)).toBeNull();
  // Also after a reload.
  cleanup();
  papers.clear();
  await open();
  expect(screen.getByText(LATE)).toBeTruthy();
});

it("hands in together with what was still on its way", async () => {
  const user = userEvent.setup();
  render(paper([choice(1), choice(2)]));
  await act(async () => {});
  vi.mocked(saveAnswers).mockRejectedValue(new Error("offline"));
  await user.click(pick(1, "Red"));
  await handIn(user);
  expect(submitChampionship).toHaveBeenCalledWith({
    day: friday,
    roll,
    answers: [[1, "0"]],
  });
  expect(localStorage.getItem(KEPT)).toBeNull();
});

it("says so while a hand in does not get through", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  offline();
  render(paper([choice(1)]));
  await user.click(pick(1, "Red"));
  await handIn(user);
  const note = screen.getByRole("status");
  expect(note.textContent).toContain("it is not handed in yet");
  expect(note.className).toContain("text-destructive");
  expect(button("Hand in")).toHaveProperty("disabled", false);
  online();
  await act(() => vi.advanceTimersByTimeAsync(4100));
  expect(screen.getByRole("status").textContent).toBe("");
});

it("ends by itself, without a mark", async () => {
  vi.useFakeTimers();
  render(paper([choice(1, "0")], 3));
  await act(() => vi.advanceTimersByTimeAsync(3100));
  expect(title()).toBe("Results at 10 PM");
  expect(screen.queryByRole("radio")).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(1100));
  expect(mocks.refresh).toHaveBeenCalled();
});

it.each(["The time is up.", "You have handed in your answers already."])(
  "says which answers do not count, and why: %s",
  async (error) => {
    const user = userEvent.setup();
    render(paper([choice(1)]));
    await act(async () => {});
    vi.mocked(saveAnswers).mockResolvedValue({ ok: false, error, stale: true });
    await user.click(pick(1, "Red"));
    expect(title()).toBe("Results at 10 PM");
    expect(document.body.textContent).toContain(error);
    screen.getByText(
      "1 answer from this device came too late and does not count.",
    );
    expect(localStorage.getItem(KEPT)).toBeNull();
    await vi.waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
  },
);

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
  retired: false,
  reports: [],
  answered: null,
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
    "3 students took part. There are places when at least five do.",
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
  // An empty paper gets no marks, also not this one.
  cleanup();
  render(
    <Results
      results={results({
        own: { marks: 0, place: null, xp: 0 },
        correct: { changed: 1 },
        questions: [
          solved("a", { answer: null, correct: false, everyoneRight: true }),
          solved("b", { answer: null, correct: false }),
        ],
      })}
      roll="2408904"
    />,
  );
  expect(screen.queryByText("Everyone got this mark")).toBeNull();
  expect(screen.getAllByText("Empty")).toHaveLength(2);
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

it("sends them to the first topics with questions they have not tried", async () => {
  const done = { ...covers[0], tried: 14 };
  const next = { ...covers[0], course: "ME 2255", href: "/next" };
  const target = async (all: typeof covers) => {
    cleanup();
    vi.mocked(loadChampionship).mockResolvedValue({
      ...times,
      now: mocks.now,
      state: "before",
      count: 20,
      covers: all,
    });
    await open();
    return screen
      .getByRole("link", { name: "Practise for Friday" })
      .getAttribute("href");
  };
  expect(await target([done, next])).toBe("/next");
  expect(await target([done, { ...next, tried: 14 }])).toBe("/practise");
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
