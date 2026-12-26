import { getTableName, type SQL, type Table } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, expect, it, vi } from "vitest";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { utcMilliseconds } from "@/lib/schedule/dates";
import {
  giveEveryoneTheMark,
  markAgain,
  saveAnswers,
  startChampionship,
  submitChampionship,
} from "./actions";
import { loadChampionship, loadResults } from "./data";
import { heldQuestions } from "./held";
import { optionOrder, questionOrder } from "./order";
import { championshipToday } from "./plan";
import { GRACE, HELD, MINUTES, timesOf } from "./rules";
import { settleDue } from "./settle";

type Row = Record<string, unknown>;
const mocks = vi.hoisted(() => ({
  now: 0,
  access: {} as Record<string, unknown>,
  semester: null as Record<string, unknown> | null,
  /** What each table gives, whatever is asked about it. */
  tables: {} as Record<string, Record<string, unknown>[]>,
  /** Everything that was written, in order. */
  written: [] as [what: string, values: unknown][],
  /** The values the conditions compare with. */
  asked: [] as [table: string, params: unknown[]][],
  held: false,
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/clock", () => ({ clock: () => new Date(mocks.now) }));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => mocks.access,
  canEditContent: (
    { isAdmin, contentSeries }: ScheduleAccess,
    series: string,
  ) => isAdmin || contentSeries.includes(series),
}));
vi.mock("@/lib/student-directory", () => ({
  studentDirectory: async () => ({
    people: [{ roll: "2408901", name: "Anna", image: null }],
  }),
}));
vi.mock("@/lib/schedule/queries", () => ({
  getSemesterOptions: async () => (mocks.semester ? [mocks.semester] : []),
  loadSemesterData: async () => ({
    semester: mocks.semester,
    courses: [{ id: "m", code: "Math 2227", type: "theory" }],
    classTests: [],
    finalExams: [],
  }),
  getClassProgress: async () => [],
  semesterCourseIds: () => [],
}));
vi.mock("@/lib/questions/semester", () => ({
  openCourses: async () => new Set(["Math 2227"]),
}));
vi.mock("@/lib/questions/practice", async (load) => ({
  ...(await load<typeof import("@/lib/questions/practice")>()),
  courseQuestions: async () => ({
    title: "Mathematics",
    topics: [],
    rows: mocks.tables.questions,
  }),
  loadQuestions: async (_: unknown, ids: string[]) =>
    ids.map((id) => ({
      id,
      course: { code: "Math 2227", title: "Mathematics" },
      choices: [["Red"], ["Green"], ["Blue"], ["White"]],
      held: mocks.held,
    })),
}));
vi.mock("@/lib/leagues/data", () => ({
  settleLeagues: async (series: string) =>
    void mocks.written.push(["leagues", series]),
}));

const dialect = new PgDialect();
const values = (condition: SQL) => dialect.sqlToQuery(condition).params;
/** A database that gives prepared rows, but only the columns asked for. */
vi.mock("@/db", () => {
  const query = (
    start: string,
    rows: () => Row[],
    also: Record<string, (value: never) => void> = {},
  ) => {
    let table = start;
    const chain: object = new Proxy(
      {},
      {
        get: (_, name: string) => {
          if (name === "then")
            return (done: (rows: Row[]) => void) =>
              done(table === "select" ? [] : rows());
          return (value: never) => {
            if (name === "where")
              mocks.asked.push([table, values(value as SQL)]);
            also[name]?.(value);
            if (name === "from") table = getTableName(value as Table);
            return chain;
          };
        },
      },
    );
    return chain;
  };
  const db = {
    select: (columns?: Row) => {
      let from = "";
      return query(
        "select",
        () =>
          (mocks.tables[from] ?? []).map((row) =>
            columns
              ? Object.fromEntries(
                  Object.keys(columns).map((key) => [key, row[key]]),
                )
              : row,
          ),
        { from: (table: Table) => (from = getTableName(table)) },
      );
    },
    insert: (table: Table) => {
      const name = getTableName(table);
      return query(name, () => mocks.tables["new " + name] ?? [], {
        values: (values: unknown) =>
          void mocks.written.push(["insert " + name, values]),
      });
    },
    // Only an entry whose time is not over gets saved, as in the database.
    update: (table: Table) => {
      const name = getTableName(table);
      let until = "";
      return query(
        name,
        () =>
          (mocks.tables[name] ?? []).filter(
            ({ endsAt }) => !until || (endsAt as Date).toISOString() >= until,
          ),
        {
          set: (values: unknown) =>
            void mocks.written.push(["update " + name, values]),
          where: (condition: SQL) => {
            until = String(values(condition).at(-1) ?? "");
            if (!/^\d{4}-.*Z$/.test(until)) until = "";
          },
        },
      );
    },
    execute: async (statement: SQL) =>
      void mocks.written.push(["sql", dialect.sqlToQuery(statement)]),
    transaction: (run: (tx: unknown) => unknown) => run(db),
    $count: async (table: Table) =>
      (mocks.tables[getTableName(table)] ?? []).length,
  };
  return { getScheduleDb: () => db };
});

