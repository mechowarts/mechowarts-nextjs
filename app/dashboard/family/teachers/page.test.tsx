// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import directory from "@/data/ruet-teacher-contacts.json";
import faculty from "@/data/ruet-faculty.json";
import Teachers from "./page";

vi.mock("@/lib/student-session", () => ({
  requireStudent: vi.fn(),
  getStudentSession: async () => ({ pendingApproval: false }),
}));
afterEach(cleanup);
it("groups MTE teachers by rank with contacts matched by RUET profile", async () => {
  render(await Teachers());
  expect(
    screen.getAllByRole("region").map((s) => s.getAttribute("aria-label")),
  ).toEqual(["Associate Professor", "Assistant Professor", "Lecturer"]);
  const roster = faculty.filter((t) => t.department === "MTE");
  expect(directory.members).toHaveLength(roster.length);
  for (const teacher of roster) {
    const contact = directory.members.find(
      (c) => c.profile === teacher.profile,
    )!;
    const section = within(
      screen.getByRole("region", { name: contact.designation }),
    );
    fireEvent.click(section.getByText(teacher.fullName).closest("button")!);
    const card = within(screen.getByRole("dialog", { name: teacher.fullName }));
    expect(card.getByText(contact.phone).getAttribute("href")).toBe(
      "tel:+" + contact.phone.replace(/\D/g, ""),
    );
    expect(card.getByText(contact.email).getAttribute("href")).toBe(
      "mailto:" + contact.email,
    );
    expect(card.getByText(contact.office || "Office not listed")).toBeTruthy();
    fireEvent.click(card.getByRole("button", { name: "Close" }));
  }
});
