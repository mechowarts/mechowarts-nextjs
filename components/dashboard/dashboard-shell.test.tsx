// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { startTransition, type ComponentProps } from "react";
import { userEvent } from "@testing-library/user-event";
import Toolbar, { ToolbarActions } from "@/components/shared/toolbar";
import DashboardShell from "./dashboard-shell";

vi.mock("@/lib/notifications/actions", () => ({
  savePushSubscription: vi.fn(),
  removePushSubscription: vi.fn(),
  sendTestNotification: vi.fn(),
  updateNotifications: vi.fn(),
}));
vi.mock("@/lib/schedule/attendance-action", () => ({
  recordAttendance: vi.fn(),
}));
vi.mock("@/lib/schedule/actions", () => ({
  savePrivateResultAction: vi.fn(),
}));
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
  useRouter: () => ({ refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(route.query),
}));

beforeEach(() => {
  route.path = "/dashboard/schedule/class-routine";
  route.query = "";
  vi.clearAllMocks();
  vi.stubGlobal("fetch", async () => Response.json({ now: 0, notes: [] }));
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
  <DashboardShell
    profile={null}
    can={{ managers: false, content: false, tutoring: false }}
    {...props}
  >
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
// jsdom has no screen size, so the side menu and the bottom bar are both in
// the page. The first is the desktop one.
const menus = () => screen.getAllByRole("navigation", { name: "Main menu" });
const tabs = () =>
  within(screen.getByRole("navigation", { name: "Calendar pages" }));

it("offers the same five places on large and small screens", () => {
  render(shell());
  expect(menus()).toHaveLength(2);
  for (const menu of menus()) {
    expect(
      within(menu)
        .getAllByRole("link")
        .map((link) => link.textContent)
        .slice(0, 5),
    ).toEqual(["Today", "Courses", "Practice", "Calendar", "People"]);
    expect(
      within(menu)
        .getByRole("link", { name: "Calendar" })
        .getAttribute("aria-current"),
    ).toBe("page");
  }
});

it("opens your profile from the sidebar's foot and the phone's top bar", () => {
  route.path = "/dashboard/profile";
  render(shell({ profile: rollStudent }));
  const own = within(menus()[0]).getByRole("link", { name: /^Profile/ });
  expect(own.textContent).toContain("Md. Arif Hasan2408001");
  expect(own.getAttribute("aria-current")).toBe("page");
  const bar = within(screen.getByRole("banner"));
  expect(bar.getByRole("link", { name: "Profile" }).className).toContain(
    "lg:hidden",
  );
  expect(
    within(menus()[1]).queryByRole("link", { name: /Profile/ }),
  ).toBeNull();
  cleanup();
  // A Google account shows its email instead.
  const email = "2408001@student.ruet.ac.bd";
  render(shell({ profile: { ...rollStudent, roll: undefined, email } }));
  expect(within(menus()[0]).getByText(email)).toBeTruthy();
});

it("puts chat and notifications in the bar of every page", () => {
  for (const path of ["/dashboard", "/dashboard/theories", "/dashboard/chat"]) {
    route.path = path;
    render(shell());
    const bar = within(screen.getByRole("banner"));
    expect(bar.getByRole("link", { name: "Chat" })).toBeTruthy();
    expect(bar.getByRole("button", { name: "Notifications" })).toBeTruthy();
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

it.each(["Courses", "Practice", "People", /^Profile/])(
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

it("keeps the pages of a place in a menu under its name on phones", async () => {
  const user = userEvent.setup();
  route.path = "/dashboard/schedule/exam-schedule";
  route.query = "series=24&board=test";
  render(shell());
  await user.click(
    screen.getByRole("button", { name: "Class tests, Calendar pages" }),
  );
  const menu = within(screen.getByRole("dialog"));
  expect(
    menu
      .getByRole("link", { name: "Class tests" })
      .getAttribute("aria-current"),
  ).toBe("page");
  await user.click(menu.getByRole("link", { name: "Semester exams" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("shows the admin pages only to people who can manage something", () => {
  route.path = "/dashboard/profile";
  render(shell({ profile: rollStudent }));
  const bar = () => within(screen.getByRole("banner"));
  expect(bar().getByText("Profile")).toBeTruthy();
  expect(bar().queryByRole("navigation")).toBeNull();
  expect(bar().queryByRole("button", { name: /pages/ })).toBeNull();
  const tabs = () =>
    within(bar().getByRole("navigation", { name: "Profile pages" }))
      .getAllByRole("link")
      .map((link) => link.textContent);
  cleanup();
  render(
    shell({
      profile: rollStudent,
      can: { managers: true, content: true, tutoring: false },
    }),
  );
  expect(tabs()).toEqual([
    "My profile",
    "Semesters",
    "Users",
    "Questions",
    "Course teachers",
  ]);
  cleanup();
  render(
    shell({
      profile: rollStudent,
      can: { managers: false, content: true, tutoring: false },
    }),
  );
  expect(tabs()).toEqual(["My profile", "Questions"]);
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
  // The logo is the button that opens it again.
  await user.click(screen.getByRole("button", { name: "Expand sidebar" }));
  expect(
    screen.getByRole("link", { name: "Mechowarts, go to Today" }),
  ).toBeTruthy();
  cleanup();
  render(shell({ defaultCollapsed: true }));
  expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeTruthy();
});
