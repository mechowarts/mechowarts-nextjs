"use server";
import { and, count, eq, gte, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import { tutorBids, tutorLessons, tutorRequests } from "@/db/schema";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { topicNames } from "@/lib/schedule/curriculum";
import { todayInDhaka } from "@/lib/schedule/dates";
import { ActionError, runAction } from "@/lib/schedule/run-action";
import { giveBackAll, spendBid, type Tx } from "./balance";
import {
  bidInput,
  dateIssue,
  requestInput,
  tutoringOn,
  type BidInput,
  type RequestInput,
} from "./rules";
import { mayTeach, MOST_OPEN } from "./words";

const GONE = "This request is no longer here.";
const CHANGED = "This request has changed. Reload the page and look again.";

const tutoringAction = <T>(
  fn: (access: ScheduleAccess, roll: string) => Promise<T>,
) =>
  runAction((access) => {
    if (!tutoringOn()) throw new ActionError("Tutoring is not open yet.");
    return fn(access, access.studentId.slice(8));
  });

function checked<T>(schema: z.ZodType<T>, input: unknown) {
  const read = schema.safeParse(input);
  if (!read.success) throw new ActionError(read.error.issues[0].message);
  return read.data;
}

/** Reads an open request and holds it, so it can't change meanwhile. */
async function holdOpen(tx: Tx, id: string, strength: "update" | "share") {
  if (!z.uuid().safeParse(id).success) throw new ActionError(GONE);
  const [request] = await tx
    .select()
    .from(tutorRequests)
    .where(eq(tutorRequests.id, id))
    .for(strength);
  if (!request) throw new ActionError(GONE);
  if (request.state === "chosen")
    throw new ActionError("A tutor was already chosen for this request.", true);
  if (request.state === "closed")
    throw new ActionError("This request is closed.", true);
  if (request.until < todayInDhaka())
    throw new ActionError("The last day for this request has passed.", true);
  return request;
}

async function holdOwn(tx: Tx, id: string, roll: string) {
  const request = await holdOpen(tx, id, "update");
  if (request.roll !== roll) throw new ActionError(GONE);
  return request;
}

/** What a request for this course can be about. */
export async function courseTopics(code: string) {
  return tutoringAction(() => topicNames(String(code)));
}

export async function saveRequest(input: {
  id?: string;
  version?: number;
  request: RequestInput;
}) {
  return tutoringAction(async (_, roll) => {
    const { course, ...request } = checked(requestInput, input.request);
    const today = todayInDhaka();
    const issue = dateIssue(request.until, today);
    if (issue) throw new ActionError(issue);
    const topics = await topicNames(course);
    if (!request.topics.every((topic) => topics.includes(topic)))
      throw new ActionError("Choose topics of this course.");
    const values = { ...request, courseCode: course };
    await getScheduleDb().transaction(async (tx) => {
      if (input.id) {
        const current = await holdOwn(tx, input.id, roll);
        if (current.version !== input.version)
          throw new ActionError(CHANGED, true);
        const [bid] = await tx
          .select({ roll: tutorBids.roll })
          .from(tutorBids)
          .where(eq(tutorBids.requestId, current.id))
          .limit(1);
        if (bid)
          throw new ActionError(
            "A tutor has already bid on this, so it can’t change. You can close it and write a new one.",
          );
        await tx
          .update(tutorRequests)
          .set({
            ...values,
            updatedAt: new Date(),
            version: current.version + 1,
          })
          .where(eq(tutorRequests.id, current.id));
        return;
      }
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtext(${"requests:" + roll}))`,
      );
      const [open] = await tx
        .select({ count: count() })
        .from(tutorRequests)
        .where(
          and(
            eq(tutorRequests.roll, roll),
            eq(tutorRequests.state, "open"),
            gte(tutorRequests.until, today),
          ),
        );
      if (open.count >= MOST_OPEN)
        throw new ActionError(
          `You can have ${MOST_OPEN} open requests. Close one first.`,
        );
      await tx.insert(tutorRequests).values({ ...values, roll });
    });
    return undefined;
  });
}

/** Closes it without a tutor. Everyone who bid gets their bid back. */
export async function closeRequest(id: string) {
  return tutoringAction(async (_, roll) => {
    await getScheduleDb().transaction(async (tx) => {
      const request = await holdOwn(tx, id, roll);
      await giveBackAll(tx, request.id);
      await tx
        .update(tutorRequests)
        .set({
          state: "closed",
          updatedAt: new Date(),
          version: request.version + 1,
        })
        .where(eq(tutorRequests.id, request.id));
    });
    return undefined;
  });
}

/** Makes or changes this tutor's bid. Only the first one uses a bid. */
export async function saveBid(input: {
  id: string;
  version: number;
  bid: BidInput;
}) {
  return tutoringAction(async (access, roll) => {
    const bid = checked(bidInput, input.bid);
    await getScheduleDb().transaction(async (tx) => {
      const request = await holdOpen(tx, input.id, "share");
      if (!mayTeach(access.ownSeries, request.roll))
        throw new ActionError(GONE);
      if (request.roll === roll)
        throw new ActionError("You can’t bid on your own request.");
      if (request.version !== input.version)
        throw new ActionError(CHANGED, true);
      if (!(await spendBid(tx, roll, request.id)))
        throw new ActionError("You have no bids left.");
      await tx
        .insert(tutorBids)
        .values({ ...bid, requestId: request.id, roll })
        .onConflictDoUpdate({
          target: [tutorBids.requestId, tutorBids.roll],
          set: bid,
        });
    });
    return undefined;
  });
}

export async function withdrawBid(id: string) {
  return tutoringAction(async (_, roll) => {
    await getScheduleDb().transaction(async (tx) => {
      const request = await holdOpen(tx, id, "share");
      await tx
        .delete(tutorBids)
        .where(
          and(eq(tutorBids.requestId, request.id), eq(tutorBids.roll, roll)),
        );
    });
    return undefined;
  });
}

/** Agrees on one bid, exactly as the student saw it. */
export async function chooseBid(input: {
  id: string;
  tutor: string;
  price: number;
  minutes: number;
}) {
  return tutoringAction(async (_, roll) => {
    await getScheduleDb().transaction(async (tx) => {
      const request = await holdOwn(tx, input.id, roll);
      const [bid] = await tx
        .select()
        .from(tutorBids)
        .where(
          and(
            eq(tutorBids.requestId, request.id),
            eq(tutorBids.roll, String(input.tutor)),
            ne(tutorBids.roll, roll),
          ),
        );
      if (!bid)
        throw new ActionError("This tutor has withdrawn their bid.", true);
      if (bid.price !== input.price || bid.minutes !== input.minutes)
        throw new ActionError(
          "This tutor has changed their bid. Reload the page to see it.",
          true,
        );
      await tx.insert(tutorLessons).values({
        requestId: request.id,
        student: roll,
        tutor: bid.roll,
        price: bid.price,
        minutes: bid.minutes,
      });
      await tx
        .update(tutorRequests)
        .set({
          state: "chosen",
          updatedAt: new Date(),
          version: request.version + 1,
        })
        .where(eq(tutorRequests.id, request.id));
    });
    return undefined;
  });
}
