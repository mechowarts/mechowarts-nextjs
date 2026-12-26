import "server-only";
import { and, asc, desc, eq, inArray, ne, or, sql } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import {
  courseBooks,
  courses,
  curriculum,
  lectureSlides,
  noteLinks,
  notePages,
  notePurchases,
  notes,
  semesters,
} from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { studentDirectory } from "@/lib/student-directory";

const MOST = 200;

const rollOf = (access: ScheduleAccess) => access.studentId.slice(8);

/** Names and pictures, and who can't sign in to answer a buyer. */
export async function owners() {
  const { people, incomplete } = await studentDirectory();
  const byRoll = new Map(people.map((person) => [person.roll, person]));
  return {
    /** The roll stands in for a missing name. */
    person: (roll: string) => ({
      roll,
      name: byRoll.get(roll)?.name ?? roll,
      image: byRoll.get(roll)?.image ?? null,
    }),
    /** Somebody we may only have missed is not away. */
    away: (roll: string) => !incomplete && !byRoll.has(roll),
  };
}

const fields = {
  id: notes.id,
  roll: notes.roll,
  title: notes.title,
  topics: notes.topics,
  price: notes.price,
  state: notes.state,
  course: {
    code: curriculum.code,
    title: curriculum.title,
    level: curriculum.level,
  },
};

/** Notes on the shelf, newest first, and what this student did with each. */
export async function listNotes(
  access: ScheduleAccess,
  filter: { level?: string; course?: string },
) {
  const [rows, { person, away }] = await Promise.all([
    getScheduleDb()
      .select({ ...fields, bought: notePurchases.state })
      .from(notes)
      .innerJoin(curriculum, eq(curriculum.code, notes.courseCode))
      .leftJoin(
        notePurchases,
        and(
          eq(notePurchases.noteId, notes.id),
          eq(notePurchases.roll, rollOf(access)),
        ),
      )
      .where(
        and(
          eq(notes.state, "published"),
          filter.level ? eq(curriculum.level, filter.level) : undefined,
          filter.course ? eq(curriculum.code, filter.course) : undefined,
        ),
      )
      .orderBy(desc(notes.createdAt))
      .limit(MOST),
    owners(),
  ]);
  return (
    rows
      .map((row) => ({
        ...row,
        owner: person(row.roll),
        away: row.price !== null && away(row.roll),
      }))
      // Nobody new should send money to an owner who can't answer. The
      // administrator still finds the note, to delete it.
      .filter((row) => !row.away || row.bought || access.isAdmin)
  );
}
export type NoteRow = Awaited<ReturnType<typeof listNotes>>[number];

/** What this student wrote, what they bought, and payments to check. */
export async function listOwnNotes(access: ScheduleAccess) {
  const roll = rollOf(access);
  const db = getScheduleDb();
  const [own, bought, payments, { person, away }] = await Promise.all([
    db
      .select({
        ...fields,
        sold: sql<number>`(select count(*) from ${notePurchases} where ${notePurchases.noteId} = ${notes.id} and ${notePurchases.state} = 'paid')`.mapWith(
          Number,
        ),
      })
      .from(notes)
      .innerJoin(curriculum, eq(curriculum.code, notes.courseCode))
      .where(eq(notes.roll, roll))
      .orderBy(desc(notes.createdAt))
      .limit(MOST),
    db
      .select({ ...fields, bought: notePurchases.state })
      .from(notePurchases)
      .innerJoin(notes, eq(notes.id, notePurchases.noteId))
      .innerJoin(curriculum, eq(curriculum.code, notes.courseCode))
      .where(eq(notePurchases.roll, roll))
      .orderBy(desc(notePurchases.createdAt))
      .limit(MOST),
    db
      .select({
        noteId: notes.id,
        title: notes.title,
        buyer: notePurchases.roll,
        price: notePurchases.price,
        reference: notePurchases.reference,
      })
      .from(notePurchases)
      .innerJoin(notes, eq(notes.id, notePurchases.noteId))
      .where(and(eq(notes.roll, roll), eq(notePurchases.state, "waiting")))
      .orderBy(asc(notePurchases.createdAt)),
    owners(),
  ]);
  return {
    own,
    bought: bought.map((row) => ({
      ...row,
      owner: person(row.roll),
      away: away(row.roll),
    })),
    payments: payments.map((row) => ({ ...row, buyer: person(row.buyer) })),
  };
}
export type OwnNotes = Awaited<ReturnType<typeof listOwnNotes>>;

/** The note, if this person may know about it, and what they may do. */
export async function noteAccess(access: ScheduleAccess, id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const roll = rollOf(access);
  const [row] = await getScheduleDb()
    .select({ note: notes, purchase: notePurchases })
    .from(notes)
    .leftJoin(
      notePurchases,
      and(eq(notePurchases.noteId, notes.id), eq(notePurchases.roll, roll)),
    )
    .where(eq(notes.id, id));
  if (!row) return null;
  const mine = row.note.roll === roll;
  const paid = row.purchase?.state === "paid";
  const known =
    mine ||
    !!row.purchase ||
    row.note.state === "published" ||
    (access.isAdmin && row.note.state !== "draft");
  return known ? { ...row, mine, full: mine || paid || access.isAdmin } : null;
}

