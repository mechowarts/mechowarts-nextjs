import { expect, it, vi } from "vitest";
import { inPaper, paperId, papersOf, pickRows, topicId } from "./practice";

vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ getScheduleDb: vi.fn() }));
vi.mock("@/lib/schedule/access", () => ({}));
vi.mock("@/lib/student-directory", () => ({}));

const row = (
  id: string,
  papers: { year: number; exam: "final" | "ct"; part: string }[],
  right: boolean | null = null,
) => ({
  id,
  kind: "written" as const,
  topicKey: null as string | null,
  papers,
  right,
  triedAt: null as Date | null,
  saved: null as boolean | null,
  savedAt: null as Date | null,
});
const rows = [
  row("a", [{ year: 2019, exam: "final", part: "10(a)" }], false),
  row("b", [
    { year: 2019, exam: "final", part: "2(b)" },
    { year: 2023, exam: "final", part: "1(a)" },
  ]),
  row("c", [{ year: 2024, exam: "ct", part: "CT 1" }], true),
  // One question can fill two parts of the same paper.
  row("d", [
    { year: 2019, exam: "final", part: "2(a)" },
    { year: 2019, exam: "final", part: "7" },
  ]),
];

it("lists the papers of a course, finals first and newest first", () => {
  expect(papersOf(rows)).toMatchObject([
    { year: 2023, exam: "final", count: 1, tried: 0 },
    { year: 2019, exam: "final", count: 3, tried: 1 },
    { year: 2024, exam: "ct", count: 1, tried: 1 },
  ]);
});

it("keeps the order of the printed paper", () => {
  const paper = paperId({ year: 2019, exam: "final" });
  expect(inPaper(rows, paper).map(({ id }) => id)).toEqual(["d", "b", "a"]);
  expect(inPaper(rows, "final1999")).toEqual([]);
});

it("tells two topics with the same words apart", () => {
  const key = "a26744c0259a6a72c46d5ca23898c3badd66fa3e";
  expect(topicId(key + "-0")).toBe("a26744c0-0");
  expect(topicId(key + "-1")).not.toBe(topicId(key + "-0"));
});

const ids = (list: { id: string }[]) => list.map(({ id }) => id).join("");

it("keeps a list as it was while someone works on it", () => {
  const since = 1000;
  const list = [
    { ...row("a", [], false), triedAt: new Date(500) },
    { ...row("b", [], true), triedAt: new Date(500) },
    // Wrong when the list was opened, right since then.
    { ...row("c", [], true), triedAt: new Date(2000) },
    { ...row("d", []), saved: true, savedAt: new Date(500) },
    { ...row("e", []), saved: false, savedAt: new Date(500) },
    // Taken off the list while it was open.
    { ...row("f", []), saved: false, savedAt: new Date(2000) },
  ];
  expect(ids(pickRows(list, [], { view: "wrong", since }))).toBe("ac");
  expect(ids(pickRows(list, [], { view: "saved", since }))).toBe("df");
  // Opened again later, or without a time.
  expect(ids(pickRows(list, [], { view: "wrong", since: 3000 }))).toBe("a");
  expect(ids(pickRows(list, [], { view: "saved" }))).toBe("d");
});

it("finds a topic, and what belongs to none", () => {
  const key = "a26744c0259a6a72c46d5ca23898c3badd66fa3e-0";
  const list = [
    { ...row("a", []), topicKey: key },
    row("b", []),
    { ...row("c", []), topicKey: "gone-0" },
  ];
  expect(ids(pickRows(list, [{ key }], { topic: topicId(key) }))).toBe("a");
  expect(ids(pickRows(list, [{ key }], { topic: "other" }))).toBe("bc");
  expect(ids(pickRows(list, [{ key }], { topic: "nothing" }))).toBe("");
  expect(ids(pickRows(list, [{ key }], { view: "all" }))).toBe("abc");
  // A championship is about several topics at once.
  const two = [{ key }, { key: "b26744c0-0" }];
  const both = two.map(({ key }) => topicId(key)).join(",");
  expect(
    ids(
      pickRows([...list, { ...row("d", []), topicKey: two[1].key }], two, {
        topic: both,
      }),
    ),
  ).toBe("ad");
});
