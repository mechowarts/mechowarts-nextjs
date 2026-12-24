// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import DashboardSidebar from "./dashboard-sidebar";

const browser = vi.hoisted(() => ({ ready: false }));
vi.mock("@/lib/roll-actions", () => ({ rollLogout: vi.fn() }));
vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: browser.ready ? "dark" : undefined,
    setTheme: vi.fn(),
  }),
}));
// Clerk draws its button as soon as its script has loaded, never on the server.
vi.mock("@clerk/nextjs", () => ({
  UserButton: Object.assign(
    () => (browser.ready ? <div data-testid="account" /> : null),
    { MenuItems: () => null, Link: () => null },
  ),
  UNSAFE_PortalProvider: ({ children }: { children: ReactNode }) => children,
}));
afterEach(() => vi.restoreAllMocks());

it("starts from the server's page when Clerk loads first", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const sidebar = (
    <DashboardSidebar
      pathname="/dashboard"
      onNavigate={vi.fn()}
      profile={{
        id: "user",
        fullName: "Arif",
        email: "a@example.com",
        imageUrl: "",
      }}
      isAdmin={false}
      canManage={false}
    />
  );
  const page = document.createElement("div");
  page.innerHTML = renderToString(sidebar);
  expect(page.querySelector("[data-testid=account]")).toBeNull();

  browser.ready = true;
  const rebuilt = vi.fn();
  const logged = vi.spyOn(console, "error").mockImplementation(() => {});
  const root = await act(async () =>
    hydrateRoot(page, sidebar, { onRecoverableError: rebuilt }),
  );
  expect(rebuilt).not.toHaveBeenCalled();
  expect(logged).not.toHaveBeenCalled();
  expect(page.querySelector("[data-testid=account]")).toBeTruthy();
  expect(
    page
      .querySelector("[aria-label='Dark mode']")
      ?.getAttribute("aria-pressed"),
  ).toBe("true");
  act(() => root.unmount());
});