const friday = "2027-01-01";
const { opensAt, closesAt } = timesOf(friday);
const minutes = (count: number) => count * 60_000;
const ID = "3f0c7d1e-1111-4222-8333-444455556666";
const roll = "2408901";
const choices = ["Red", "Green", "Blue", "White"];
const paper = Array.from({ length: 12 }, (_, i) => ({
  id: "secret-id-" + i,
  course: "Math 2227",
  state: "checked",
  kind: "choice",
  topicKey: null,
  right: null,
  body: "Question " + i,
  choices,
  figures: [],
  unit: null,
  answerIndex: 2,
  answerValue: null,
  tolerancePercent: null,
  explanation: "secret solution",
  papers: [],
  version: 1,
  everyoneRight: false,
}));
const championship = {
  id: ID,
  seriesCode: "24",
  day: friday,
  opensAt: new Date(opensAt),
  closesAt: new Date(closesAt),
  covers: [{ course: "Math 2227", topics: [] }],
  settledAt: null as Date | null,
};
const entry = (startedAt: number, more: Row = {}) => ({
  id: ID,
  championshipId: ID,
  roll,
  startedAt: new Date(startedAt),
  endsAt: new Date(startedAt + minutes(MINUTES)),
  submittedAt: null,
  answers: {} as Record<string, string>,
  marks: null,
  place: null,
  xp: null,
  ...more,
});
const student = {
  studentId: "student:" + roll,
  ownSeries: "24",
  isAdmin: false,
  contentSeries: [] as string[],
};
const access = (changes: Row = {}) =>
  ({ ...student, ...changes }) as unknown as ScheduleAccess;
const run = (what: string) =>
  mocks.written.filter(([name]) => name === what).map(([, values]) => values);

/** A Friday evening whose paper is written. */
const written = (...entries: Row[]) => {
  mocks.tables = {
    championships: [championship],
    championship_questions: paper.map((question) => ({
      ...question,
      question,
    })),
    championship_entries: entries,
    questions: paper,
    curriculum: [{ code: "Math 2227", title: "Mathematics", syllabus: "" }],
  };
};

beforeEach(() => {
  mocks.now = opensAt + minutes(5);
  mocks.access = student;
  mocks.semester = {
    id: "s",
    seriesCode: "24",
    level: "2-2",
    state: "active",
    firstTeachingDate: "2026-11-23",
    vacations: [],
  };
  mocks.tables = {
    questions: paper,
    curriculum: [{ code: "Math 2227", title: "Mathematics", syllabus: "" }],
  };
  mocks.written = [];
  mocks.asked = [];
  mocks.held = false;
});

it("says what is happening before, on and after a Friday", async () => {
  const state = async () => (await loadChampionship(access())).state;
  expect(await state()).toBe("open");
  mocks.now = opensAt - 1;
  expect(await state()).toBe("before");
  written(entry(opensAt));
  expect(await state()).toBe("running");
  mocks.now = opensAt + minutes(MINUTES);
  expect(await state()).toBe("done");
  written(entry(mocks.now, { submittedAt: new Date(mocks.now) }));
  expect(await state()).toBe("done");
});

