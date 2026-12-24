// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { startTransition, type ComponentProps } from "react";
import { userEvent } from "@testing-library/user-event";
import Toolbar, { ToolbarActions } from "@/components/shared/toolbar";
import DashboardShell from "./dashboard-shell";

vi.mock("@/lib/roll-actions", () => ({ rollLogout: vi.fn() }));
vi.mock("@/lib/notifications/actions", () => ({
  savePushSubscription: vi.fn(),
  removePushSubscription: vi.fn(),
  sendTestNotification: vi.fn(),
}));
const clerk = vi.hoisted(() => ({
  signOut: vi.fn(),
  openUserProfile: vi.fn(),
}));
vi.mock("@clerk/nextjs", () => ({ useClerk: () => clerk }));
const navigate = vi.fn<() => Promise<void>>();
vi.mock("next/link", () => ({
  default: ({
    onNavigate,
    ...props
  }: Omit<ComponentProps<"a">, "onNavigate"> & {
    onNavigate?: (event: { preventDefault: () => void }) => void;
  }) => (
    <a
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        event.preventDefault();
        let stopped = false;
        onNavigate?.({ preventDefault: () => (stopped = true) });
        if (!stopped) startTransition(() => navigate());
      }}
    />
  ),
}));
const route = vi.hoisted(() => ({ path: "", query: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => route.path,
  useSearchParams: () => new URLSearchParams(route.query),
}));

