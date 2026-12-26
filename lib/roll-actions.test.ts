import { expect, it, vi } from "vitest";
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import {
  rollAccounts,
  rollSessions,
  series,
  studentDataLinks,
  studentRoles,
} from "@/db/schema";
import { hashPassword, matchesPassword, rollPattern } from "./roll-credentials";
import {
  lookupRoll,
  resetRollPassword,
  rollLogin,
  reviewRoll,
  rollLogout,
} from "./roll-actions";
import type { RollDecision } from "./roll-rules";
import { endedRollSession, getRollSession } from "./roll-session";

const state = vi.hoisted(() => ({
  db: null as unknown,
  admin: false,
  reviewer: "9908001",
  scope: ["23"],
  jar: new Map<string, string>(),
  clerk: vi.fn(),
}));
vi.mock("./student-directory", () => ({ verifiedClerkStudent: state.clerk }));
vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ getScheduleDb: () => state.db }));
const buyers = vi.hoisted(() => ({
  tellWaitingBuyers: vi.fn(),
  forgetWaitingNews: vi.fn(),
}));
vi.mock("@/lib/notes/buyers", () => buyers);
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => ({
    studentId: "student:" + state.reviewer,
    isAdmin: state.admin,
    editableSeries: state.scope,
    userId: "test-reviewer",
  }),
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.5" }),
  cookies: async () => ({
    get: (name: string) => ({ value: state.jar.get(name) }),
    set: (k: string, v: string) => state.jar.set(k, v),
    delete: (k: string) => state.jar.delete(k),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw Error("redirect " + path);
  },
}));

const id = "7561b482-696a-43b6-8aee-170f574022e2";
const decide = (decision: RollDecision, account = id) =>
  reviewRoll({ id: account, decision });

it("salts roll credentials independently and checks the entire password", async () => {
  const value = randomBytes(18).toString("hex");
  const hash = await hashPassword(value);
  expect(hash).not.toEqual(await hashPassword(value));
  expect(await matchesPassword(value, hash)).toBe(true);
  expect(await matchesPassword(value + "x", hash)).toBe(false);
  expect(await matchesPassword(value)).toBe(false);
}, 15000);
it("accepts only seven-digit Mechatronics rolls", () => {
  expect(rollPattern.test("2408001")).toBe(true);
  for (const roll of ["2407001", "240800", "24080010", "24A8001"])
    expect(rollPattern.test(roll)).toBe(false);
});
it("accepts four-character passwords and rejects shorter ones", async () => {
  const form = new FormData();
  form.set("roll", "2408001");
  form.set("mode", "login");
  form.set("password", "123");
  expect(await rollLogin("", form)).toContain(
    "password between 4 and 128 characters",
  );
  form.set("password", "1234");
  expect(await rollLogin("", form)).not.toContain("password between");
});
it("denies unassigned reviewers before querying any request", async () => {
  state.scope = [];
  expect((await decide("approve")).error).toContain("cannot review");
});

it("ignores an account that is not in the reviewer's series", async () => {
  state.scope = ["24"];
  const changed = vi.fn();
  const tx = {
    select: () => ({
      from: () => ({ where: () => ({ for: async () => [] }) }),
    }),
    update: changed,
    delete: changed,
  };
  state.db = { transaction: (fn: (db: typeof tx) => unknown) => fn(tx) };
  expect((await decide("revoke", "x")).error).toBe("Invalid account.");
  // Asking again can't help, so the page has to load the latest.
  expect(await decide("revoke")).toEqual({
    ok: false,
    error: "This account is not here any more.",
    stale: true,
  });
  expect(changed).not.toHaveBeenCalled();
  state.scope = [];
  state.db = null;
});

