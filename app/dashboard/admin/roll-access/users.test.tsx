// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import AdminPanel from "@/components/admin/admin-panel";
import {
  assignRoleAction,
  createSeriesAction,
  deleteSeriesAction,
  removeRoleAction,
} from "@/lib/schedule/actions";
import { reviewRoll } from "@/lib/roll-actions";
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
  deleteSeriesAction: vi.fn().mockResolvedValue({ ok: true }),
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const base = { image: null, google: false, account: null };
const used = { approved: true, used: true, shared: false };
const users: RegisteredUser[] = [
  { ...base, roll: "2308002", name: "Rafi Ahmed", google: true },
  {
    ...base,
    roll: "2408001",
    name: "Anika Rahman",
    account: { id: "a", ...used },
  },
  {
    ...base,
    roll: "2408003",
    name: "Nabil Khan",
    account: { id: "n", approved: false, used: false, shared: false },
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
  me: "2408020",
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
  expect(screen.queryByRole("button", { name: /Reset|Take away/ })).toBeNull();
  expect(screen.getByRole("button", { name: "Assign role" })).toBeTruthy();
  await user.keyboard("{Escape}");

  const representative = row("Anika Rahman");
  expect(representative.getByText("Class representative")).toBeTruthy();
  await user.click(
    representative.getByRole("button", { name: /Anika Rahman/ }),
  );
  for (const name of ["Assign role", "Reset password", "Take away approval"])
    expect(screen.getByRole("button", { name })).toBeTruthy();
  await user.keyboard("{Escape}");

  const pending = row("Nabil Khan");
  expect(pending.getByRole("button", { name: "Approve" })).toBeTruthy();
  expect(pending.queryByRole("button", { name: /Assign role/ })).toBeNull();

  expect(row("Site Admin").getByText("Admin")).toBeTruthy();
  await user.click(row("Site Admin").getByRole("button"));
  expect(
    screen.queryByRole("button", { name: /Assign|Reset|Take away/ }),
  ).toBeNull();
});

it("hides role and password controls from representatives", async () => {
  render(<Users {...list} admin={false} incomplete />);
  await userEvent.setup().click(row("Anika Rahman").getByRole("button"));
  expect(
    screen.queryByRole("button", { name: /Assign role|Reset password/ }),
  ).toBeNull();
  expect(
    screen.getByRole("button", { name: "Take away approval" }),
  ).toBeTruthy();
  await userEvent.setup().keyboard("{Escape}");
  expect(screen.getByText(/could not be loaded/)).toBeTruthy();
});

it("never offers to take away your own login", async () => {
  render(<Users {...list} admin={false} me="2408001" />);
  await userEvent.setup().click(row("Anika Rahman").getByRole("button"));
  expect(
    screen.queryByRole("button", { name: "Take away approval" }),
  ).toBeNull();
});

