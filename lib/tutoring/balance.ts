import "server-only";
import { and, eq, lt, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { bidEntries, tutorBids, tutorRequests } from "@/db/schema";
import { todayInDhaka } from "@/lib/schedule/dates";

export type Tx = Parameters<
  Parameters<ReturnType<typeof getScheduleDb>["transaction"]>[0]
>[0];
type Db = Pick<Tx, "select" | "insert">;

/** Gives back the bids on requests that closed without a tutor. */
async function giveBack(db: Db, where: ReturnType<typeof and>) {
  const rows = await db
    .select({ roll: tutorBids.roll, ref: tutorBids.requestId })
    .from(tutorBids)
    .innerJoin(tutorRequests, eq(tutorRequests.id, tutorBids.requestId))
    .where(where);
  if (rows.length)
    await db
      .insert(bidEntries)
      .values(
        rows.map((row) => ({ ...row, reason: "returned" as const, amount: 1 })),
      )
      .onConflictDoNothing();
}

export const giveBackAll = (db: Db, requestId: string) =>
  giveBack(db, eq(tutorBids.requestId, requestId));

/** How many bids this tutor has left, after returning the expired ones. */
export async function bidsLeft(db: Db, roll: string) {
  await giveBack(
    db,
    and(
      eq(tutorBids.roll, roll),
      eq(tutorRequests.state, "open"),
      lt(tutorRequests.until, todayInDhaka()),
    ),
  );
  const [row] = await db
    .select({
      left: sql<number>`coalesce(sum(${bidEntries.amount}), 0)`.mapWith(Number),
    })
    .from(bidEntries)
    .where(eq(bidEntries.roll, roll));
  return row.left;
}

/** Uses one bid for a request. A request only ever costs one. */
export async function spendBid(tx: Tx, roll: string, requestId: string) {
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtext(${"bids:" + roll}))`,
  );
  const [used] = await tx
    .select({ ref: bidEntries.ref })
    .from(bidEntries)
    .where(
      and(
        eq(bidEntries.roll, roll),
        eq(bidEntries.reason, "bid"),
        eq(bidEntries.ref, requestId),
      ),
    );
  if (used) return true;
  if ((await bidsLeft(tx, roll)) < 1) return false;
  await tx
    .insert(bidEntries)
    .values({ roll, reason: "bid", ref: requestId, amount: -1 });
  return true;
}
