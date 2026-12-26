// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { readCoverLink } from "@/lib/cover-handoff";
import { readCoverMemory } from "@/lib/cover-memory";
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

it("mentions an experiment without a name, but lets it pass", () => {
  render(<CoverForm today="2026-12-25" people={[]} />);
  expect(screen.getByText(/no name of the experiment yet/)).toBeTruthy();
  fireEvent.click(
    screen.getByRole("button", { name: "Add another experiment" }),
  );
  expect(screen.getByText(/2 of 2 covers have no name/)).toBeTruthy();
  for (const field of screen.getAllByLabelText("Name of the experiment"))
    fireEvent.change(field, { target: { value: "Ohm's law" } });
  expect(screen.queryByText(/no name of the experiment/)).toBeNull();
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

it("sends what they typed to Itqan, and only when it has an address", async () => {
  render(<CoverForm today="2026-12-25" people={[]} />);
  expect(screen.queryByRole("link", { name: "Print at Itqan" })).toBeNull();
  cleanup();

  vi.stubEnv("NEXT_PUBLIC_ITQAN_URL", "https://itqan.example");
  vi.resetModules();
  const { default: Form } = await import("./cover-form");
  render(<Form today="2026-12-25" people={[]} />);
  fireEvent.change(screen.getByLabelText("Your name"), {
    target: { value: "Arif Hasan" },
  });
  const link = screen.getByRole<HTMLAnchorElement>("link", {
    name: "Print at Itqan",
  });
  expect(readCoverLink(new URL(link.href).hash)).toMatchObject([
    { name: "Arif Hasan", number: "01", submitted: "2026-12-25" },
  ]);
  fireEvent.click(link);
  expect(readCoverMemory("open").name).toBe("Arif Hasan");
  vi.unstubAllEnvs();
});
