import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { series, studentRoles } from "@/db/schema";

const state = vi.hoisted(() => ({
  series: [] as Array<{ code: string }>,
  roles: [] as Array<{ seriesCode: string; role: "cr" | "cm" }>,
  user: null as null | {
    id: string;
    primaryEmailAddress: {
      emailAddress: string;
      verification: { status: string };
    } | null;
  },
}));

vi.mock("@/lib/student-data", () => ({
  studentDataId: async (user: { roll?: string; email: string }) =>
    "student:" + (user.roll ?? user.email.slice(0, 7)),
}));
vi.mock("server-only", () => ({}));

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, cache: <T>(fn: T) => fn };
});

const localSession = vi.hoisted(() => vi.fn().mockResolvedValue(null));
vi.mock("@/lib/roll-session", () => ({ getRollSession: localSession }));
vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({ isAuthenticated: !!state.user, sessionId: "session" }),
  currentUser: async () => state.user,
}));
vi.mock("@/db", () => ({
  getScheduleDb: () => ({
    select: () => ({
      from: (table: unknown) => ({
        orderBy: async () => (table === series ? state.series : []),
        where: async () => (table === studentRoles ? state.roles : []),
      }),
    }),
  }),
}));

const { canEditContent, canEditSeries, canReadSeries, getScheduleAccess } =
  await import("./access");

function signedIn(email: string, status = "verified", id = "user_1") {
  state.user = {
    id,
    primaryEmailAddress: { emailAddress: email, verification: { status } },
  };
}

beforeEach(() => {
  state.series = [
    { code: "20" },
    { code: "21" },
    { code: "23" },
    { code: "24" },
  ];
  state.roles = [];
  state.user = null;
  process.env.SCHEDULE_ADMIN_EMAIL = "2408020@student.ruet.ac.bd";
});

afterEach(() => {
  delete process.env.SCHEDULE_ADMIN_EMAIL;
});

describe("getScheduleAccess gate (AC-7, AC-8)", () => {
  it("returns null when nobody is signed in", async () => {
    expect(await getScheduleAccess()).toBeNull();
  });

  it("returns null when the primary email is not verified", async () => {
    signedIn("2408020@student.ruet.ac.bd", "unverified");
    expect(await getScheduleAccess()).toBeNull();
  });

  it("returns null for an account that is not a Mechatronics student", async () => {
    signedIn("hello.tasnimul@gmail.com");
    expect(await getScheduleAccess()).toBeNull();

    signedIn("2407001@student.ruet.ac.bd");
    expect(await getScheduleAccess()).toBeNull();
  });

  it("returns null when the account has no email at all", async () => {
    state.user = { id: "user_1", primaryEmailAddress: null };
    expect(await getScheduleAccess()).toBeNull();
  });
});

describe("getScheduleAccess series visibility (AC-7)", () => {
  it("gives the administrator every configured series", async () => {
    signedIn("2408020@student.ruet.ac.bd");
    const access = await getScheduleAccess();

    expect(access?.isAdmin).toBe(true);
    expect(access?.series.map((option) => option.code)).toEqual([
      "20",
      "21",
      "23",
      "24",
    ]);
    expect(access?.editableSeries).toEqual(["20", "21", "23", "24"]);
    expect(access?.series[3].label).toBe("24 Series");
  });

  it("gives a plain student only their own series", async () => {
    signedIn("2308015@student.ruet.ac.bd");
    const access = await getScheduleAccess();

    expect(access?.isAdmin).toBe(false);
    expect(access?.ownSeries).toBe("23");
    expect(access?.series.map((option) => option.code)).toEqual(["23"]);
    expect(access?.editableSeries).toEqual([]);
  });

  it("gives a student nothing when their own series is not configured", async () => {
    signedIn("2508001@student.ruet.ac.bd");
    const access = await getScheduleAccess();

    expect(access?.ownSeriesConfigured).toBe(false);
    expect(access?.series).toEqual([]);
  });

  it("gives a representative their own series plus every assigned series", async () => {
    signedIn("2408011@student.ruet.ac.bd");
    state.roles = [
      { seriesCode: "21", role: "cr" },
      { seriesCode: "23", role: "cr" },
    ];
    const access = await getScheduleAccess();

    expect(access?.repSeries).toEqual(["21", "23"]);
    expect(access?.series.map((option) => option.code)).toEqual([
      "21",
      "23",
      "24",
    ]);
    expect(access?.editableSeries).toEqual(["21", "23"]);
  });

  it("ignores an assignment to a series that no longer exists", async () => {
    signedIn("2408011@student.ruet.ac.bd");
    state.roles = [{ seriesCode: "99", role: "cr" }];
    const access = await getScheduleAccess();

    expect(access?.repSeries).toEqual([]);
    expect(access?.series.map((option) => option.code)).toEqual(["24"]);
  });

  it("does not treat a representative as assigned to their own series", async () => {
    signedIn("2408011@student.ruet.ac.bd");
    const access = await getScheduleAccess();

    expect(access?.series.map((option) => option.code)).toEqual(["24"]);
    expect(access?.editableSeries).toEqual([]);
  });
});

