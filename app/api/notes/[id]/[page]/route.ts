import { and, eq, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import { notePages, notes } from "@/db/schema";
import { lockedPage } from "@/lib/notes/data";
import { cleanPicture, markPicture } from "@/lib/notes/pictures";
import { lockPage, openPage, vaultReady } from "@/lib/notes/vault";
import {
  MOST_BYTES,
  MOST_NOTE_BYTES,
  MOST_OWNER_BYTES,
  MOST_PAGES,
  MOST_UPLOAD_BYTES,
  PAGE_HEADER,
} from "@/lib/notes/words";
import { getScheduleAccess, noAccessReason } from "@/lib/schedule/access";

type Context = { params: Promise<{ id: string; page: string }> };

const headers = {
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
};
const refuse = (status: number, error: string) =>
  Response.json({ error }, { status, headers });
const GONE = "These notes are no longer here. They may have been deleted.";

/**
 * Who is asking, and for what. Only our own pages can send the extra header,
 * so an address typed in the browser or used by another site gets nothing.
 */
async function read(request: Request, { params }: Context) {
  const { id, page: text } = await params;
  const page = Number(text);
  const access = await getScheduleAccess();
  if (!access) return refuse(401, await noAccessReason());
  if (!vaultReady()) return refuse(503, "Paid notes can’t be opened now.");
  if (
    !request.headers.get(PAGE_HEADER) ||
    !z.uuid().safeParse(id).success ||
    !Number.isInteger(page) ||
    page < 1 ||
    page > MOST_PAGES
  )
    return refuse(404, GONE);
  return { access, id, page, roll: access.studentId.slice(8) };
}

export async function GET(request: Request, context: Context) {
  try {
    const asked = await read(request, context);
    if (asked instanceof Response) return asked;
    const locked = await lockedPage(asked.access, asked.id, asked.page);
    if (!locked) return refuse(404, GONE);
    const picture = await markPicture(
      openPage(asked.id, asked.page, locked),
      asked.roll,
    );
    return new Response(new Uint8Array(picture), {
      headers: { ...headers, "Content-Type": "image/webp" },
    });
  } catch (error) {
    console.error(
      "Opening a note page failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return refuse(500, "This page could not be opened.");
  }
}

export async function PUT(request: Request, context: Context) {
  try {
    const asked = await read(request, context);
    if (asked instanceof Response) return asked;
    const { id, page, roll } = asked;
    const db = getScheduleDb();
    const own = and(
      eq(notes.id, id),
      eq(notes.roll, roll),
      eq(notes.state, "draft"),
    );
    const [note] = await db
      .select({ price: notes.price })
      .from(notes)
      .where(own);
    if (!note || note.price === null)
      return refuse(404, "This note was not found.");
    if (Number(request.headers.get("content-length")) > MOST_UPLOAD_BYTES)
      return refuse(413, "This page is too big.");
    const sent = Buffer.from(await request.arrayBuffer());
    if (sent.length > MOST_UPLOAD_BYTES)
      return refuse(413, "This page is too big.");
    const clean = await cleanPicture(sent);
    if (!clean) return refuse(415, "This page is not a picture we can read.");
    const data = lockPage(id, page, clean.data);
    const problem = await db.transaction(async (tx) => {
      // One at a time, so two uploads can't both take the last free space.
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtext('note pages'))`,
      );
      const [still] = await tx.select({ id: notes.id }).from(notes).where(own);
      if (!still) return "This note was not found.";
      const other = sql`not (${notePages.noteId} = ${id} and ${notePages.page} = ${page})`;
      const total = (rows: SQL) =>
        sql<number>`coalesce(sum(${notePages.bytes}) filter (where ${rows}), 0)`.mapWith(
          Number,
        );
      const [used] = await tx
        .select({
          all: total(sql`true`),
          own: total(eq(notes.roll, roll)),
          here: total(eq(notes.id, id)),
        })
        .from(notePages)
        .innerJoin(notes, eq(notes.id, notePages.noteId))
        .where(other);
      if (used.here + data.length > MOST_NOTE_BYTES)
        return "These notes are too big. Split them into two.";
      if (used.own + data.length > MOST_OWNER_BYTES)
        return "Your paid notes have used all the space one person gets.";
      if (used.all + data.length > MOST_BYTES)
        return "There is no room for more paid notes right now.";
      const values = {
        width: clean.width,
        height: clean.height,
        bytes: data.length,
        data,
      };
      await tx
        .insert(notePages)
        .values({ ...values, noteId: id, page })
        .onConflictDoUpdate({
          target: [notePages.noteId, notePages.page],
          set: values,
        });
    });
    if (problem) return refuse(409, problem);
    return Response.json({ ok: true }, { headers });
  } catch (error) {
    console.error(
      "Saving a note page failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return refuse(500, "This page could not be saved.");
  }
}
