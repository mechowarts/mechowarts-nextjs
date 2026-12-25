import { beforeEach, expect, it, vi } from "vitest";

const clerk = vi.hoisted(() => ({
  auth: vi.fn(),
  currentUser: vi.fn(),
  clerkClient: vi.fn(),
}));
const db = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@clerk/nextjs/server", () => clerk);
vi.mock("@/db", () => ({ getScheduleDb: db }));
vi.mock("./roll-session", () => ({
  rollCookie: "roll",
  getRollSession: async () => null,
}));
import { viewer } from "./chat/queries";
import { startGuest } from "./guest-actions";
import { NOT_FOR_GUESTS } from "./guest-rules";
import { savePushSubscription } from "./notifications/actions";
import { lookupRoll, rollLogin } from "./roll-actions";
import { studentDirectory, verifiedClerkStudent } from "./student-directory";
import { saveStudentProfile } from "./student-profile-actions";
import { getStudentSession } from "./student-session";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("GUEST_DEMO", "on");
  vi.stubEnv("CLERK_SECRET_KEY", "");
});

it("never asks Clerk about a real student", async () => {
  const rows = [{ roll: "2408901", name: "Arif Hasan" }];
  db.mockReturnValue({
    select: () => ({ from: () => ({ where: async () => rows }) }),
  });
  expect(await getStudentSession()).toBeNull();
  expect(await verifiedClerkStudent("2408001")).toBeUndefined();
  expect((await studentDirectory()).people.map((p) => p.roll)).toEqual([
    "2408901",
  ]);
  for (const call of Object.values(clerk)) expect(call).not.toHaveBeenCalled();
});

it("closes sign in, chat, profiles and alerts", async () => {
  const form = new FormData();
  expect(await rollLogin("", form)).toBe(NOT_FOR_GUESTS);
  expect(await lookupRoll("2408901")).toBeNull();
  expect(await saveStudentProfile("", form)).toBe(NOT_FOR_GUESTS);
  await expect(viewer()).rejects.toThrow("closed to guests");
  expect(
    await savePushSubscription({
      endpoint: "https://example.com/x",
      keys: { p256dh: "a", auth: "b" },
    }),
  ).toMatchObject({ ok: false });
  expect(db).not.toHaveBeenCalled();
});

it("does not open guest accounts on the real site", async () => {
  vi.stubEnv("GUEST_DEMO", "");
  expect(await startGuest()).toBe("Guest access is not available here.");
  vi.stubEnv("GUEST_DEMO", "on");
  vi.stubEnv("CLERK_SECRET_KEY", "sk_live_x");
  expect(await startGuest()).toBe("Guest access is not available here.");
  expect(db).not.toHaveBeenCalled();
});