/** A database that answers each table with these rows, and notes deletions. */
function tables(rows: Map<unknown, object[]>) {
  const deleted: unknown[] = [];
  const answer = (table: unknown) =>
    Object.assign(Promise.resolve(rows.get(table) ?? []), {
      for: async () => rows.get(table) ?? [],
    });
  const db = {
    select: () => ({
      from: (table: unknown) => ({ where: () => answer(table) }),
    }),
    insert: () => ({
      values: () => ({
        onConflictDoUpdate: () => ({
          returning: async () => [{ attempts: 1 }],
        }),
      }),
    }),
    update: () => ({ set: () => ({ where: async () => {} }) }),
    delete: (table: unknown) => ({
      where: async () => void deleted.push(table),
    }),
    transaction: (fn: (tx: unknown) => unknown) => fn(db),
  };
  state.db = db;
  return deleted;
}

it("takes the role away with the account, unless Google still opens it", async () => {
  state.scope = ["24"];
  state.admin = true;
  const rows = new Map<unknown, object[]>([
    [rollAccounts, [{ roll: "2408003", approvedBy: null }]],
    [studentDataLinks, [{ roll: "2408003" }]],
    [studentRoles, [{ roll: "2408003", role: "cr" }]],
  ]);

  state.clerk.mockResolvedValueOnce(undefined);
  let deleted = tables(rows);
  expect(await decide("delete")).toMatchObject({ ok: true });
  expect(deleted).toContain(studentRoles);
  expect(deleted).toContain(rollAccounts);

  state.clerk.mockResolvedValueOnce({ roll: "2408003" });
  deleted = tables(rows);
  expect(await decide("delete")).toMatchObject({ ok: true });
  expect(deleted).not.toContain(studentRoles);
  expect(deleted).toContain(rollAccounts);

  // Nobody knows who the role belongs to, so nothing changes yet.
  state.clerk.mockRejectedValueOnce(new Error("offline"));
  deleted = tables(rows);
  expect(await decide("delete")).toMatchObject({
    error: expect.stringContaining("try again"),
    stale: false,
  });
  expect(deleted).toEqual([]);

  state.scope = [];
  state.admin = false;
  state.db = null;
});

it("tells the buyers of a student who can't sign in any more", async () => {
  state.scope = ["24"];
  const account = { roll: "2408003", approvedBy: "someone" };
  tables(new Map<unknown, object[]>([[rollAccounts, [account]]]));
  expect((await decide("revoke")).ok).toBe(true);
  expect(buyers.tellWaitingBuyers).toHaveBeenCalledWith(state.db, "2408003");

  tables(
    new Map<unknown, object[]>([
      [rollAccounts, [{ ...account, approvedBy: null }]],
    ]),
  );
  expect((await decide("approve")).ok).toBe(true);
  expect(buyers.forgetWaitingNews).toHaveBeenCalledWith(state.db, "2408003");
  expect(buyers.tellWaitingBuyers).toHaveBeenCalledTimes(1);
  state.scope = [];
  state.db = null;
});

it("opens the page they wanted after signing in, and no other site", async () => {
  const password = "test1234";
  const passwordHash = await hashPassword(password);
  tables(
    new Map<unknown, object[]>([
      [series, [{ code: "24" }]],
      [rollAccounts, [{ id: "a", passwordHash, hash: passwordHash }]],
    ]),
  );
  const form = new FormData();
  form.set("roll", "2408001");
  form.set("password", password);
  const signIn = () => rollLogin("", form);
  await expect(signIn()).rejects.toThrow(/^redirect \/dashboard$/);
  form.set("back", "/dashboard/notes?note=1");
  await expect(signIn()).rejects.toThrow("redirect /dashboard/notes?note=1");
  form.set("back", "//evil.example");
  await expect(signIn()).rejects.toThrow(/^redirect \/dashboard$/);
  state.jar.clear();
  state.db = null;
}, 15000);

