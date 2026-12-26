import { expect, it, vi } from "vitest";
import { SIGNED_OUT } from "@/lib/signed-out";
import { runAction } from "./run-action";

const session = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ getScheduleDb: vi.fn() }));
vi.mock("@/lib/student-session", () => ({ getStudentSession: session }));
vi.mock("@/lib/student-data", () => ({}));
vi.mock("@/lib/student-directory", () => ({}));

it("says why nothing was saved, and saves nothing", async () => {
  const save = vi.fn();
  session.mockResolvedValue(null);
  expect(await runAction(save)).toEqual({ ok: false, error: SIGNED_OUT });
  session.mockResolvedValue({ allowed: true, pendingApproval: true });
  expect((await runAction(save)).error).toMatch(/not approved/);
  session.mockResolvedValue({ allowed: false, pendingApproval: false });
  expect((await runAction(save)).error).toMatch(/RUET student account/);
  expect(save).not.toHaveBeenCalled();
});
