// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import CoverForm from "./cover-form";

vi.mock("@/lib/cover-pdf", () => ({
  loadCoverTools: () => new Promise(() => {}),
}));

const teacher = {
  name: "Dr. Example Teacher",
  designation: "Professor",
  department: "Dept. of Mathematics",
};
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(cleanup);
const value = (label: string) =>
  screen.getByLabelText<HTMLInputElement>(label).value;

it("fills in a signed in student and never asks for their roll", () => {
  render(
    <CoverForm
      today="2026-12-25"
      people={[teacher]}
      student={{
        name: "Arif Hasan",
        roll: "2408901",
        department: "Mechatronics Engineering",
        session: "2024-2025",
        courses: [
          {
            code: "MTE 2206",
            title: "Sensors Sessional",
            lab: true,
            teachers: [teacher],
            dates: ["2026-12-20", "2027-01-03"],
          },
        ],
      }}
    />,
  );
  expect(value("Your name")).toBe("Arif Hasan");
  expect(value("Date of experiment")).toBe("2026-12-20");
  expect(value("Date of submission")).toBe("2027-01-03");
  expect(screen.getByRole("checkbox", { name: teacher.name })).toBeTruthy();
  expect(screen.queryByLabelText("Roll number")).toBeNull();
  expect(screen.queryByText("Clear them")).toBeNull();
});

it("lets anyone else type, and reads the session from their roll", () => {
  render(<CoverForm today="2026-12-25" people={[teacher]} />);
  expect(screen.queryByLabelText("Course")).toBeNull();
  fireEvent.change(screen.getByLabelText("Teacher"), {
    target: { value: teacher.name },
  });
  expect(value("Position")).toBe("Professor");
  fireEvent.change(screen.getByLabelText("Roll number"), {
    target: { value: "2303001" },
  });
  expect(value("Session")).toBe("2023-2024");
  expect(
    screen.getByLabelText("Department", { selector: "button" }).textContent,
  ).toBe("Computer Science & Engineering");
});
