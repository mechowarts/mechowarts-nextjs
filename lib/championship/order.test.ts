import { expect, it } from "vitest";
import { optionOrder, questionOrder } from "./order";

const ids = Array.from({ length: 20 }, (_, i) => "q" + i);
const choices = ["Red", "Green", "Blue", "White"];

it("keeps the order of one student, and gives others another", () => {
  const mine = questionOrder("c1", "2408901", ids);
  expect(questionOrder("c1", "2408901", [...ids].reverse())).toEqual(mine);
  expect([...mine].sort()).toEqual([...ids].sort());
  expect(questionOrder("c1", "2408902", ids)).not.toEqual(mine);
  expect(questionOrder("c2", "2408901", ids)).not.toEqual(mine);
});

it("mixes the options of each question by itself", () => {
  const orders = ids.map((id) => optionOrder("c1", "2408901", id, choices));
  for (const order of orders) expect([...order].sort()).toEqual([0, 1, 2, 3]);
  expect(new Set(orders.map(String)).size).toBeGreaterThan(5);
  // The right one can't be guessed from where it stands.
  const places = Array.from({ length: 400 }, (_, i) =>
    optionOrder("c1", String(i), "q1", choices).indexOf(2),
  );
  for (const place of [0, 1, 2, 3])
    expect(places.filter((one) => one === place).length).toBeGreaterThan(60);
});

it("leaves options alone that speak about each other", () => {
  for (const last of ["All of the above", "None of these", "Both A and B"])
    expect(
      optionOrder("c1", "2408901", "q1", [...choices.slice(0, 3), last]),
    ).toEqual([0, 1, 2, 3]);
});
