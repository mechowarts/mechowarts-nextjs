import { expect, it } from "vitest";
import { focusXp, levelOf, levelProgress } from "./levels";

it("makes every level 100 XP harder than the last", () => {
  expect([0, 99, 100, 299, 300, 1000, 4500, 112_800].map(levelOf)).toEqual([
    1, 1, 2, 2, 3, 5, 10, 48,
  ]);
  for (let level = 2; level < 500; level++) {
    const start = 50 * level * (level - 1);
    expect([levelOf(start - 1), levelOf(start)]).toEqual([level - 1, level]);
  }
});

it("says what is done and what is left of the level", () => {
  expect(levelProgress(0)).toEqual({ level: 1, done: 0, size: 100, left: 100 });
  expect(levelProgress(340)).toEqual({
    level: 3,
    done: 40,
    size: 300,
    left: 260,
  });
});

it("stops counting focus at two hours a day", () => {
  expect([0, 25, 120, 150].map(focusXp)).toEqual([0, 25, 120, 120]);
});
