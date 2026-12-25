// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import AdminPanel from "@/components/admin/admin-panel";
import { assignRoleAction, removeRoleAction } from "@/lib/schedule/actions";
import type { RoleAssignment } from "@/lib/schedule/types";
import type { RegisteredUser } from "@/lib/student-directory";
import Users from "./users";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/roll-actions", () => ({
  resetRollPassword: vi.fn(),
  reviewRoll: vi.fn(),
}));
vi.mock("@/lib/schedule/actions", () => ({
  assignRoleAction: vi.fn().mockResolvedValue({ ok: true }),
  removeRoleAction: vi.fn().mockResolvedValue({ ok: true }),
  createSeriesAction: vi.fn(),
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const base = { image: null, google: false, account: null };
const users: RegisteredUser[] = [
  { ...base, roll: "2308002", name: "Rafi Ahmed", google: true },
  {
    ...base,
    roll: "2408001",
    name: "Anika Rahman",
    account: { id: "a", approved: true },
  },
  {
    ...base,
    roll: "2408003",
    name: "Nabil Khan",
    account: { id: "n", approved: false },
  },
  { ...base, roll: "2408020", name: "Site Admin", google: true },
];
const roles: RoleAssignment[] = [
  { roll: "2408001", seriesCode: "24", role: "cr" },
];
const list = {
  users,
  roles,
  series: ["23", "24"],
  administrator: "2408020",
  incomplete: false,
};
const row = (name: string) =>
  within(screen.getByText(name).closest("li") as HTMLElement);

it("lists Google and roll users together with the actions that apply", async () => {
  render(<Users {...list} admin />);
  expect(screen.getAllByRole("listitem")).toHaveLength(4);

  const google = row("Rafi Ahmed");
  expect(google.getByText("2308002")).toBeTruthy();
  const user = userEvent.setup();
  await user.click(google.getByRole("button", { name: /Rafi Ahmed/ }));
  const panel = within(screen.getByRole("dialog", { name: "Rafi Ahmed" }));
  expect(panel.getByText("Google")).toBeTruthy();
  expect(panel.getByText("Student")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Reset|Revoke/ })).toBeNull();
  expect(screen.getByRole("button", { name: "Assign role" })).toBeTruthy();
  await user.keyboard("{Escape}");

  const representative = row("Anika Rahman");
  expect(representative.getByText("Class representative")).toBeTruthy();
  await user.click(
    representative.getByRole("button", { name: /Anika Rahman/ }),
  );
  for (const name of ["Assign role", "Reset password", "Revoke login"])
    expect(screen.getByRole("button", { name })).toBeTruthy();
  await user.keyboard("{Escape}");

  const pending = row("Nabil Khan");
  expect(pending.getByRole("button", { name: "Approve" })).toBeTruthy();
  expect(pending.queryByRole("button", { name: /Assign role/ })).toBeNull();

  expect(row("Site Admin").getByText("Admin")).toBeTruthy();
  await user.click(row("Site Admin").getByRole("button"));
  expect(
    screen.queryByRole("button", { name: /Assign|Reset|Revoke/ }),
  ).toBeNull();
});

it("hides role and password controls from representatives", async () => {
  render(<Users {...list} admin={false} incomplete />);
  await userEvent.setup().click(row("Anika Rahman").getByRole("button"));
  expect(
    screen.queryByRole("button", { name: /Assign role|Reset password/ }),
  ).toBeNull();
  expect(screen.getByRole("button", { name: "Revoke login" })).toBeTruthy();
  await userEvent.setup().keyboard("{Escape}");
  expect(screen.getByText(/could not be loaded/)).toBeTruthy();
});

it("assigns a content manager by typing a roll number", async () => {
  const user = userEvent.setup();
  render(<AdminPanel series={["23", "24"]} roles={[]} users={users} />);
  expect(screen.queryByText("24 Series")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Assign role" }));
  const roll = screen.getByLabelText("Roll number");
  await user.type(roll, "2408003");
  expect(screen.getByText("Nabil Khan is waiting for approval.")).toBeTruthy();
  await user.clear(roll);
  await user.type(roll, "2408099");
  expect(screen.getByText(/No registered student/)).toBeTruthy();
  await user.clear(roll);
  await user.type(roll, "2408001");
  expect(screen.getByText("Anika Rahman")).toBeTruthy();
  expect(
    screen.getByRole("combobox", { name: "Series" }).textContent,
  ).toContain("24");
  await user.click(screen.getByRole("radio", { name: /Content manager/ }));
  const dialog = within(screen.getByRole("dialog"));
  await user.click(dialog.getByRole("button", { name: "Assign role" }));
  expect(assignRoleAction).toHaveBeenCalledWith({
    roll: "2408001",
    seriesCode: "24",
    role: "cm",
  });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(
    screen.getByText("2408001 is now a content manager for 24 Series."),
  ).toBeTruthy();
});

it("fills in the roll from a user's row", async () => {
  const user = userEvent.setup();
  render(<Users {...list} admin />);
  await user.click(row("Rafi Ahmed").getByRole("button"));
  await user.click(screen.getByRole("button", { name: "Assign role" }));
  const dialog = within(screen.getByRole("dialog", { name: "Assign a role" }));
  const field = dialog.getByLabelText("Roll number") as HTMLInputElement;
  expect(field.value).toBe("2308002");
  expect(
    dialog.getByRole("combobox", { name: "Series" }).textContent,
  ).toContain("23");
});

it("removes a role after confirmation, even without a matching user", async () => {
  const user = userEvent.setup();
  render(<AdminPanel series={["24"]} roles={roles} users={[]} />);
  await user.click(
    screen.getByRole("button", {
      name: "Remove 2408001 as class representative",
    }),
  );
  expect(removeRoleAction).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Remove" }));
  expect(removeRoleAction).toHaveBeenCalledWith(roles[0]);
});