it("has none without a semester, in a vacation, or with nine questions", async () => {
  mocks.tables.questions = paper.slice(0, 9);
  expect(await loadChampionship(access())).toMatchObject({ state: "too few" });
  expect(await startChampionship()).toMatchObject({
    ok: false,
    error: "There are too few questions for a championship.",
  });
  mocks.tables.questions = paper;
  mocks.semester!.vacations = [
    { name: "Winter break", start: friday, end: "2027-01-08" },
  ];
  expect(await loadChampionship(access())).toMatchObject({
    state: "skipped",
    reason: "It falls in Winter break.",
    next: "2027-01-15",
  });
  expect(await startChampionship()).toMatchObject({ ok: false });
  mocks.semester = null;
  expect(await loadChampionship(access())).toEqual({ state: "no semester" });
  expect(await startChampionship()).toMatchObject({ ok: false });
  expect(run("insert championships")).toEqual([]);
});

it("sends no answer, solution or original order before it closes", async () => {
  const answers = { "secret-id-3": "2" };
  written(entry(opensAt, { answers }));
  const sent = [
    await loadChampionship(access()),
    await startChampionship(),
    await saveAnswers({ day: friday, roll, answers: [[1, "0"]] }),
    await submitChampionship({ day: friday, roll, answers: [] }),
  ];
  written();
  sent.push(await loadChampionship(access()));
  mocks.tables.championships = [];
  sent.push(await loadChampionship(access()));
  const all = JSON.stringify(sent);
  expect(all).toContain("Question 3");
  expect(all).not.toMatch(/answerIndex|answerValue|tolerance|explanation/);
  // Someone could look a question up in the bank by its id.
  expect(all).not.toContain("secret");
  expect(all).not.toContain(ID);
  // Their own answer comes back as the place where it stood.
  const next = sent[0] as { questions: { n: number; answer: string | null }[] };
  const n = questionOrder(
    ID,
    roll,
    paper.map(({ id }) => id),
  ).indexOf("secret-id-3");
  expect(next.questions[n].answer).toBe(
    String(optionOrder(ID, roll, "secret-id-3", choices).indexOf(2)),
  );
});

it("is open from 8 PM to 10 PM, with 25 minutes or what is left", async () => {
  written();
  mocks.now = opensAt - 1;
  expect(await startChampionship()).toMatchObject({
    ok: false,
    error: "It is open on Friday from 8 PM to 10 PM.",
  });
  mocks.now = closesAt;
  expect(await startChampionship()).toMatchObject({ ok: false });
  expect(run("insert championship_entries")).toEqual([]);
  mocks.now = opensAt;
  expect(await startChampionship()).toMatchObject({ ok: true });
  mocks.now = utcMilliseconds(friday, "21:50");
  expect(await startChampionship()).toMatchObject({ ok: true });
  expect(run("insert championship_entries")).toEqual([
    {
      championshipId: ID,
      roll,
      startedAt: new Date(opensAt),
      endsAt: new Date(opensAt + minutes(25)),
    },
    {
      championshipId: ID,
      roll,
      startedAt: new Date(mocks.now),
      endsAt: new Date(closesAt),
    },
  ]);
});

it("writes one paper for the series, also when two start together", async () => {
  mocks.tables["new championships"] = [{ id: ID }];
  expect(await startChampionship()).toMatchObject({ ok: true });
  expect(run("insert championships")).toMatchObject([
    { seriesCode: "24", level: "2-2", day: friday },
  ]);
  const [drawn] = run("insert championship_questions") as Row[][];
  expect(drawn).toHaveLength(12);
  expect(drawn.map(({ position }) => position)).toEqual(
    paper.map((_, i) => i + 1),
  );
  // The other one was first: nothing is written, and its paper counts.
  mocks.written = [];
  mocks.tables["new championships"] = [];
  let looked = 0;
  Object.defineProperty(mocks.tables, "championships", {
    get: () => (looked++ ? [championship] : []),
  });
  expect(await startChampionship()).toMatchObject({ ok: true });
  expect(run("insert championship_questions")).toEqual([]);
  expect(run("insert championship_entries")).toMatchObject([
    { championshipId: ID },
  ]);
});

