import { z } from "zod";
import { addDays, isDateString } from "@/lib/schedule/dates";
import {
  HIGHEST_PRICE,
  LENGTHS,
  LOWEST_PRICE,
  MOST_DAYS,
  MOST_TOPICS,
} from "./words";

/** The whole feature stays hidden until this is on. Read on the server only. */
export const tutoringOn = () => process.env.TUTORING === "on";

const price = z
  .int(
    `Write a whole number of taka, from ${LOWEST_PRICE} to ${HIGHEST_PRICE}.`,
  )
  .min(LOWEST_PRICE, `The lowest price is ${LOWEST_PRICE} taka.`)
  .max(HIGHEST_PRICE, `The highest price is ${HIGHEST_PRICE} taka.`);

export const requestInput = z.object({
  course: z.string("Choose a course.").min(1, "Choose a course.").max(24),
  topics: z
    .array(z.string().max(500))
    .max(MOST_TOPICS, `Choose at most ${MOST_TOPICS} topics.`),
  body: z
    .string()
    .trim()
    .min(10, "Say a little more about what you need.")
    .max(1000, "Use at most 1,000 letters for what you need."),
  requirements: z
    .string()
    .trim()
    .max(500, "Use at most 500 letters for your requirements.")
    .transform((text) => text || null),
  budget: price.nullable(),
  place: z.enum(["online", "person", "either"], "Choose where."),
  until: z.string().refine(isDateString, "Choose the last day for bids."),
});
export type RequestInput = z.input<typeof requestInput>;

export function dateIssue(until: string, today: string) {
  if (until < today) return "The last day for bids has already passed.";
  if (until > addDays(today, MOST_DAYS))
    return `Choose a last day within ${MOST_DAYS} days.`;
}

export const bidInput = z.object({
  price,
  minutes: z
    .int("Choose how long the lesson is.")
    .refine((n) => LENGTHS.includes(n), "Choose how long the lesson is."),
  message: z
    .string()
    .trim()
    .min(10, "Say a little about how you would teach it.")
    .max(500, "Use at most 500 letters for your message."),
});
export type BidInput = z.input<typeof bidInput>;
