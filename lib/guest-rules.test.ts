import { afterEach, expect, it, vi } from "vitest";
import { guestMode, openToGuests } from "./guest-rules";

afterEach(() => vi.unstubAllEnvs());

it("stays off unless it is switched on", () => {
  vi.stubEnv("CLERK_SECRET_KEY", "");
  vi.stubEnv("GUEST_DEMO", "");
  expect(guestMode()).toBe(false);
  vi.stubEnv("GUEST_DEMO", "on");
  expect(guestMode()).toBe(true);
});

it("never switches on where the real sign in keys exist", () => {
  vi.stubEnv("GUEST_DEMO", "on");
  vi.stubEnv("CLERK_SECRET_KEY", "sk_test_x");
  expect(guestMode()).toBe(false);
});

it("opens only the listed pages", () => {
  for (const path of ["/dashboard", "/dashboard/", "/dashboard/theories"])
    expect(openToGuests(path)).toBe(true);
  for (const path of [
    "/dashboard/chat",
    "/dashboard/profile",
    "/dashboard/family/students",
    "/dashboard/notes",
    "/dashboard/questions",
    "/dashboard/admin/roll-access",
    "/dashboard/theories/../chat",
  ])
    expect(openToGuests(path)).toBe(false);
});
