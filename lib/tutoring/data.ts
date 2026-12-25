import "server-only";
import { and, asc, desc, eq, gte, ne, or, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  curriculum,
  tutorBids,
  tutorLessons,
  tutorRequests,
} from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { todayInDhaka } from "@/lib/schedule/dates";
import { studentDirectory } from "@/lib/student-directory";
import { bidsLeft } from "./balance";
import { mayTeach } from "./words";

const MOST = 100;

const fields = {
  id: tutorRequests.id,
  version: tutorRequests.version,
  roll: tutorRequests.roll,
  course: { code: curriculum.code, title: curriculum.title },
  topics: tutorRequests.topics,
  body: tutorRequests.body,
  requirements: tutorRequests.requirements,
  budget: tutorRequests.budget,
  place: tutorRequests.place,
  until: tutorRequests.until,
  state: tutorRequests.state,
  bids: sql<number>`(select count(*) from ${tutorBids} where ${tutorBids.requestId} = ${tutorRequests.id})`.mapWith(
    Number,
  ),
};

const find = () =>
  getScheduleDb()
    .select(fields)
    .from(tutorRequests)
    .innerJoin(curriculum, eq(curriculum.code, tutorRequests.courseCode));

/** Names and pictures. The roll stands in for a missing name. */
async function people() {
  const byRoll = new Map(
    (await studentDirectory()).people.map((person) => [person.roll, person]),
  );
  return (roll: string) => ({
    roll,
    name: byRoll.get(roll)?.name ?? roll,
    image: byRoll.get(roll)?.image ?? null,
  });
}

/** Open requests this student may teach, with their own bid on each. */
export async function loadWall(access: ScheduleAccess) {
  const roll = access.studentId.slice(8);
  const [rows, bids, left, person] = await Promise.all([
    find()
      .where(
        and(
          eq(tutorRequests.state, "open"),
          gte(tutorRequests.until, todayInDhaka()),
          ne(tutorRequests.roll, roll),
          access.isAdmin
            ? undefined
            : gte(sql`left(${tutorRequests.roll}, 2)`, access.ownSeries),
        ),
      )
      .orderBy(desc(tutorRequests.createdAt))
      .limit(MOST),
    getScheduleDb().select().from(tutorBids).where(eq(tutorBids.roll, roll)),
    bidsLeft(getScheduleDb(), roll),
    people(),
  ]);
  return {
    left,
    requests: rows.map((row) => {
      const own = bids.find((bid) => bid.requestId === row.id);
      return {
        ...row,
        student: person(row.roll),
        // The administrator sees every request, but teaches like anyone else.
        mayBid: mayTeach(access.ownSeries, row.roll),
        own: own && {
          price: own.price,
          minutes: own.minutes,
          message: own.message,
        },
      };
    }),
  };
}
export type WallRequest = Awaited<
  ReturnType<typeof loadWall>
>["requests"][number];

/** This student's requests with every bid, their own bids, and lessons. */
export async function loadYours(access: ScheduleAccess) {
  const roll = access.studentId.slice(8);
  const db = getScheduleDb();
  const today = todayInDhaka();
  const [rows, offers, placed, lessons, person] = await Promise.all([
    find()
      .where(eq(tutorRequests.roll, roll))
      .orderBy(desc(tutorRequests.createdAt))
      .limit(MOST),
    db
      .select({
        requestId: tutorBids.requestId,
        roll: tutorBids.roll,
        price: tutorBids.price,
        minutes: tutorBids.minutes,
        message: tutorBids.message,
      })
      .from(tutorBids)
      .innerJoin(tutorRequests, eq(tutorRequests.id, tutorBids.requestId))
      .where(and(eq(tutorRequests.roll, roll), eq(tutorRequests.state, "open")))
      .orderBy(asc(tutorBids.price), asc(tutorBids.createdAt)),
    db
      .select({
        id: tutorRequests.id,
        course: curriculum.title,
        price: tutorBids.price,
        minutes: tutorBids.minutes,
        until: tutorRequests.until,
        state: tutorRequests.state,
      })
      .from(tutorBids)
      .innerJoin(tutorRequests, eq(tutorRequests.id, tutorBids.requestId))
      .innerJoin(curriculum, eq(curriculum.code, tutorRequests.courseCode))
      .where(eq(tutorBids.roll, roll))
      .orderBy(desc(tutorBids.createdAt))
      .limit(MOST),
    db
      .select({
        id: tutorLessons.requestId,
        course: curriculum.title,
        topics: tutorRequests.topics,
        student: tutorLessons.student,
        tutor: tutorLessons.tutor,
        price: tutorLessons.price,
        minutes: tutorLessons.minutes,
      })
      .from(tutorLessons)
      .innerJoin(tutorRequests, eq(tutorRequests.id, tutorLessons.requestId))
      .innerJoin(curriculum, eq(curriculum.code, tutorRequests.courseCode))
      .where(or(eq(tutorLessons.student, roll), eq(tutorLessons.tutor, roll)))
      .orderBy(desc(tutorLessons.createdAt))
      .limit(MOST),
    people(),
  ]);
  const stateOf = <T extends { state: string; until: string }>(row: T) =>
    row.state === "open" && row.until < today
      ? ("expired" as const)
      : (row.state as "open" | "chosen" | "closed");
  const taught = new Set(
    lessons.filter((l) => l.tutor === roll).map((lesson) => lesson.id),
  );
  return {
    requests: rows
      .filter((row) => row.state !== "chosen")
      .map((row) => ({
        ...row,
        state: stateOf(row),
        offers: offers
          .filter((offer) => offer.requestId === row.id)
          .map(({ roll: tutor, price, minutes, message }) => ({
            tutor: person(tutor),
            price,
            minutes,
            message,
          })),
      })),
    // The ones that were chosen are lessons now.
    bids: placed
      .filter((bid) => !taught.has(bid.id))
      .map((bid) => ({ ...bid, state: stateOf(bid) })),
    lessons: lessons.map(({ student, tutor, ...lesson }) => ({
      ...lesson,
      teaching: tutor === roll,
      other: person(tutor === roll ? student : tutor),
    })),
  };
}
export type Yours = Awaited<ReturnType<typeof loadYours>>;
export type OwnRequest = Yours["requests"][number];
