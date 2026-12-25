// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import directory from "@/data/ruet-staff.json";
import StaffPage from "./page";

vi.mock("@/lib/student-session", () => ({ requireStudent: vi.fn() }));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => ({}),
}));
vi.mock("@/lib/student-profile-data", () => ({
  getStaffRows: async () => [
    { id: "one", name: directory.members[0].name, role: null, contact: null },
    { id: "two", name: "Local staff member", role: "Assistant", contact: null },
  ],
}));
afterEach(cleanup);
it("shows the RUET contacts and additional staff without duplicating matching entries", async () => {
  render(await StaffPage());
  for (const member of directory.members) {
    expect(screen.getAllByText(member.name)).toHaveLength(1);
    // The card itself stays short. Contacts are in the panel it opens.
    expect(screen.queryByText(member.email)).toBeNull();
    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(member.name) }),
    );
    const panel = within(screen.getByRole("dialog", { name: member.name }));
    if (member.email)
      expect(panel.getByText(member.email).getAttribute("href")).toBe(
        "mailto:" + member.email,
      );
    if (member.phone)
      expect(panel.getByText(member.phone).getAttribute("href")).toMatch(
        /^tel:\+?\d+$/,
      );
    fireEvent.click(panel.getByRole("button", { name: "Close" }));
  }
  expect(screen.getByText("Local staff member")).toBeTruthy();
});
