// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { lessonsOf, type Step } from "@/lib/lessons/lessons";
import { AgainRows, LessonRows } from "./lesson-list";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/lessons/data", () => ({ loadSteps: vi.fn(), rollOf: vi.fn() }));
vi.mock("@/lib/lessons/reviews", () => ({ dueLessons: vi.fn() }));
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
  expect(within(row).getByText(/^Only finals ask it · /)).toBeTruthy();
});

it("shows a short course as one list", () => {
  show("EEE 2288");
  expect(document.querySelector("details")).toBeNull();
  expect(screen.getAllByRole("link")).toHaveLength(8);
});

it("shows at most three lessons that came back", () => {
  const some = (count: number) => lessonsOf("MTE 2205").slice(0, count);
  const { rerender, container } = render(
    <AgainRows lessons={[]} href="/course?a=1" />,
  );
  expect(container.childNodes).toHaveLength(0);
  rerender(<AgainRows lessons={some(3)} href="/course?a=1" />);
  const links = screen.getAllByRole("link");
  expect(links).toHaveLength(3);
  expect(links[0].getAttribute("href")).toBe(
    "/course?a=1&lesson=measurement-system&again=1",
  );
  expect(within(links[0]).getByText("1 min")).toBeTruthy();
  expect(screen.queryByText(/more after these/)).toBeNull();
  rerender(<AgainRows lessons={some(5)} href="/course?a=1" />);
  expect(screen.getAllByRole("link")).toHaveLength(3);
  expect(screen.getByText("2 more after these")).toBeTruthy();
});