it("names the student, and leaves deleting a used account to the administrator", async () => {
  const user = userEvent.setup();
  const revoked = {
    ...base,
    roll: "2408004",
    name: "Oishi Roy",
    account: { id: "o", approved: false, used: true, shared: false },
  };
  const { rerender } = render(<Users {...list} admin users={[revoked]} />);
  // It is not a new request.
  expect(screen.queryByText("Waiting for approval")).toBeNull();
  await user.click(screen.getByRole("button", { name: /Oishi Roy/ }));
  expect(screen.getByRole("button", { name: "Approve again" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Delete account" }));
  const sure = screen.getByRole("alertdialog", {
    name: "Delete the account of Oishi Roy?",
  });
  expect(sure.textContent).toContain("registers this roll next gets them");
  await user.keyboard("{Escape}");

  rerender(<Users {...list} admin={false} users={[revoked]} />);
  expect(screen.getByRole("button", { name: "Approve again" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Delete|Reject/ })).toBeNull();
});

it("says that the account and its role are gone", async () => {
  const user = userEvent.setup();
  const gone = {
    ...users[1],
    account: { ...users[1].account!, approved: false },
  };
  vi.mocked(reviewRoll).mockResolvedValue({ ok: true });
  const { rerender } = render(<Users {...list} admin users={[gone]} />);
  await user.click(row("Anika Rahman").getByRole("button"));
  await user.click(screen.getByRole("button", { name: "Delete account" }));
  const sure = within(screen.getByRole("alertdialog"));
  expect(
    sure.getByText(/role as class representative is taken away too/),
  ).toBeTruthy();
  await user.click(sure.getByRole("button", { name: "Delete account" }));
  expect(
    await screen.findByText(
      "The account of Anika Rahman (2408001) was deleted.",
    ),
  ).toBeTruthy();

  rerender(<Users {...list} admin users={[{ ...gone, google: true }]} />);
  await user.click(row("Anika Rahman").getByRole("button"));
  await user.click(screen.getByRole("button", { name: "Delete account" }));
  expect(
    screen.getByText(/sign in with Google and stay class representative/),
  ).toBeTruthy();
});

it("names the notes on sale before nobody can answer their buyers", async () => {
  const user = userEvent.setup();
  const sale = { roll: "2408001", title: "Signals solved", onSale: true };
  const sales = [
    { ...sale, waiting: 2 },
    { ...sale, title: "Old notes", onSale: false, waiting: 1 },
    { ...sale, roll: "2408003", title: "Of someone else", waiting: 1 },
  ];
  const { rerender } = render(<Users {...list} admin sales={sales} />);
  await user.click(row("Anika Rahman").getByRole("button"));
  await user.click(screen.getByRole("button", { name: "Take away approval" }));
  const question = () => screen.getByRole("alertdialog").textContent;
  expect(question()).toMatch(
    /“Signals solved” is on sale\. Nobody can buy it until .* can still read it\. 3 students paid and still wait for an answer\./,
  );
  await user.keyboard("{Escape}");
  const gone = {
    ...users[1],
    account: { ...users[1].account!, approved: false },
  };
  rerender(<Users {...list} admin users={[gone]} sales={sales} />);
  await user.click(screen.getByRole("button", { name: "Delete account" }));
  expect(question()).toContain("is on sale again once somebody with this roll");
});

it("takes the buttons away when somebody else has decided already", async () => {
  const user = userEvent.setup();
  vi.mocked(reviewRoll).mockResolvedValueOnce({
    ok: false,
    error: "Could not check. Please try again.",
  });
  render(<Users {...list} admin={false} />);
  const pending = row("Nabil Khan");
  await user.click(pending.getByRole("button", { name: "Approve" }));
  expect(reviewRoll).toHaveBeenCalledWith({ id: "n", decision: "approve" });
  expect(await pending.findByText(/try again/)).toBeTruthy();
  expect(pending.getByRole("button", { name: "Reject" })).toBeTruthy();

  vi.mocked(reviewRoll).mockResolvedValueOnce({
    ok: false,
    error: "This account is not here any more.",
    stale: true,
  });
  await user.click(pending.getByRole("button", { name: "Approve" }));
  expect(await pending.findByText(/not here any more/)).toBeTruthy();
  expect(pending.queryByRole("button", { name: /Approve|Reject/ })).toBeNull();
  expect(pending.getByRole("button", { name: "Load the latest" })).toBeTruthy();
});

it("forgets what was wrong with a series once the number is corrected", async () => {
  const user = userEvent.setup();
  vi.mocked(createSeriesAction).mockResolvedValue({
    ok: false,
    error: "Use the first two digits of the roll numbers, from 10 to 27.",
  });
  render(<AdminPanel series={["24"]} roles={[]} users={[]} />);
  await user.click(screen.getByRole("button", { name: "Add series" }));
  const code = screen.getByLabelText("Series code");
  await user.type(code, "99{Enter}");
  expect(createSeriesAction).toHaveBeenCalledWith({ code: "99" });
  expect(await screen.findByRole("alert")).toBeTruthy();
  await user.clear(code);
  expect(screen.queryByRole("alert")).toBeNull();
});

it("warns when a new request would get the role of an old account", () => {
  const { rerender } = render(<Users {...list} admin />);
  expect(screen.queryByText(/This roll is still/)).toBeNull();
  rerender(
    <Users {...list} admin roles={[{ ...roles[0], roll: "2408003" }]} />,
  );
  expect(
    screen.getByText(/still class representative\. Approving gives/),
  ).toBeTruthy();
});

it("warns when a new request would open somebody else's marks", () => {
  const shared = {
    ...users[2],
    account: { ...users[2].account!, shared: true },
  };
  render(<Users {...list} admin={false} users={[shared]} />);
  expect(screen.getByText(/make sure it is the same student/)).toBeTruthy();
});

it("assigns a content manager by typing a roll number", async () => {
  const user = userEvent.setup();
  render(<AdminPanel series={["23", "24"]} roles={[]} users={users} />);
  expect(screen.getAllByText("Nobody has a role yet.")).toHaveLength(2);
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

it("deletes a series only while nothing is in it", async () => {
  const user = userEvent.setup();
  render(
    <AdminPanel
      series={["24", "99"]}
      empty={["99"]}
      roles={roles}
      users={[]}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Delete series" }));
  const question = within(screen.getByRole("alertdialog"));
  expect(question.getByText("Delete 99 Series?")).toBeTruthy();
  await user.click(question.getByRole("button", { name: "Delete" }));
  expect(deleteSeriesAction).toHaveBeenCalledWith({ code: "99" });
});
