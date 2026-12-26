import "server-only";
import { and, count, eq, inArray, isNotNull, ne, sql } from "drizzle-orm";
import type { getScheduleDb } from "@/db";
import { bellNews, notePurchases, notes } from "@/db/schema";
import { verifiedClerkStudent } from "@/lib/student-directory";
import { NOTES, noteHref, taka, whoToAsk } from "./words";

export type Tx = Parameters<
  Parameters<ReturnType<typeof getScheduleDb>["transaction"]>[0]
>[0];

/** The bell shows only the newest news about a note. */
const subject = (id: string) => "note:" + id;

/**
 * An approval was taken away. Whoever paid this student and still waits hears
 * that nobody can answer them now. A Google account can still answer, and so
 * may one that we could not check.
 */
export async function tellWaitingBuyers(tx: Tx, owner: string) {
  const waiting = await tx
    .select({
      id: notes.id,
      title: notes.title,
      buyer: notePurchases.roll,
      reference: notePurchases.reference,
    })
    .from(notePurchases)
    .innerJoin(notes, eq(notes.id, notePurchases.noteId))
    .where(and(eq(notes.roll, owner), eq(notePurchases.state, "waiting")));
  if (!waiting.length) return;
  const google = await verifiedClerkStudent(owner).catch(() => null);
  if (google !== undefined) return;
  await tx.insert(bellNews).values(
    waiting.map(({ id, title, buyer, reference }) => ({
      roll: buyer,
      subject: subject(id),
      title: "Your payment can’t be checked now",
      body: `The owner of “${title}” can’t sign in at the moment. ${whoToAsk(owner)} We keep your transaction ID ${reference}.`,
      href: noteHref(id),
    })),
  );
}

/** The owner is approved again and can answer, so that news is not true now. */
export async function forgetWaitingNews(tx: Tx, owner: string) {
  await tx.delete(bellNews).where(
    inArray(
      bellNews.subject,
      tx
        .select({ subject: sql<string>`'note:' || ${notes.id}` })
        .from(notes)
        .where(eq(notes.roll, owner)),
    ),
  );
}

/**
 * The administrator deleted a note. Its owner hears it, and everybody who sent
 * a payment, with what they need to talk about their money.
 */
export async function tellDeleted(
  tx: Tx,
  note: { id: string; roll: string; title: string },
  buyers: { roll: string; price: number; reference: string }[],
  ownerName: string,
) {
  const about = { subject: subject(note.id), href: NOTES + "?view=yours" };
  await tx.insert(bellNews).values([
    {
      ...about,
      roll: note.roll,
      title: "Your note was deleted",
      body: `The administrator deleted “${note.title}”.`,
    },
    ...buyers.map(({ roll, price, reference }) => ({
      ...about,
      roll,
      title: "Notes you paid for were deleted",
      body: `The administrator deleted “${note.title}”, and its pages can’t be opened any more. You sent ${taka(price)} to ${ownerName} with transaction ID ${reference}. Ask them or the administrator about your money.`,
    })),
  ]);
}

/** What the administrator should know before an owner can't sign in any more. */
export async function openSales(db: Pick<Tx, "select">, owners: string[]) {
  if (!owners.length) return [];
  const rows = await db
    .select({
      roll: notes.roll,
      title: notes.title,
      state: notes.state,
      waiting: count(notePurchases.roll),
    })
    .from(notes)
    .leftJoin(
      notePurchases,
      and(
        eq(notePurchases.noteId, notes.id),
        eq(notePurchases.state, "waiting"),
      ),
    )
    .where(
      and(
        inArray(notes.roll, owners),
        isNotNull(notes.price),
        ne(notes.state, "draft"),
      ),
    )
    .groupBy(notes.id)
    .orderBy(notes.title);
  return rows.map(({ state, ...row }) => ({
    ...row,
    onSale: state === "published",
  }));
}
export type OpenSale = Awaited<ReturnType<typeof openSales>>[number];