describe("canEditSeries and canReadSeries (AC-8)", () => {
  it("lets the administrator edit any series and a representative only assigned ones", async () => {
    signedIn("2408020@student.ruet.ac.bd");
    const admin = await getScheduleAccess();
    expect(admin && canEditSeries(admin, "20")).toBe(true);
    expect(admin && canReadSeries(admin, "20")).toBe(true);

    signedIn("2308015@student.ruet.ac.bd");
    state.roles = [{ seriesCode: "21", role: "cr" }];
    const representative = await getScheduleAccess();
    expect(representative && canEditSeries(representative, "21")).toBe(true);
    expect(representative && canEditSeries(representative, "23")).toBe(false);
    expect(representative && canReadSeries(representative, "21")).toBe(true);
    expect(representative && canReadSeries(representative, "24")).toBe(false);
  });
});

describe("content managers", () => {
  it("lets them change course content but nothing else in the series", async () => {
    signedIn("2408011@student.ruet.ac.bd");
    state.roles = [{ seriesCode: "23", role: "cm" }];
    const access = (await getScheduleAccess())!;

    expect(access.repSeries).toEqual([]);
    expect(access.editableSeries).toEqual([]);
    expect(access.contentSeries).toEqual(["23"]);
    expect(canEditContent(access, "23")).toBe(true);
    expect(canEditSeries(access, "23")).toBe(false);
    expect(canReadSeries(access, "23")).toBe(true);
    expect(canEditContent(access, "24")).toBe(false);
  });

  it("gives representatives and the administrator the same content access", async () => {
    signedIn("2408011@student.ruet.ac.bd");
    state.roles = [
      { seriesCode: "24", role: "cr" },
      { seriesCode: "24", role: "cm" },
    ];
    expect((await getScheduleAccess())?.contentSeries).toEqual(["24"]);

    state.roles = [];
    signedIn("2408020@student.ruet.ac.bd");
    expect((await getScheduleAccess())?.contentSeries).toHaveLength(4);
  });
});

describe("administrator setting (AC-7)", () => {
  it("uses the configured email, ignoring letter case", async () => {
    process.env.SCHEDULE_ADMIN_EMAIL = " 2408020@STUDENT.RUET.AC.BD ";
    signedIn("2408020@student.ruet.ac.bd", "verified");
    const access = await getScheduleAccess();
    expect(access?.isAdmin).toBe(true);
  });

  it("treats every account as a plain student when the setting is absent", async () => {
    delete process.env.SCHEDULE_ADMIN_EMAIL;
    signedIn("2408020@student.ruet.ac.bd");
    const access = await getScheduleAccess();

    expect(access?.isAdmin).toBe(false);
    expect(access?.series.map((option) => option.code)).toEqual(["24"]);
  });
});

it("gives a roll login its assigned roles but never administrator access", async () => {
  localSession.mockResolvedValueOnce({
    allowed: true,
    pendingApproval: false,
    profile: { id: "roll:example", roll: "2408020", email: "" },
  });
  state.roles = [{ seriesCode: "21", role: "cr" }];
  const access = await getScheduleAccess();
  expect(access?.isAdmin).toBe(false);
  expect(access?.editableSeries).toEqual(["21"]);
  expect(access?.series.map((s) => s.code)).toEqual(["21", "24"]);
  expect(access?.userId).toBe("roll:example");
  expect(access?.studentId).toBe("student:2408020");
});

it("gives a pending roll account no schedule access", async () => {
  localSession.mockResolvedValueOnce({
    allowed: true,
    pendingApproval: true,
    profile: { id: "roll:example", roll: "2408020", email: "" },
  });
  expect(await getScheduleAccess()).toBeNull();
});
