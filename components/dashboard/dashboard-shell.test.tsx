// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import DashboardShell from "./dashboard-shell";
import HeaderActions from "./header-actions";

vi.mock("@/lib/roll-actions", () => ({ rollLogout: vi.fn() }));
vi.mock("@clerk/nextjs", () => ({ UserButton: () => null }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/schedule/class-routine",
}));
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
function shell(actions: boolean) {
  return (
    <DashboardShell profile={null} isAdmin={false} canManage={false}>
      {actions && (
        <HeaderActions>
          <button>Edit routine</button>
        </HeaderActions>
      )}
      <p>Schedule content</p>
    </DashboardShell>
  );
}
it("renders page actions once in the header and removes them on navigation", () => {
  const view = render(shell(true));
  const header = screen.getByRole("banner");
  expect(within(header).getByRole("heading").textContent).toBe("Class Routine");
  expect(within(header).getByText("Edit routine")).toBeTruthy();
  expect(
    within(screen.getByRole("main")).queryByText("Edit routine"),
  ).toBeNull();
  view.rerender(shell(false));
  expect(screen.queryByText("Edit routine")).toBeNull();
});
it("opens mobile navigation and dismisses it with Escape or a navigation link", async () => {
  const user = userEvent.setup();
  render(shell(false));
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  const menu = await screen.findByRole("dialog", { name: "Dashboard menu" });
  expect(
    within(menu).getByRole("link", { name: "Class Routine" }),
  ).toBeTruthy();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  const link = within(screen.getByRole("dialog")).getByRole("link", {
    name: "Exam Schedule",
  });
  link.addEventListener("click", (e) => e.preventDefault());
  await user.click(link);
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("keeps the calendar flush and places actions next to notifications without an Actions toggle", () => {
  render(shell(true));
  const banner = screen.getByRole("banner");
  const toolbar = within(banner).getByText("Edit routine").parentElement!;
  expect(toolbar.parentElement).toBe(banner);
  expect(within(banner).getByLabelText("Notifications").parentElement).toBe(
    banner,
  );
  expect(within(banner).queryByText("Actions")).toBeNull();
  expect(banner.classList.contains("flex-wrap")).toBe(false);
  expect(screen.getByRole("main").classList.contains("p-0")).toBe(true);
});