it("keeps an answer that arrives at 25:03, and refuses it at 25:10", async () => {
  written(entry(opensAt));
  const input = { day: friday, roll, answers: [[1, "0"]] } as const;
  const save = (after: number) => {
    mocks.now = opensAt + minutes(25) + after;
    return saveAnswers({ ...input, answers: [[1, "0"]] });
  };
  for (const after of [-60_000, 3000])
    expect(await save(after)).toMatchObject({
      ok: true,
      data: { now: mocks.now },
    });
  expect(await save(GRACE + 5000)).toEqual({
    ok: false,
    error: "The time is up.",
    stale: true,
  });
});

it("saves the original option, and takes an emptied answer back", async () => {
  written(entry(opensAt));
  const order = questionOrder(
    ID,
    roll,
    paper.map(({ id }) => id),
  );
  await saveAnswers({
    day: friday,
    roll,
    answers: [
      [4, "1"],
      [5, ""],
    ],
  });
  const [{ answers }] = run("update championship_entries") as {
    answers: SQL;
  }[];
  const { sql, params } = dialect.sqlToQuery(answers);
  expect(sql).toMatch(/^jsonb_strip_nulls\(.* \|\| \$1::jsonb\)$/);
  expect(JSON.parse(params[0] as string)).toEqual({
    [order[3]]: String(optionOrder(ID, roll, order[3], choices)[1]),
    [order[4]]: null,
  });
  // Only their own entry, in their own series.
  expect(mocks.asked[0]).toEqual([
    "championship_entries",
    [roll, "24", friday],
  ]);
});

it("says everything that is saved, as it stands on their own paper", async () => {
  written(entry(opensAt, { answers: { "secret-id-3": "2" } }));
  const page = await loadChampionship(access());
  if (page.state !== "running") throw new Error(page.state);
  const shown = page.questions.flatMap(({ n, answer }) =>
    answer === null ? [] : [[n, answer]],
  );
  expect(shown).toHaveLength(1);
  // Another tab or device asks without an answer of its own.
  expect(await saveAnswers({ day: friday, roll, answers: [] })).toEqual({
    ok: true,
    data: { now: mocks.now, answers: shown },
  });
  expect(run("update championship_entries")).toEqual([]);
});

it("is over on Today once a student has handed in or ran out of time", async () => {
  const data = { semester: mocks.semester } as unknown as Parameters<
    typeof championshipToday
  >[0];
  const end = async () =>
    (await championshipToday(data, roll, new Date(mocks.now)))?.end;
  written();
  expect(await end()).toBe("22:00");
  written(entry(opensAt));
  expect(await end()).toBe("22:00");
  mocks.now = opensAt + minutes(30);
  expect(await end()).toBe("20:25");
  written(
    entry(opensAt, { submittedAt: new Date(opensAt + minutes(12) + 5000) }),
  );
  expect(await end()).toBe("20:12");
});

it("closes every question of its courses, also the written ones", async () => {
  await heldQuestions(["w"]);
  // A condition on the kind would be a third value here.
  expect(mocks.asked).toEqual([
    ["questions", ["w", new Date(mocks.now - GRACE).toISOString()]],
  ]);
});

it.each([
  [[[13, "0"]], "That question is not on your paper."],
  [[[1, "4"]], "Pick one of the four."],
  [[[1, "x".repeat(61)]], "That answer is too long."],
])("refuses the answer %j", async (answers, error) => {
  written(entry(opensAt));
  expect(
    await saveAnswers({
      day: friday,
      roll: "2408901",
      answers: answers as [number, string][],
    }),
  ).toMatchObject({ ok: false, error });
  expect(run("update championship_entries")).toEqual([]);
});

it("never takes the answers of someone who was signed in before", async () => {
  written(entry(opensAt));
  mocks.now = opensAt;
  expect(
    await saveAnswers({ day: friday, roll: "2408902", answers: [[1, "0"]] }),
  ).toMatchObject({ ok: false, error: "Somebody else is signed in now." });
  expect(run("update championship_entries")).toEqual([]);
});

it("keeps nothing more once it is handed in, or was never started", async () => {
  written(entry(opensAt, { submittedAt: new Date(opensAt) }));
  const save = () => saveAnswers({ day: friday, roll, answers: [[1, "0"]] });
  expect(await save()).toMatchObject({
    error: "You have handed in your answers already.",
    stale: true,
  });
  written();
  expect(await save()).toMatchObject({
    error: "Start the championship first.",
  });
  expect(run("update championship_entries")).toEqual([]);
});

