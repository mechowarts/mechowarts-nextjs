// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { startTransition, type ComponentProps, type ReactNode } from "react";
import { userEvent } from "@testing-library/user-event";
import DashboardShell from "./dashboard-shell";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import HeaderActions from "./header-actions";

vi.mock("@/lib/roll-actions", () => ({ rollLogout: vi.fn() }));
vi.mock("@/lib/notifications/actions", () => ({
  savePushSubscription: vi.fn(),
  removePushSubscription: vi.fn(),
  sendTestNotification: vi.fn(),
}));
const clerkContainer = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs", () => {
  const UserButton = Object.assign(() => null, {
    MenuItems: ({ children }: { children?: ReactNode }) => <>{children}</>,
    Link: () => null,
  });
  const UNSAFE_PortalProvider = ({
    children,
    getContainer,
  }: {
    children: ReactNode;
    getContainer: () => HTMLElement | null;
  }) => (
    <>
      <button onClick={() => clerkContainer(getContainer())}>Clerk menu</button>
      {children}
    </>
  );
  return { UserButton, UNSAFE_PortalProvider };
});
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

it("portals the Clerk menu into the modal sheet on mobile only", async () => {
  const user = userEvent.setup();
  render(shell(false));
  await user.click(screen.getByRole("button", { name: "Clerk menu" }));
  expect(clerkContainer).toHaveBeenLastCalledWith(null);
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  const sheet = screen.getByRole("dialog", { name: "Dashboard menu" });
  await user.click(
    await within(sheet).findByRole("button", { name: "Clerk menu" }),
  );
  expect(clerkContainer.mock.lastCall?.[0]).toBe(sheet);
});
it("closes the mobile sheet when the path changes", async () => {
  const view = render(shell(false));
  await userEvent
    .setup()
    .click(screen.getByRole("button", { name: "Open menu" }));
  expect(screen.getByRole("dialog")).toBeTruthy();
  route.path = "/dashboard/profile";
  view.rerender(shell(false));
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

it("keeps the calendar flush and shows actions inline when they fit", () => {
  render(shell(true));
  const banner = screen.getByRole("banner");
  expect(
    within(banner).getByRole("button", { name: "Edit routine" }),
  ).toBeTruthy();
  expect(within(banner).getByLabelText("Notifications").parentElement).toBe(
    banner,
  );
  expect(
    within(banner).queryByRole("button", { name: "More page actions" }),
  ).toBeNull();
  expect(banner.classList.contains("flex-wrap")).toBe(false);
  expect(screen.getByRole("main").classList.contains("p-0")).toBe(true);
});
it("shows admin navigation within admin pages and limits roles to admins", async () => {
  const user = userEvent.setup();
  route.path = "/dashboard/admin/semesters";
  const view = render(
    <DashboardShell profile={null} isAdmin={false} canManage>
      <p>Page</p>
    </DashboardShell>,
  );
  const toggle = screen.getByRole("button", { name: "Administration" });
  expect(
    screen.getByRole("link", { name: "Users & roles" }).getAttribute("href"),
  ).toBe("/dashboard/admin/roll-access");
  expect(screen.queryByText("Series & roles")).toBeNull();
  await user.click(toggle);
  expect(screen.queryByRole("link", { name: "Users & roles" })).toBeNull();
  view.rerender(
    <DashboardShell profile={null} isAdmin canManage>
      <p>Page</p>
    </DashboardShell>,
  );
  expect(screen.queryByText("Series & roles")).toBeNull();
});
it("moves overflowing tools into a menu while keeping the table selector visible", async () => {
  const user = userEvent.setup();
  let measure = () => {};
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        measure = callback;
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
  render(
    <DashboardShell profile={null} isAdmin={false} canManage={false}>
      <HeaderActions primary>
        <button>Routine table</button>
      </HeaderActions>
      <HeaderActions>
        <button>Week settings</button>
        <Select defaultValue="1">
          <SelectTrigger aria-label="Starting week">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Week 1</SelectItem>
            <SelectItem value="2">Week 2</SelectItem>
          </SelectContent>
        </Select>
      </HeaderActions>
    </DashboardShell>,
  );
  const row = document.getElementById("page-actions")!.parentElement!;
  Object.defineProperty(row, "offsetWidth", { value: 400 });
  act(() => measure());
  expect(screen.getByRole("button", { name: "Routine table" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "More page actions" }));
  const menu = screen.getByRole("dialog", { name: "Page actions" });
  expect(
    within(menu).getByRole("button", { name: "Week settings" }),
  ).toBeTruthy();
  const trigger = within(menu).getByRole("combobox");
  const scroll = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = vi.fn();
  try {
    await user.click(trigger);
    await user.click(await screen.findByRole("option", { name: "Week 2" }));
    expect(within(menu).getByRole("combobox").textContent).toContain("Week 2");
  } finally {
    HTMLElement.prototype.scrollIntoView = scroll;
  }
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(row.textContent).toContain("Week settings");
});

it("keeps Pomodoro near the top and active on the stats page", () => {
  route.path = "/dashboard/pomodoro/stats";
  render(shell(false));
  const nav = screen.getByRole("navigation", { name: "Dashboard navigation" });
  const timer = within(nav).getByRole("link", { name: "Pomodoro Timer" });
  const family = within(nav).getByRole("button", { name: "MTE Family" });
  expect(
    timer.compareDocumentPosition(family) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(timer.getAttribute("aria-current")).toBe("page");
  expect(screen.getByRole("heading", { name: "Pomodoro stats" })).toBeTruthy();
});

it("remembers a collapsed sidebar for the next visit", async () => {
  const user = userEvent.setup();
  render(shell(false));
  await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
  await user.click(screen.getByRole("button", { name: "Expand sidebar" }));
  cleanup();
  render(
    <DashboardShell
      defaultCollapsed
      profile={null}
      isAdmin={false}
      canManage={false}
    >
      <p>Schedule content</p>
    </DashboardShell>,
  );
  expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeTruthy();
});