// Opt in only with a configured test series. Every change is rolled back.
it.runIf(process.env.ROLL_TEST_SERIES)(
  "checks approval scope, password, sign-out and revocation in a rolled-back transaction",
  async () => {
    const { getScheduleDb } =
      await vi.importActual<typeof import("@/db")>("@/db");
    const db = getScheduleDb();
    const series = process.env.ROLL_TEST_SERIES!;
    const rollback = new Error("rollback");
    try {
      await db.transaction(async (tx) => {
        state.db = tx;
        const form = new FormData();
        const roll = series + "08999";
        const password = randomBytes(2).toString("hex");
        form.set("roll", roll);
        form.set("fullName", "Test request");
        form.set("password", password);
        form.set("mode", "register");
        await expect(rollLogin("", form)).rejects.toThrow(
          "redirect /dashboard",
        );
        const [account] = await tx
          .select()
          .from(rollAccounts)
          .where(eq(rollAccounts.roll, roll));
        expect((await getRollSession())?.profile.roll).toBe(roll);
        expect((await getRollSession())?.pendingApproval).toBe(true);
        form.set("mode", "login");
        await expect(rollLogin("", form)).rejects.toThrow(
          "redirect /dashboard",
        );
        const ask = async (decision: RollDecision) =>
          (await decide(decision, account.id)).error ?? "";
        state.scope = [series === "23" ? "24" : "23"];
        expect(await ask("approve")).not.toBe("");
        state.scope = [series];
        expect(await ask("approve")).toBe("");
        expect((await getRollSession())?.pendingApproval).toBe(false);
        form.set("password", password + "x");
        expect(await rollLogin("", form)).toContain("Incorrect");
        form.set("password", password);
        await expect(rollLogin("", form)).rejects.toThrow(
          "redirect /dashboard",
        );
        expect((await getRollSession())?.profile.roll).toBe(roll);
        await expect(rollLogout()).rejects.toThrow("redirect /sign-in");
        expect(await getRollSession()).toBeNull();
        await expect(rollLogin("", form)).rejects.toThrow(
          "redirect /dashboard",
        );
        await tx
          .insert(studentDataLinks)
          .values({ accountId: "roll:" + account.id, roll });
        // Nobody takes away their own login, and it ends every session.
        state.reviewer = roll;
        expect(await ask("revoke")).toContain("your own approval");
        state.reviewer = "9908001";
        expect(await ask("reject")).toContain("already approved");
        expect(await ask("revoke")).toBe("");
        expect(await getRollSession()).toBeNull();
        expect(await endedRollSession()).toBe("ended");
        await expect(rollLogin("", form)).rejects.toThrow(
          "redirect /dashboard",
        );
        expect((await getRollSession())?.pendingApproval).toBe(true);

        // It was used, so a representative can only approve it again.
        expect(await ask("reject")).toContain("used before");
        expect(await ask("delete")).toContain("Only the administrator");
        expect(await ask("approve")).toBe("");
        expect(await ask("revoke")).toBe("");
        const ofRoll = eq(studentRoles.roll, roll);
        await tx
          .insert(studentRoles)
          .values({ roll, seriesCode: series, role: "cr", assignedBy: "test" });
        state.clerk.mockResolvedValueOnce(undefined);
        state.admin = true;
        expect(await ask("delete")).toBe("");
        state.admin = false;
        expect(await tx.select().from(studentRoles).where(ofRoll)).toEqual([]);
        expect(await endedRollSession()).toBe("removed");
        throw rollback;
      });
    } catch (error) {
      if (error !== rollback) throw error;
    }
  },
  60000,
);
it("requires an admin and a matching confirmation for resets", async () => {
  state.scope = ["24"];
  const form = new FormData();
  form.set("id", "7561b482-696a-43b6-8aee-170f574022e2");
  form.set("password", "abcd");
  expect(await resetRollPassword(form)).toContain("Only administrators");
  state.admin = true;
  expect(await resetRollPassword(form)).toContain("do not match");
  form.set("confirm", "abcd");
  const returning = vi
    .fn()
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ id: form.get("id") }]);
  const set = vi.fn(() => ({ where: () => ({ returning }) }));
  const remove = vi.fn(() => ({ where: vi.fn() }));
  const tx = { update: () => ({ set }), delete: remove };
  state.db = { transaction: (fn: (db: typeof tx) => unknown) => fn(tx) };
  expect(await resetRollPassword(form)).toContain("unavailable");
  expect(remove).not.toHaveBeenCalled();
  expect(await resetRollPassword(form)).toBe("");
  expect(set).toHaveBeenCalledWith({ passwordHash: expect.any(String) });
  expect(remove).toHaveBeenCalledWith(rollSessions);
  state.admin = false;
  state.jar.clear();
  state.db = null;
});