it("marks a championship once, also someone who never handed in", async () => {
  written(
    entry(opensAt, {
      answers: { "secret-id-0": "2", "secret-id-1": "0" },
    }),
  );
  mocks.now = closesAt + GRACE + 1;
  await settleDue("24");
  const [marks, versions] = run("sql") as { sql: string; params: unknown[] }[];
  expect(JSON.parse(marks.params[0] as string)).toEqual([
    { roll, marks: 1, place: null, xp: 67 },
  ]);
  // A correction never takes XP away.
  expect(marks.sql).toContain("greatest(e.xp, r.xp)");
  expect(versions.sql).toContain("set version = q.version");
  // What went wrong waits in the question bank.
  expect(run("insert question_tries")).toEqual([
    [
      {
        roll,
        questionId: "secret-id-0",
        right: true,
        triedAt: championship.closesAt,
      },
      {
        roll,
        questionId: "secret-id-1",
        right: false,
        triedAt: championship.closesAt,
      },
    ],
  ]);
  // Its XP belongs to the week that ends that night.
  expect(mocks.written.at(-1)).toEqual(["leagues", "24"]);
  // Another visit had to wait, and finds it done.
  mocks.written = [];
  mocks.tables.championships = [
    { ...championship, settledAt: new Date(mocks.now) },
  ];
  await settleDue("24");
  expect(mocks.written).toEqual([["leagues", "24"]]);
});

it("lets only those who look after the series correct it", async () => {
  written(entry(opensAt));
  mocks.tables.championships = [
    { ...championship, settledAt: new Date(closesAt) },
  ];
  const give = () => giveEveryoneTheMark({ id: ID, question: "secret-id-1" });
  for (const correct of [() => markAgain(ID), give])
    for (const contentSeries of [[], ["23"]]) {
      mocks.access = { ...student, contentSeries };
      expect(await correct()).toMatchObject({
        ok: false,
        error: "That championship was not found.",
      });
    }
  expect(mocks.written).toEqual([]);
  mocks.access = { ...student, contentSeries: ["24"] };
  expect(await give()).toMatchObject({ ok: true });
  expect(run("update championship_questions")).toEqual([
    { everyoneRight: true },
  ]);
  expect(run("sql")).toHaveLength(2);
  // Not before it is marked: that would give the answers away.
  mocks.tables.championships = [championship];
  expect(await give()).toMatchObject({ ok: false });
});

it("shows results only when it is marked, and only to its series", async () => {
  written(
    entry(opensAt, { answers: { "secret-id-0": "2" }, marks: 1, xp: 67 }),
  );
  expect(await loadResults(access(), friday)).toBeNull();
  mocks.tables.championships = [
    { ...championship, settledAt: new Date(closesAt) },
  ];
  expect(await loadResults(access(), "tomorrow")).toBeNull();
  expect(await loadResults(access(), friday, "23")).toBeNull();
  const results = (await loadResults(access(), friday))!;
  expect(results).toMatchObject({ players: 1, own: { marks: 1, xp: 67 } });
  expect(results.correct).toBeNull();
  const own = results.questions.find(({ id }) => id === "secret-id-0")!;
  // The options stand where they stood on this student's paper.
  expect(own.choices![Number(own.answer)]).toEqual(["Blue"]);
  expect(own.solution!.answerIndex).toBe(Number(own.answer));
  expect(own.correct).toBe(true);
  expect(
    (await loadResults(access({ contentSeries: ["24"] }), friday))!.correct,
  ).toEqual({ changed: 0 });
});

it("keeps a solution closed that tonight's paper asks again", async () => {
  written(
    entry(opensAt, { answers: { "secret-id-0": "2" }, marks: 1, xp: 67 }),
  );
  mocks.tables.championships = [
    { ...championship, settledAt: new Date(closesAt) },
  ];
  mocks.held = true;
  const { questions } = (await loadResults(access(), friday))!;
  for (const { solution, correct } of questions)
    expect([solution, correct]).toEqual([null, null]);
  expect(HELD).toContain("10 PM");
});
