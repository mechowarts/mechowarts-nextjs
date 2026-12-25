import { expect, it } from "vitest";
import { bidInput, dateIssue, requestInput } from "./rules";
import { lengthText, mayTeach, taka } from "./words";

const request = {
  course: "EEE 2297",
  topics: [],
  body: "I can’t solve convolution problems.",
  requirements: " ",
  budget: null,
  place: "either" as const,
  until: "2026-12-30",
};
const bid = { price: 400, minutes: 60, message: "We solve past papers." };
const issue = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0].message;

it("lets a student teach their own series and younger ones", () => {
  expect(mayTeach("24", "2408010")).toBe(true);
  expect(mayTeach("23", "2408010")).toBe(true);
  expect(mayTeach("25", "2408010")).toBe(false);
});

it("reads a request and says what is wrong with a bad one", () => {
  expect(requestInput.parse(request).requirements).toBeNull();
  expect(issue(requestInput.safeParse({ ...request, course: "" }))).toBe(
    "Choose a course.",
  );
  expect(issue(requestInput.safeParse({ ...request, body: "help" }))).toMatch(
    /a little more/,
  );
  expect(issue(requestInput.safeParse({ ...request, budget: 49 }))).toMatch(
    /lowest price is 50/,
  );
  expect(issue(requestInput.safeParse({ ...request, until: "soon" }))).toMatch(
    /last day/,
  );
});

it("takes bids until a day within a month", () => {
  const today = "2026-12-25";
  expect(dateIssue("2026-12-24", today)).toMatch(/passed/);
  expect(dateIssue("2026-12-25", today)).toBeUndefined();
  expect(dateIssue("2027-01-24", today)).toBeUndefined();
  expect(dateIssue("2027-01-25", today)).toMatch(/30 days/);
});

it("takes whole prices and the lengths on offer", () => {
  expect(bidInput.parse(bid)).toEqual(bid);
  for (const price of [49, 5001, 99.5, Number.NaN])
    expect(bidInput.safeParse({ ...bid, price }).success).toBe(false);
  expect(bidInput.safeParse({ ...bid, minutes: 61 }).success).toBe(false);
});

it("writes prices and lengths in words", () => {
  expect(taka(1500)).toBe("1,500 taka");
  expect([30, 60, 90, 120].map(lengthText)).toEqual([
    "30 minutes",
    "1 hour",
    "1 hour 30 minutes",
    "2 hours",
  ]);
});
