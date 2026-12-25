// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import type { Machine } from "@/lib/schedule/machines";
import MachineSheet from "./machine-sheet";

afterEach(cleanup);
const row: Machine["rows"][number] = {
  id: "signals",
  href: "/dashboard/theories?course=EEE%202297",
  number: 3,
  name: "Controller",
  code: "EEE 2297",
  done: 3,
  total: 6,
  unit: "topics",
};
const machine: Machine = {
  level: "2-2",
  rows: [row],
  topics: { done: 3, total: 6 },
  labs: { done: 0, total: 0 },
};

it("shows the drawing with a balloon for each part in the list", () => {
  const { container } = render(<MachineSheet machine={machine} />);
  expect(container.querySelector("svg")).toBeTruthy();
  expect(screen.getAllByText("3")).toHaveLength(2);
  const link = screen.getByRole("link");
  expect(link.getAttribute("href")).toBe(row.href);
  expect(link.textContent).toContain("3 of 6 topics");
  expect(screen.queryByText(/labs/)).toBeNull();
});

it("counts labs for a sessional", () => {
  const lab = {
    ...row,
    id: "lab",
    number: 8,
    name: "Motor drive",
    done: 2,
    total: 7,
    unit: "labs" as const,
  };
  render(
    <MachineSheet
      machine={{ ...machine, rows: [row, lab], labs: { done: 2, total: 7 } }}
    />,
  );
  expect(screen.getByText("3 of 6 topics · 2 of 7 labs")).toBeTruthy();
  expect(screen.getAllByRole("link")[1].textContent).toContain("2 of 7 labs");
});

it("picks out a part in the drawing and the list together", () => {
  const { container } = render(<MachineSheet machine={machine} />);
  const faded = () => container.querySelectorAll("svg .opacity-25").length;
  const link = screen.getByRole("link");
  expect(faded()).toBe(0);
  fireEvent.focus(link);
  // The other eight parts fade back.
  expect(faded()).toBe(8);
  fireEvent.blur(link);
  expect(faded()).toBe(0);
  fireEvent.pointerOver(container.querySelector('svg [data-part="3"] rect')!);
  expect(link.className).toContain("bg-steel");
});

it("shows the list alone for a semester without a drawing", () => {
  const { container } = render(
    <MachineSheet
      machine={{ ...machine, level: "3-1", rows: [{ ...row, number: null }] }}
    />,
  );
  expect(container.querySelector("svg")).toBeNull();
  expect(screen.getByRole("heading").textContent).toBe("Your 3-1 courses");
  expect(screen.getAllByRole("link")).toHaveLength(1);
});
