// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { lessonsOf, type Step } from "@/lib/lessons/lessons";
import { LessonRows } from "./lesson-list";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/lessons/data", () => ({ loadSteps: vi.fn() }));
afterEach(cleanup);

const show = (course: string, steps: [string, Step[]][] = []) =>
  render(
    <LessonRows
      lessons={lessonsOf(course)}
      steps={new Map(steps)}
      href="/course?a=1"
    />,
  );
const openChapters = () =>
  [...document.querySelectorAll("details[open] summary")].map(
    (one) => one.textContent,
  );

it("opens the chapter with the next lesson", () => {
  const all: Step[] = ["watch", "build", "write"];
  show("MTE 2205", [
    ["measurement-system", all],
    ["measurement-errors", all],
    ["displacement-lvdt", ["watch"]],
  ]);
  expect(openChapters()).toEqual([expect.stringMatching(/^Sensors/)]);
  expect(screen.getByText("2 of 2 done")).toBeTruthy();
  expect(screen.getByText("1 of 3 steps")).toBeTruthy();
  const link = screen.getByRole("link", { name: /LVDT/ });
  expect(link.getAttribute("href")).toBe(
    "/course?a=1&lesson=displacement-lvdt",
  );
});

it("says which lessons can wait until the final", () => {
  show("MTE 2205");
  const row = screen.getByRole("link", { name: /The 555 timer/, hidden: true });
  expect(within(row).getByText(/only finals ask it/)).toBeTruthy();
});

it("shows a short course as one list", () => {
  show("EEE 2288");
  expect(document.querySelector("details")).toBeNull();
  expect(screen.getAllByRole("link")).toHaveLength(8);
});
