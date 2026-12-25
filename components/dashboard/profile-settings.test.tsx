// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { rollLogout } from "@/lib/roll-actions";
import ProfileSettings from "./profile-settings";

vi.mock("@/lib/roll-actions", () => ({ rollLogout: vi.fn() }));
const clerk = vi.hoisted(() => ({
  signOut: vi.fn(),
  openUserProfile: vi.fn(),
}));
vi.mock("@clerk/nextjs", () => ({ useClerk: () => clerk }));
const theme = vi.hoisted(() => ({ resolvedTheme: "light", setTheme: vi.fn() }));
vi.mock("next-themes", () => ({ useTheme: () => theme }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it("signs a Google student out through Clerk", async () => {
  const user = userEvent.setup();
  render(<ProfileSettings google toggleEditing={vi.fn()} />);
  await user.click(screen.getByRole("button", { name: "Google account" }));
  expect(clerk.openUserProfile).toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(clerk.signOut).toHaveBeenCalledWith({ redirectUrl: "/sign-in" });
  expect(rollLogout).not.toHaveBeenCalled();
});

it("keeps admin editing and the Google account from everyone else", async () => {
  const user = userEvent.setup();
  render(<ProfileSettings google={false} toggleEditing={vi.fn()} />);
  expect(screen.queryByRole("switch", { name: /Admin editing/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Google account" })).toBeNull();
  await user.click(screen.getByRole("switch", { name: "Dark mode" }));
  expect(theme.setTheme).toHaveBeenCalledWith("dark");
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(rollLogout).toHaveBeenCalled();
});

it("turns admin editing on and off", async () => {
  const toggle = vi.fn(async () => {});
  render(<ProfileSettings google={false} editing toggleEditing={toggle} />);
  const control = screen.getByRole("switch", { name: /Admin editing/ });
  expect(control.getAttribute("aria-checked")).toBe("true");
  await userEvent.setup().click(control);
  expect(toggle).toHaveBeenCalledTimes(1);
});
