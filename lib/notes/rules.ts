import { z } from "zod";
import { englishDigits, mobileNumber } from "@/lib/phone";
import {
  fullAddress,
  HIGHEST_NOTE_PRICE,
  LOWEST_NOTE_PRICE,
  MOST_LINKS,
  noteDriveUrl,
} from "./words";

const details = {
  title: z
    .string()
    .trim()
    .min(3, "Give your notes a title.")
    .max(120, "Use at most 120 letters for the title."),
  course: z.string("Choose a course.").min(1, "Choose a course.").max(24),
  topics: z.array(z.string().max(500)).max(100),
  about: z
    .string()
    .trim()
    .max(1000, "Use at most 1,000 letters to describe your notes.")
    .transform((text) => text || null),
  links: z
    .array(
      z.discriminatedUnion("kind", [
        z.object({ kind: z.literal("slide"), id: z.uuid() }),
        z.object({ kind: z.literal("book"), id: z.uuid() }),
        z.object({
          kind: z.literal("link"),
          title: z
            .string()
            .trim()
            .min(1, "Give each link a title.")
            .max(160, "Use at most 160 letters for a link’s title."),
          url: z
            .string()
            .trim()
            .max(2048, "That link is too long.")
            .transform(fullAddress)
            .refine((url) => {
              if (!URL.canParse(url)) return false;
              const { protocol, hostname } = new URL(url);
              return protocol === "https:" && hostname.includes(".");
            }, "Links must start with https://"),
        }),
      ]),
    )
    .max(60, "Choose fewer slides and books.")
    .refine(
      (links) =>
        links.filter((link) => link.kind === "link").length <= MOST_LINKS,
      `Add at most ${MOST_LINKS} links.`,
    ),
};

export const noteInput = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("free"),
    ...details,
    driveUrl: z.string().transform((url, ctx) => {
      const tidy = noteDriveUrl(url);
      if (tidy) return tidy;
      ctx.addIssue({
        code: "custom",
        message: "Paste a Google Drive link to a file or a folder.",
      });
      return z.NEVER;
    }),
  }),
  z.object({
    kind: z.literal("paid"),
    ...details,
    price: z
      .int("Write a whole number of taka.")
      .min(LOWEST_NOTE_PRICE, `The lowest price is ${LOWEST_NOTE_PRICE} taka.`)
      .max(
        HIGHEST_NOTE_PRICE,
        `The highest price is ${HIGHEST_NOTE_PRICE} taka.`,
      ),
    payTo: z
      .string()
      .transform((text) => mobileNumber(text) ?? "")
      .refine(Boolean, "Write your bKash number, such as 01712345678."),
  }),
]);
export type NoteInput = z.input<typeof noteInput>;

export const referenceInput = z
  .string()
  .transform((text) => englishDigits(text).replace(/\s/g, "").toUpperCase())
  .refine(
    (text) => /^[A-Z0-9]{8,12}$/.test(text),
    "Write the transaction ID from the bKash message, such as BLP4X7K2QM.",
  );
