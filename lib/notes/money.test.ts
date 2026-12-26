import { beforeEach, expect, it, vi } from "vitest";
import { bellNews, notePurchases, notes } from "@/db/schema";
import { removeNote, sendPayment } from "./actions";
import { tellWaitingBuyers, type Tx } from "./buyers";
import { listNotes, loadNote } from "./data";

const mocks = vi.hoisted(() => ({
  rows: new Map<unknown, unknown[]>(),
  adds: [] as [unknown, unknown][],
  sets: [] as unknown[],
  deleted: [] as unknown[],
  access: { studentId: "student:2408001", isAdmin: false },
  directory: { people: [] as object[], incomplete: false },
  google: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/student-directory", () => ({
  studentDirectory: async () => mocks.directory,
  verifiedClerkStudent: mocks.google,
}));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => mocks.access,
}));
// A query gives the rows of its table, and what is written is remembered.
vi.mock("@/db", () => {
  const chain = (rows: () => unknown[]): object =>
    new Proxy(
      {},
      {
        get: (_, name) =>
          name === "then"
            ? (done: (rows: unknown[]) => void) => done(rows())
            : name === "catch"
              ? undefined
              : () => chain(rows),
      },
    );
  const db = {
    select: () => ({
      from: (table: unknown) => chain(() => mocks.rows.get(table) ?? []),
    }),
    update: () => ({
      set: (values: unknown) => {
        mocks.sets.push(values);
        return chain(() => []);
      },
    }),
    insert: (table: unknown) => ({
      values: (values: unknown) => {
        mocks.adds.push([table, values]);
        return chain(() => []);
      },
    }),
    delete: (table: unknown) => {
      mocks.deleted.push(table);
      return chain(() => []);
    },
    transaction: async (run: (tx: unknown) => Promise<unknown>) => run(db),
  };
  return { getScheduleDb: () => db };
});

const id = "3f0c7d1e-1111-4222-8333-444455556666";
const owner = { roll: "2408007", name: "Nadia Islam", image: null };
const note = {
  id,
  roll: owner.roll,
  title: "Solved examples",
  topics: [],
  price: 50,
  payTo: "01712345678",
  state: "published",
  version: 1,
};
const payment = { roll: "2408002", price: 50, reference: "BLP4X7K2QM" };
const as = (roll: string, isAdmin = false) => {
  mocks.access = { studentId: "student:" + roll, isAdmin };
  return mocks.access as Parameters<typeof listNotes>[0];
};
const news = () =>
  mocks.adds.flatMap(([table, values]) =>
    table === bellNews ? (values as { roll: string; body: string }[]) : [],
  );
beforeEach(() => {
  mocks.rows = new Map<unknown, unknown[]>([[notes, [note]]]);
  mocks.adds = [];
  mocks.sets = [];
  mocks.deleted = [];
  mocks.directory = { people: [owner], incomplete: false };
  mocks.google.mockReset().mockResolvedValue(undefined);
  as("2408001");
});

it("tells everyone who sent money when the administrator deletes a note", async () => {
  as("2408005", true);
  mocks.rows.set(notePurchases, [
    { ...payment, state: "paid" },
    { ...payment, roll: "2408003", reference: "ZZP4X7K2QM", state: "waiting" },
  ]);
  expect(await removeNote(id)).toMatchObject({ ok: true });
  expect(mocks.deleted).toEqual([notes]);
  expect(news().map(({ roll }) => roll)).toEqual([
    owner.roll,
    "2408002",
    "2408003",
  ]);
  expect(news()[1].body).toContain(
    "50 taka to Nadia Islam with transaction ID BLP4X7K2QM",
  );
});

it("keeps a note for its buyers when the owner deletes it", async () => {
  as(owner.roll);
  mocks.rows.set(notePurchases, [{ ...payment, state: "paid" }]);
  expect(await removeNote(id)).toMatchObject({ data: { kept: true } });
  expect(mocks.deleted).toEqual([]);
  expect(mocks.sets).toMatchObject([{ state: "archived" }]);

  mocks.rows.set(notePurchases, [{ ...payment, state: "refused" }]);
  expect(await removeNote(id)).toMatchObject({ data: { kept: false } });
  as("2408001");
  expect((await removeNote(id)).ok).toBe(false);
});

it("writes a payment down although the note went off sale meanwhile", async () => {
  const pay = () => sendPayment({ id, reference: "BLP4X7K2QM" });
  mocks.rows.set(notes, [{ ...note, state: "archived" }]);
  expect(await pay()).toMatchObject({ ok: true });
  expect(mocks.adds).toMatchObject([
    [notePurchases, { roll: "2408001", state: "waiting" }],
  ]);
  mocks.rows.set(notes, [{ ...note, state: "draft" }]);
  expect((await pay()).ok).toBe(false);
});

it("offers a paid note only while its owner can sign in", async () => {
  const shown = async (row: object, roll = "2408001", admin = false) => {
    mocks.rows.set(notes, [{ ...note, bought: null, ...row }]);
    return (await listNotes(as(roll, admin), {})).length;
  };
  expect(await shown({})).toBe(1);
  mocks.directory = { people: [], incomplete: false };
  expect(await shown({})).toBe(0);
  expect(await shown({ price: null })).toBe(1);
  expect(await shown({ bought: "paid" })).toBe(1);
  expect(await shown({ bought: "waiting" })).toBe(1);
  expect(await shown({}, "2408005", true)).toBe(1);
  // Google answered only in part, so the owner may well be there.
  mocks.directory = { people: [], incomplete: true };
  expect(await shown({})).toBe(1);
});

it("never sends the bKash number of an owner who can't answer", async () => {
  const load = (purchase: object | null) => {
    mocks.rows.set(notes, [{ note, purchase }]);
    return loadNote(as("2408001"), id);
  };
  expect(await load(null)).toMatchObject({
    ownerAway: false,
    payTo: "01712345678",
  });
  mocks.directory = { people: [], incomplete: false };
  expect(await load(null)).toMatchObject({ ownerAway: true, payTo: null });
  // Whoever bought it still reads all of it.
  expect(await load({ ...payment, state: "paid" })).toMatchObject({
    full: true,
  });
});

it("tells buyers who wait, unless the owner can still use Google", async () => {
  const { getScheduleDb } = await import("@/db");
  const tell = () =>
    tellWaitingBuyers(getScheduleDb() as unknown as Tx, owner.roll);
  mocks.rows.set(notePurchases, []);
  await tell();
  expect(mocks.google).not.toHaveBeenCalled();

  mocks.rows.set(notePurchases, [
    { id, title: note.title, buyer: "2408003", reference: "BLP4X7K2QM" },
  ]);
  mocks.google.mockResolvedValueOnce({ roll: owner.roll });
  await tell();
  mocks.google.mockRejectedValueOnce(new Error("offline"));
  await tell();
  expect(news()).toEqual([]);

  await tell();
  expect(news()).toMatchObject([
    {
      roll: "2408003",
      subject: "note:" + id,
      href: "/dashboard/notes?note=" + id,
      body: expect.stringContaining("class representative of 24 Series"),
    },
  ]);
});