function greetingDb(account?: object, attempts = 1, configured = true) {
  const values = vi.fn(() => ({
    onConflictDoUpdate: () => ({ returning: async () => [{ attempts }] }),
  }));
  state.db = {
    select: () => ({
      from: (table: unknown) => ({
        where: async () =>
          table === rollAccounts
            ? account
              ? [account]
              : []
            : configured
              ? [{ code: "24" }]
              : [],
      }),
    }),
    insert: () => ({ values }),
  };
  return values;
}
const pending = { id: "account-1", fullName: "Arif Hasan", approvedBy: null };
const approved = { ...pending, approvedBy: "admin" };
const google = {
  roll: "2408001",
  name: "Tanim Sayad",
  image: "photo",
  id: "u1",
};

it("greets with the Google photo and name, then the approved roll name", async () => {
  const values = greetingDb(approved);
  state.clerk.mockResolvedValueOnce(google);
  expect(await lookupRoll("2408001")).toEqual({
    next: "password",
    name: "Tanim",
    image: "photo",
  });
  expect(values).toHaveBeenCalledWith(
    expect.objectContaining({ roll: expect.stringMatching(/^~[0-9a-f]{6}$/) }),
  );
  state.clerk.mockResolvedValueOnce({ ...google, name: "2408001" });
  expect((await lookupRoll("2408001"))?.name).toBe("Arif");
  state.clerk.mockRejectedValueOnce(new Error("offline"));
  expect(await lookupRoll("2408001")).toEqual({
    next: "password",
    name: "Arif",
    image: null,
  });
});
it.each([
  ["Arif", "Arif"],
  ["Arif Hasan", "Arif"],
  ["Md. Arif Hasan", "Arif"],
  [" Md.  Sakib Hassan Chowdhury ", "Sakib"],
])("shortens %j to %s", async (fullName, name) => {
  state.clerk.mockResolvedValueOnce(undefined);
  greetingDb({ ...approved, fullName });
  expect((await lookupRoll("2408001"))?.name).toBe(name);
});
it("knows who is new, who uses Google and whose series is missing", async () => {
  state.clerk.mockResolvedValue(undefined);
  greetingDb();
  expect((await lookupRoll("2408001"))?.next).toBe("register");
  greetingDb(undefined, 1, false);
  expect((await lookupRoll("2408001"))?.next).toBe("closed");
  state.clerk.mockResolvedValueOnce(google);
  greetingDb();
  expect(await lookupRoll("2408001")).toEqual({
    next: "google",
    name: "Tanim",
    image: "photo",
  });
});
it("shows a pending name only to the browser that registered it", async () => {
  state.clerk.mockResolvedValue(undefined);
  greetingDb(pending);
  expect(await lookupRoll("2408001")).toEqual({
    next: "password",
    name: null,
    image: null,
  });
  state.jar.set("mechowarts-roll-welcome", pending.id);
  const values = greetingDb(pending, 31);
  expect((await lookupRoll("2408001"))?.name).toBe("Arif");
  expect(values).not.toHaveBeenCalled();
  state.jar.clear();
});
it("still says how to sign in past the limit, without names or photos", async () => {
  expect(await lookupRoll("2407001")).toBeNull();
  state.clerk.mockClear();
  greetingDb(approved, 31);
  expect(await lookupRoll("2408001")).toEqual({
    next: "password",
    name: null,
    image: null,
  });
  expect(state.clerk).not.toHaveBeenCalled();
});
