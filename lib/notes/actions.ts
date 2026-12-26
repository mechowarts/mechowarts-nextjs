"use server";
import { guestMode, NOT_FOR_GUESTS } from "@/lib/guest-rules";
import { and, count, eq, gt, max } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import { noteLinks, notePages, notePurchases, notes } from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { topicNames } from "@/lib/schedule/curriculum";
import { ActionError, errorCode, runAction } from "@/lib/schedule/run-action";
import { tellDeleted, type Tx } from "./buyers";
import { courseFiles, owners } from "./data";
import { noteInput, referenceInput, type NoteInput } from "./rules";
import { vaultReady } from "./vault";
import { MOST_PAGES } from "./words";

const GONE = "This note is no longer here.";

function checked<T>(schema: z.ZodType<T>, input: unknown) {
  const read = schema.safeParse(input);
  if (!read.success) throw new ActionError(read.error.issues[0].message);
  return read.data;
}

const rollOf = (access: ScheduleAccess) => access.studentId.slice(8);

/** Reads a note and holds it, so nothing about it changes meanwhile. */
async function holdNote(tx: Tx, id: string) {
  if (!z.uuid().safeParse(id).success) throw new ActionError(GONE);
  const [note] = await tx
    .select()
    .from(notes)
    .where(eq(notes.id, id))
    .for("update");
  if (!note) throw new ActionError(GONE);
  return note;
}

async function holdOwn(tx: Tx, id: string, roll: string) {
  const note = await holdNote(tx, id);
  if (note.roll !== roll) throw new ActionError(GONE);
  return note;
}

/** The topics of a course, and the slides and books a note can point to. */
export async function courseExtras(code: string) {
  return runAction(async (access) => {
    const [topics, files] = await Promise.all([
      topicNames(String(code)),
      courseFiles(access, String(code)),
    ]);
    return { topics, ...files };
  });
}

/** Adds a note, or changes its details. Pages come later, one by one. */
export async function saveNote(input: { id?: string; note: NoteInput }) {
  return runAction(async (access) => {
    if (guestMode()) throw new ActionError(NOT_FOR_GUESTS);
    const { kind, course, links, ...note } = checked(noteInput, input.note);
    const roll = rollOf(access);
    if (kind === "paid" && !vaultReady())
      throw new ActionError("Paid notes are not set up yet.");
    const [topics, files] = await Promise.all([
      topicNames(course),
      courseFiles(access, course),
    ]);
    if (!note.topics.every((topic) => topics.includes(topic)))
      throw new ActionError("Choose topics of this course.");
    const values = { ...note, courseCode: course };
    return getScheduleDb().transaction(async (tx) => {
      let id = input.id;
      const allowed = new Set<string | null>(
        [...files.slides, ...files.books].map((file) => file.id),
      );
      if (id) {
        const current = await holdOwn(tx, id, roll);
        if ((current.price === null) !== (kind === "free"))
          throw new ActionError(
            "A free note can’t become a paid one, or the other way round. Add a new note instead.",
          );
        await tx
          .update(notes)
          .set({
            ...values,
            updatedAt: new Date(),
            version: current.version + 1,
          })
          .where(eq(notes.id, id));
        const before = await tx
          .delete(noteLinks)
          .where(eq(noteLinks.noteId, id))
          .returning({ slide: noteLinks.slideId, book: noteLinks.bookId });
        // They may no longer see a slide they chose before, but it can stay.
        if (current.courseCode === course)
          for (const link of before) allowed.add(link.slide ?? link.book);
      } else {
        const [row] = await tx
          .insert(notes)
          .values({
            ...values,
            roll,
            state: kind === "free" ? "published" : "draft",
          })
          .returning({ id: notes.id });
        id = row.id;
      }
      const noteId = id;
      const rows = links.map((link, position) => ({
        noteId,
        position,
        slideId: link.kind === "slide" ? link.id : null,
        bookId: link.kind === "book" ? link.id : null,
        title: link.kind === "link" ? link.title : null,
        url: link.kind === "link" ? link.url : null,
      }));
      if (
        rows.some((row) => !row.url && !allowed.has(row.slideId ?? row.bookId))
      )
        throw new ActionError("Choose slides and books of this course.");
      if (rows.length) await tx.insert(noteLinks).values(rows);
      return { id };
    });
  });
}

/**
 * Before the first page: forgets the pages of an earlier file, so what is sent
 * now can never be mixed up with it.
 */
export async function startPages(id: string) {
  return runAction(async (access) => {
    await getScheduleDb().transaction(async (tx) => {
      const note = await holdOwn(tx, id, rollOf(access));
      if (note.state !== "draft")
        throw new ActionError("The pages of a published note can’t change.");
      await tx.delete(notePages).where(eq(notePages.noteId, note.id));
    });
    return undefined;
  });
}

