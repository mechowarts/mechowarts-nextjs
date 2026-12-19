// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { startTransition, type ComponentProps } from "react";
import { userEvent } from "@testing-library/user-event";
import DashboardShell from "./dashboard-shell";
import HeaderActions from "./header-actions";

vi.mock("@/lib/roll-actions", () => ({ rollLogout: vi.fn() }));
vi.mock("@clerk/nextjs", () => ({ UserButton: () => null }));
const navigate = vi.fn<() => Promise<void>>();
vi.mock("next/link", () => ({
  default: ({
    onNavigate,
    ...props
  }: ComponentProps<"a"> & { onNavigate?: () => void }) => (
    <a
      {...props}
      onClick={(event) => {
        event.preventDefault();
        onNavigate?.();
        startTransition(() => navigate());
      }}
    />
  ),
}));
const route = vi.hoisted(() => ({
  path: "/dashboard/schedule/class-routine",
  query: "",
}));
vi.mock("next/navigation", () => ({
  usePathname: () => route.path,
  useSearchParams: () => new URLSearchParams(route.query),
}));
beforeEach(() => {
  route.path = "/dashboard/schedule/class-routine";
  route.query = "";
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
it.each([
  ["theories", "Theories"],
  ["sessionals", "Sessionals"],
])("links back to the same semester from %s course details", (path, label) => {
  route.path = "/dashboard/" + path;
  route.query = "series=24&level=2-2&course=MTE+2205";
  render(shell(false));
  const trail = within(screen.getByRole("navigation", { name: "Breadcrumb" }));
  expect(trail.getByRole("link", { name: label }).getAttribute("href")).toBe(
    route.path + "?series=24&level=2-2",
  );
  expect(trail.getByText("MTE 2205").getAttribute("aria-current")).toBe("page");
  expect(screen.getByRole("main").className).toContain(
    "px-4 py-5 md:px-6 lg:px-8",
  );
});

it("renders page actions once in the header and removes them on navigation", () => {
  const view = render(shell(true));
  const header = screen.getByRole("banner");
  expect(within(header).getByRole("heading").textContent).toBe("Calendar");
  expect(within(header).getByText("Edit routine")).toBeTruthy();
  expect(
    within(screen.getByRole("main")).queryByText("Edit routine"),
  ).toBeNull();
  view.rerender(shell(false));
  expect(screen.queryByText("Edit routine")).toBeNull();
});
it("opens the mobile sheet before rendering its links", async () => {
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn(() => 1),
  );
  render(shell(false));
  await userEvent
    .setup()
    .click(screen.getByRole("button", { name: "Open menu" }));
  const menu = within(screen.getByRole("dialog"));
  expect(menu.getByRole("status", { name: "Loading menu" })).toBeTruthy();
  expect(menu.queryByRole("link")).toBeNull();
  expect(menu.getByRole("button", { name: "Close menu" })).toBeTruthy();
});
it("opens mobile navigation and dismisses it with Escape or a navigation link", async () => {
  const user = userEvent.setup();
  render(shell(false));
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  const menu = await screen.findByRole("dialog", { name: "Dashboard menu" });
  expect(
    await within(menu).findByRole("link", { name: "Calendar" }),
  ).toBeTruthy();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  const link = within(screen.getByRole("dialog")).getByRole("link", {
    name: "Routine",
  });
  await user.click(link);
  expect(screen.queryByRole("dialog")).toBeNull();
});

it.each(["Theories", "Sessionals", "Routine"])(
  "highlights %s while navigation is pending",
  async (name) => {
    const user = userEvent.setup();
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });
    navigate.mockReturnValueOnce(pending);
    render(shell(false));
    const previous = screen.getByRole("link", { name: "Calendar" });
    const target = screen.getByRole("link", { name });
    await user.click(target);
    try {
      expect(target.getAttribute("aria-current")).toBe("page");
      expect(previous.hasAttribute("aria-current")).toBe(false);
      expect(screen.getByRole("status", { name: "Loading page" })).toBeTruthy();
      expect(screen.getByRole("heading").textContent).toBe(name);
    } finally {
      await act(async () => {
        finish();
        await pending;
      });
    }
    expect(screen.queryByRole("status")).toBeNull();
    expect(previous.getAttribute("aria-current")).toBe("page");
  },
);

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
it("collapses admin navigation and limits roles to admins", async () => {
  const user = userEvent.setup();
  const view = render(
    <DashboardShell profile={null} isAdmin={false} canManage>
      <p>Page</p>
    </DashboardShell>,
  );
  const toggle = screen.getByRole("button", { name: "Administration" });
  await user.click(toggle);
  expect(screen.getByRole("link", { name: "Users" }).getAttribute("href")).toBe(
    "/dashboard/admin/roll-access",
  );
  expect(screen.queryByText("Series & roles")).toBeNull();
  view.rerender(
    <DashboardShell profile={null} isAdmin canManage>
      <p>Page</p>
    </DashboardShell>,
  );
  expect(screen.getByRole("link", { name: "Series & roles" })).toBeTruthy();
  await user.click(toggle);
  expect(screen.queryByRole("link", { name: "Users" })).toBeNull();
});
