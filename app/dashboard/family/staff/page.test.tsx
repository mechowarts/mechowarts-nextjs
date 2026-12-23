// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import directory from "@/data/ruet-staff.json";
import StaffPage from "./page";

const access = vi.hoisted(() => ({
  isAdmin: false,
  repSeries: [] as string[],
}));
vi.mock("@/lib/student-session", () => ({ requireStudent: vi.fn() }));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => access,
}));
vi.mock("@/lib/student-profile-data", () => ({
  getStaffRows: async () => [
    { id: "one", name: directory.members[0].name, role: null, contact: null },
    { id: "two", name: "Local staff member", role: "Assistant", contact: null },
  ],
}));
vi.mock("@/lib/staff-actions", () => ({ addStaff: vi.fn() }));
afterEach(cleanup);
it("shows the RUET contacts and additional staff without duplicating matching entries", async () => {
  render(await StaffPage());
  for (const member of directory.members) {
    expect(screen.getAllByText(member.name)).toHaveLength(1);
    if (member.email)
      expect(screen.getByText(member.email).getAttribute("href")).toBe(
        "mailto:" + member.email,
      );
    if (member.phone)
      expect(screen.getByText(member.phone).getAttribute("href")).toMatch(
        /^tel:\+?\d+$/,
      );
  }
  expect(screen.getByText("Local staff member")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Add staff" })).toBeNull();
});
it("keeps the staff form available to representatives", async () => {
  access.repSeries = ["23"];
  render(await StaffPage());
  expect(screen.getByRole("button", { name: "Add staff" })).toBeTruthy();
});