/** Everything on one note's page. Pages themselves are asked for one by one. */
export async function loadNote(access: ScheduleAccess, id: string) {
  const found = await noteAccess(access, id);
  if (!found) return null;
  const { note, purchase, mine, full } = found;
  const db = getScheduleDb();
  const paid = note.price !== null;
  const [[course], links, pages, buyers, { person, away }] = await Promise.all([
    db
      .select({
        code: curriculum.code,
        title: curriculum.title,
        level: curriculum.level,
      })
      .from(curriculum)
      .where(eq(curriculum.code, note.courseCode)),
    db
      .select({
        slideId: noteLinks.slideId,
        bookId: noteLinks.bookId,
        title: sql<string>`coalesce(${noteLinks.title}, ${lectureSlides.title}, ${courseBooks.title})`,
        url: sql<
          string | null
        >`coalesce(${noteLinks.url}, ${lectureSlides.driveUrl}, ${courseBooks.url})`,
      })
      .from(noteLinks)
      .leftJoin(lectureSlides, eq(lectureSlides.id, noteLinks.slideId))
      .leftJoin(courseBooks, eq(courseBooks.id, noteLinks.bookId))
      .where(eq(noteLinks.noteId, note.id))
      .orderBy(asc(noteLinks.position)),
    paid
      ? db
          .select({
            page: notePages.page,
            width: notePages.width,
            height: notePages.height,
          })
          .from(notePages)
          .where(eq(notePages.noteId, note.id))
          .orderBy(asc(notePages.page))
      : [],
    paid && access.isAdmin && !mine
      ? db
          .select({ state: notePurchases.state })
          .from(notePurchases)
          .where(eq(notePurchases.noteId, note.id))
      : [],
    owners(),
  ]);
  const ownerAway = paid && !mine && away(note.roll);
  const count = (state: string) =>
    buyers.filter((buyer) => buyer.state === state).length;
  return {
    id: note.id,
    title: note.title,
    topics: note.topics,
    about: note.about,
    state: note.state,
    driveUrl: note.driveUrl,
    price: note.price,
    // Buyers need it to pay. Nobody should, while the owner can't answer.
    payTo: ownerAway ? null : note.payTo,
    ownerAway,
    /** For the administrator, before they delete it. */
    buyers: { paid: count("paid"), waiting: count("waiting") },
    course,
    owner: person(note.roll),
    links: links.map(({ slideId, bookId, ...link }) => ({
      ...link,
      kind: slideId
        ? ("slide" as const)
        : bookId
          ? ("book" as const)
          : ("link" as const),
      id: slideId ?? bookId,
    })),
    pages,
    mine,
    full,
    admin: access.isAdmin,
    purchase: purchase && {
      state: purchase.state,
      reference: purchase.reference,
    },
  };
}
export type NoteView = NonNullable<Awaited<ReturnType<typeof loadNote>>>;

/** One encrypted page, only for someone who may see it. */
export async function lockedPage(
  access: ScheduleAccess,
  id: string,
  page: number,
) {
  const found = await noteAccess(access, id);
  if (!found || (page !== 1 && !found.full)) return null;
  const [row] = await getScheduleDb()
    .select({ data: notePages.data })
    .from(notePages)
    .where(and(eq(notePages.noteId, id), eq(notePages.page, page)));
  return row?.data ?? null;
}

/** Slides and books of a course that this student can already open. */
export async function courseFiles(access: ScheduleAccess, code: string) {
  const series = access.series.map((row) => row.code);
  if (!series.length) return { slides: [], books: [] };
  const db = getScheduleDb();
  const here = db
    .select({ id: courses.id })
    .from(courses)
    .innerJoin(semesters, eq(semesters.id, courses.semesterId))
    .where(
      and(
        eq(courses.code, code),
        inArray(semesters.seriesCode, series),
        ne(semesters.state, "draft"),
      ),
    );
  const [slides, books] = await Promise.all([
    db
      .select({ id: lectureSlides.id, title: lectureSlides.title })
      .from(lectureSlides)
      .where(inArray(lectureSlides.courseId, here))
      .orderBy(asc(lectureSlides.sortOrder), asc(lectureSlides.title)),
    db
      .select({ id: courseBooks.id, title: courseBooks.title })
      .from(courseBooks)
      .where(inArray(courseBooks.courseId, here))
      .orderBy(asc(courseBooks.title)),
  ]);
  return { slides, books };
}

/** Payments the bell should mention: to check, or just answered. */
export async function purchaseNews(roll: string, since: Date) {
  return getScheduleDb()
    .select({
      noteId: notes.id,
      title: notes.title,
      owner: notes.roll,
      buyer: notePurchases.roll,
      price: notePurchases.price,
      reference: notePurchases.reference,
      state: notePurchases.state,
      at: sql<string>`coalesce(${notePurchases.decidedAt}, ${notePurchases.createdAt})`,
    })
    .from(notePurchases)
    .innerJoin(notes, eq(notes.id, notePurchases.noteId))
    .where(
      and(
        sql`coalesce(${notePurchases.decidedAt}, ${notePurchases.createdAt}) > ${since.toISOString()}::timestamptz`,
        or(
          and(eq(notes.roll, roll), eq(notePurchases.state, "waiting")),
          and(eq(notePurchases.roll, roll), ne(notePurchases.state, "waiting")),
        ),
      ),
    );
}
export type PurchaseNews = Awaited<ReturnType<typeof purchaseNews>>[number];