beforeEach(() => {
  route.path = "/dashboard/schedule/class-routine";
  route.query = "";
  vi.clearAllMocks();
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

type Props = Partial<ComponentProps<typeof DashboardShell>>;
const shell = (props: Props = {}) => (
  <DashboardShell profile={null} canManage={false} {...props}>
    {props.children ?? <p>Schedule content</p>}
  </DashboardShell>
);
const rollStudent = {
  id: "roll:1",
  fullName: "Md. Arif Hasan",
  email: "",
  imageUrl: "",
  roll: "2408001",
};
// jsdom has no screen size, so the side menu, the bottom bar and both rows of
// tabs are all in the page. The first of each is the desktop one.
const menus = () => screen.getAllByRole("navigation", { name: "Main menu" });
const tabs = () =>
  within(screen.getAllByRole("navigation", { name: "Calendar pages" })[0]);

it("offers the same five places on large and small screens", () => {
  render(shell());
  expect(menus()).toHaveLength(2);
  for (const menu of menus()) {
    expect(
      within(menu)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Today", "Courses", "Practice", "Calendar", "People"]);
    expect(
      within(menu)
        .getByRole("link", { name: "Calendar" })
        .getAttribute("aria-current"),
    ).toBe("page");
  }
});

it("puts chat, notifications and the account in the bar of every page", () => {
  for (const path of ["/dashboard", "/dashboard/theories", "/dashboard/chat"]) {
    route.path = path;
    render(shell());
    const bar = within(screen.getByRole("banner"));
    expect(bar.getByRole("link", { name: "Chat" })).toBeTruthy();
    expect(bar.getByRole("button", { name: "Notifications" })).toBeTruthy();
    expect(bar.getByRole("button", { name: "Your account" })).toBeTruthy();
    cleanup();
  }
});

it("lists every page of the open place as a tab", () => {
  route.path = "/dashboard/schedule/exam-schedule";
  route.query = "series=24&board=test";
  render(shell());
  expect(
    tabs()
      .getAllByRole("link")
      .map((link) => link.textContent),
  ).toEqual([
    "Calendar",
    "Timetable",
    "Class tests",
    "Lab finals",
    "Semester exams",
  ]);
  const open = tabs().getByRole("link", { name: "Class tests" });
  expect(open.getAttribute("aria-current")).toBe("page");
});

it("switches between routine boards without loading a page", async () => {
  route.path = "/dashboard/schedule/exam-schedule";
  route.query = "series=24";
  const push = vi.spyOn(window.history, "pushState");
  render(shell());
  await userEvent
    .setup()
    .click(tabs().getByRole("link", { name: "Lab finals" }));
  expect(push).toHaveBeenCalledWith(
    null,
    "",
    "/dashboard/schedule/exam-schedule?series=24&board=lab-finals",
  );
  expect(navigate).not.toHaveBeenCalled();
});

it.each(["Courses", "Practice", "People"])(
  "opens %s in the menu while its page is loading",
  async (name) => {
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });
    navigate.mockReturnValueOnce(pending);
    render(shell());
    const side = within(menus()[0]);
    const target = side.getByRole("link", { name });
    await userEvent.setup().click(target);
    try {
      expect(target.getAttribute("aria-current")).toBe("page");
      expect(screen.getByRole("status", { name: "Loading page" })).toBeTruthy();
    } finally {
      await act(async () => {
        finish();
        await pending;
      });
    }
    expect(screen.queryByRole("status", { name: "Loading page" })).toBeNull();
  },
);

it("collects a page's own tools in that page, never in the top bar", () => {
  const { container } = render(
    shell({
      children: (
        <>
          <Toolbar>
            <button>Pick a week</button>
          </Toolbar>
          <ToolbarActions>
            <button>Add entry</button>
          </ToolbarActions>
        </>
      ),
    }),
  );
  const toolbar = container.querySelector<HTMLElement>("main .page-toolbar")!;
  expect(within(toolbar).getByText("Pick a week")).toBeTruthy();
  expect(within(toolbar).getByText("Add entry")).toBeTruthy();
  expect(
    within(screen.getByRole("banner")).queryByText("Add entry"),
  ).toBeNull();
});

it("shows administration only to people who can manage something", async () => {
  const user = userEvent.setup();
  render(shell({ profile: rollStudent }));
  await user.click(screen.getByRole("button", { name: "Your account" }));
  expect(screen.getByText("2408001")).toBeTruthy();
  expect(screen.getByRole("link", { name: "My profile" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Administration" })).toBeNull();
  expect(screen.queryByText("Admin editing")).toBeNull();
  cleanup();
  render(
    shell({
      profile: rollStudent,
      canManage: true,
      editing: true,
      toggleEditing: vi.fn(),
    }),
  );
  await user.click(screen.getByRole("button", { name: "Your account" }));
  expect(screen.getByRole("link", { name: "Administration" })).toBeTruthy();
  expect(
    screen
      .getByRole("button", { name: /Admin editing/ })
      .getAttribute("aria-pressed"),
  ).toBe("true");
});

it("signs a Google student out through Clerk", async () => {
  const user = userEvent.setup();
  render(
    shell({
      profile: {
        id: "user_1",
        fullName: "Arif Hasan",
        email: "2408001@student.ruet.ac.bd",
        imageUrl: "",
      },
    }),
  );
  await user.click(screen.getByRole("button", { name: "Your account" }));
  await user.click(screen.getByRole("button", { name: "Google account" }));
  expect(clerk.openUserProfile).toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Your account" }));
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(clerk.signOut).toHaveBeenCalledWith({ redirectUrl: "/sign-in" });
});

it("fills the screen on the calendar and pads ordinary pages", () => {
  render(shell());
  expect(screen.getByRole("main").className).toContain("overflow-hidden");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Calendar",
  );
  cleanup();
  route.path = "/dashboard/theories";
  render(shell());
  expect(screen.getByRole("main").className).toContain("px-4.5 py-6 lg:px-7.5");
});

it("remembers a collapsed sidebar for the next visit", async () => {
  const user = userEvent.setup();
  render(shell());
  await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
  // The names stay available to screen readers when only icons are left.
  expect(within(menus()[0]).getByRole("link", { name: "People" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Expand sidebar" }));
  cleanup();
  render(shell({ defaultCollapsed: true }));
  expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeTruthy();
});
