import { expect, it } from "vitest";
import { hasMark, isPlayer, markEntries } from "./marks";

const paper = (count: number, everyoneRight = false) =>
  Array.from({ length: count }, (_, i) => ({
    id: "q" + i,
    kind: "choice" as const,
    answerIndex: 1,
    answerValue: null,
    tolerancePercent: null,
    unit: null,
    everyoneRight: everyoneRight && i === count - 1,
  }));
/** Answers `right` questions right and `wrong` more of them wrong. */
const entry = (roll: string, right: number, wrong = 0) => ({
  roll,
  answers: Object.fromEntries(
    Array.from({ length: right + wrong }, (_, i) => [
      "q" + i,
      i < right ? "1" : "2",
    ]),
  ),
});
const xp = (questions: number, ...entries: ReturnType<typeof entry>[]) =>
  markEntries(paper(questions), entries).map(({ xp }) => xp);

it("gives 200 XP for half of the answers and 40 for each right one", () => {
  expect(xp(20, entry("1", 0, 10))).toEqual([200]);
  expect(xp(20, entry("1", 0, 9))).toEqual([0]);
  expect(xp(20, entry("1", 20))).toEqual([1000]);
  expect(xp(20, entry("1", 3))).toEqual([120]);
  // With other sizes, the right ones still add up to 800.
  expect(xp(13, entry("1", 13), entry("2", 1, 6))).toEqual([1000, 262]);
  expect(xp(13, entry("1", 0, 6))).toEqual([0]);
});

it("gives places from five players on, and equal marks share one", () => {
  const four = [20, 18, 18, 5].map((right, i) => entry(String(i), right));
  expect(markEntries(paper(20), four).map(({ place }) => place)).toEqual([
    null,
    null,
    null,
    null,
  ]);
  const five = markEntries(paper(20), [...four, entry("4", 4, 16)]);
  expect(five.map(({ place }) => place)).toEqual([1, 2, 2, 4, 5]);
  expect(five.map(({ xp }) => xp)).toEqual([
    1500,
    200 + 720 + 300,
    200 + 720 + 300,
    200,
    200 + 160,
  ]);
});

it("counts only those who answered something as players", () => {
  expect(isPlayer(entry("1", 0))).toBe(false);
  const rows = markEntries(paper(20), [
    ...[5, 4, 3, 2].map((right, i) => entry(String(i), right)),
    entry("opened it only", 0),
  ]);
  expect(rows.every(({ place }) => place === null)).toBe(true);
});

it("gives no place and no prize for a paper without a right answer", () => {
  const rows = markEntries(paper(20), [
    entry("0", 1),
    ...["1", "2", "3", "4"].map((roll) => entry(roll, 0, 20)),
  ]);
  expect(rows.map(({ place }) => place)).toEqual([1, null, null, null, null]);
  expect(rows[1].xp).toBe(200);
});

it("gives everyone the mark of a question that was wrong", () => {
  const questions = paper(10, true);
  const [some, none] = markEntries(questions, [
    entry("1", 2),
    entry("2", 0, 10),
  ]);
  expect([some.marks, none.marks]).toEqual([3, 1]);
  expect(hasMark(questions[9], {})).toBe(true);
  expect(hasMark(questions[8], {})).toBe(false);
  // Who only opened the paper did not play, so there is nothing to give.
  const [empty] = markEntries(questions, [entry("3", 0)]);
  expect(empty).toMatchObject({ marks: 0, xp: 0, place: null });
});