/** After the last page: forgets pages left over from an earlier, longer file. */
export async function finishPages(input: { id: string; pages: number }) {
  return runAction(async (access) => {
    const pages = checked(z.int().min(1).max(MOST_PAGES), input.pages);
    await getScheduleDb().transaction(async (tx) => {
      const note = await holdOwn(tx, input.id, rollOf(access));
      if (note.state !== "draft")
        throw new ActionError("The pages of a published note can’t change.");
      await tx
        .delete(notePages)
        .where(and(eq(notePages.noteId, note.id), gt(notePages.page, pages)));
      await wholeNote(tx, note.id, pages);
    });
    return undefined;
  });
}

async function wholeNote(tx: Tx, id: string, pages: number) {
  const [row] = await tx
    .select({ count: count(), last: max(notePages.page) })
    .from(notePages)
    .where(eq(notePages.noteId, id));
  if (!row.count) throw new ActionError("Add the pages first.");
  if (row.count !== row.last || row.count !== pages)
    throw new ActionError("Some pages did not arrive. Send the file again.");
}

/**
 * Puts a paid note on sale. Its pages can't change after this, so the owner
 * says how many they have looked at.
 */
export async function publishNote(input: { id: string; pages: number }) {
  return runAction(async (access) => {
    const pages = checked(z.int().min(1).max(MOST_PAGES), input.pages);
    await getScheduleDb().transaction(async (tx) => {
      const note = await holdOwn(tx, input.id, rollOf(access));
      if (note.state === "published") return;
      await wholeNote(tx, note.id, pages);
      await tx
        .update(notes)
        .set({
          state: "published",
          updatedAt: new Date(),
          version: note.version + 1,
        })
        .where(eq(notes.id, note.id));
    });
    return undefined;
  });
}

/** Deletes a note, or only takes it off sale when someone has paid for it. */
export async function removeNote(id: string) {
  return runAction(async (access) => {
    const roll = rollOf(access);
    const directory = access.isAdmin ? await owners() : null;
    return getScheduleDb().transaction(async (tx) => {
      const note = await holdNote(tx, id);
      const mine = note.roll === roll;
      if (!mine && !directory) throw new ActionError(GONE);
      const buyers = await tx
        .select({
          roll: notePurchases.roll,
          state: notePurchases.state,
          price: notePurchases.price,
          reference: notePurchases.reference,
        })
        .from(notePurchases)
        .where(eq(notePurchases.noteId, note.id));
      if (mine && buyers.some(({ state }) => state !== "refused")) {
        await tx
          .update(notes)
          .set({
            state: "archived",
            updatedAt: new Date(),
            version: note.version + 1,
          })
          .where(eq(notes.id, note.id));
        return { kept: true };
      }
      await tx.delete(notes).where(eq(notes.id, note.id));
      if (!mine && directory)
        await tellDeleted(tx, note, buyers, directory.person(note.roll).name);
      return { kept: false };
    });
  });
}

/**
 * The buyer says they paid. The owner checks their bKash and answers. The money
 * has left by now, so it is written down also when the note went off sale, or
 * its owner lost their login, while the buyer was paying.
 */
export async function sendPayment(input: { id: string; reference: string }) {
  return runAction(async (access) => {
    const roll = rollOf(access);
    const reference = checked(referenceInput, input.reference);
    await getScheduleDb()
      .transaction(async (tx) => {
        const note = await holdNote(tx, input.id);
        if (note.state === "draft") throw new ActionError(GONE);
        if (note.price === null) throw new ActionError("This note is free.");
        if (note.roll === roll) throw new ActionError("This is your own note.");
        const [before] = await tx
          .select({ state: notePurchases.state })
          .from(notePurchases)
          .where(
            and(
              eq(notePurchases.noteId, note.id),
              eq(notePurchases.roll, roll),
            ),
          );
        if (before?.state === "paid")
          throw new ActionError("You already have this note.", true);
        const values = {
          price: note.price,
          reference,
          state: "waiting" as const,
          createdAt: new Date(),
          decidedAt: null,
        };
        await tx
          .insert(notePurchases)
          .values({ ...values, noteId: note.id, roll })
          .onConflictDoUpdate({
            target: [notePurchases.noteId, notePurchases.roll],
            set: values,
          });
      })
      .catch((error) => {
        if (errorCode(error) === "23505")
          throw new ActionError(
            "This transaction ID was already used. Check the bKash message.",
          );
        throw error;
      });
    return undefined;
  });
}

/** The owner answers the exact payment they saw. */
export async function decidePayment(input: {
  id: string;
  buyer: string;
  reference: string;
  received: boolean;
}) {
  return runAction(async (access) => {
    await getScheduleDb().transaction(async (tx) => {
      const note = await holdOwn(tx, input.id, rollOf(access));
      const changed = await tx
        .update(notePurchases)
        .set({
          state: input.received === true ? "paid" : "refused",
          decidedAt: new Date(),
        })
        .where(
          and(
            eq(notePurchases.noteId, note.id),
            eq(notePurchases.roll, String(input.buyer)),
            eq(notePurchases.reference, String(input.reference)),
            eq(notePurchases.state, "waiting"),
          ),
        )
        .returning({ roll: notePurchases.roll });
      if (!changed.length)
        throw new ActionError(
          "This payment has changed. Load the latest and look again.",
          true,
        );
    });
    return undefined;
  });
}
