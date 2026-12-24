// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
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
};
const machine = { level: "2-2", rows: [row], done: 3, total: 6 };

it("shows the drawing with a balloon for each part in the list", () => {
  const { container } = render(<MachineSheet machine={machine} />);
  expect(container.querySelector("svg")).toBeTruthy();
  expect(screen.getAllByText("3")).toHaveLength(2);
  const link = screen.getByRole("link");
  expect(link.getAttribute("href")).toBe(row.href);
  expect(link.textContent).toContain("3 of 6");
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
