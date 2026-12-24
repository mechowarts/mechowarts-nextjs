import { expect, it, vi } from "vitest";
import Home from "@/app/page";

const getStudentSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/student-session", () => ({ getStudentSession }));
vi.mock("next/font/google", () => ({ Inter: () => ({ className: "" }) }));
vi.mock("@/components/landing/landing", () => ({ default: () => null }));
vi.mock("@/components/shared/root-footer", () => ({ default: () => null }));

it("redirects signed-in students to the dashboard", async () => {
  getStudentSession.mockResolvedValueOnce({ allowed: true });
  await expect(Home()).rejects.toMatchObject({
    digest: expect.stringContaining(";/dashboard;"),
  });
});

it.each([null, { allowed: false }])(
  "keeps the landing page available for session %j",
  async (session) => {
    getStudentSession.mockResolvedValueOnce(session);
    await expect(Home()).resolves.toMatchObject({ type: "div" });
  },
);
