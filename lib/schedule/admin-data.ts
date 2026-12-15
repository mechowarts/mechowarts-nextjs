import "server-only";

import { clerkClient } from "@clerk/nextjs/server";
import { asc } from "drizzle-orm";

import { getScheduleDb } from "@/db";
import { series, seriesRepresentatives } from "@/db/schema";

import type { AdminSeriesRow } from "./types";

export type { AdminSeriesRow };

export async function getAdminSeries(): Promise<AdminSeriesRow[]> {
  const db = getScheduleDb();
  const [seriesRows, repRows] = await Promise.all([
    db.select().from(series).orderBy(asc(series.code)),
    db.select().from(seriesRepresentatives),
  ]);

  const userIds = [...new Set(repRows.map((row) => row.clerkUserId))];
  const emailById = new Map<string, string | null>();
  if (userIds.length > 0) {
    try {
      const client = await clerkClient();
      const { data } = await client.users.getUserList({
        userId: userIds,
        limit: 100,
      });
      for (const user of data) {
        const primary =
          user.emailAddresses.find(
            (entry) => entry.id === user.primaryEmailAddressId,
          ) ?? user.emailAddresses[0];
        emailById.set(user.id, primary?.emailAddress ?? null);
      }
    } catch {
      for (const id of userIds) emailById.set(id, null);
    }
  }

  return seriesRows.map((row) => ({
    code: row.code,
    label: `${row.code} Series`,
    representatives: repRows
      .filter((rep) => rep.seriesCode === row.code)
      .map((rep) => ({
        clerkUserId: rep.clerkUserId,
        email: emailById.get(rep.clerkUserId) ?? null,
      })),
  }));
}
