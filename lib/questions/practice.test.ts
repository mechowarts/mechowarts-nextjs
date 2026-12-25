import { expect, it, vi } from "vitest";
import { inPaper, paperId, papersOf, topicId } from "./practice";

vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ getScheduleDb: vi.fn() }));
vi.mock("@/lib/schedule/access", () => ({}));
vi.mock("@/lib/student-directory", () => ({}));

const row = (
  id: string,
  papers: { year: number; exam: "final" | "ct"; part: string }[],
  right: boolean | null = null,
) => ({ id, kind: "written" as const, topicKey: null, papers, right });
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
