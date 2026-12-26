import { expect, it } from "vitest";
import { decisionIssue, isWaiting, type RollDecision } from "./roll-rules";

const fresh = { approved: false, used: false };
const approved = { approved: true, used: true };
const revoked = { approved: false, used: true };
const cr = { admin: false, own: false };
const admin = { admin: true, own: false };
const may = (
  account: typeof fresh,
  by: typeof cr,
  all: RollDecision[] = ["approve", "revoke", "reject", "delete"],
) => all.filter((decision) => !decisionIssue(decision, account, by));

it("lets a representative take a login away, but never delete a used one", () => {
  expect(may(fresh, cr)).toEqual(["approve", "reject"]);
  expect(may(approved, cr)).toEqual(["revoke"]);
  expect(may(revoked, cr)).toEqual(["approve"]);
});

it("lets only the administrator delete, and only without an approval", () => {
  expect(may(fresh, admin)).toEqual(["approve", "reject", "delete"]);
  expect(may(approved, admin)).toEqual(["revoke"]);
  expect(may(revoked, admin)).toEqual(["approve", "delete"]);
});

it("keeps everyone's hands off their own account", () => {
  for (const by of [cr, admin]) {
    expect(may(approved, { ...by, own: true })).toEqual([]);
    expect(may(revoked, { ...by, own: true })).toEqual(["approve"]);
  }
  // Somebody else asked for your roll number.
  expect(may(fresh, { ...cr, own: true })).toEqual(["approve", "reject"]);
});

it("refuses a decision it does not know", () => {
  expect(decisionIssue("" as RollDecision, fresh, admin)).not.toBe("");
});

it("counts only new requests as waiting", () => {
  expect(
    [fresh, approved, revoked, null].map((account) => isWaiting({ account })),
  ).toEqual([true, false, false, false]);
});
