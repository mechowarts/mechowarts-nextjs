import "server-only";

import { currentUser } from "@clerk/nextjs/server";
import { asc, eq, inArray } from "drizzle-orm";
import { cache } from "react";

import { getScheduleDb } from "@/db";
import { series, seriesRepresentatives } from "@/db/schema";
import { STUDENT_EMAIL_REGEX } from "@/lib/student-session";

import { isScheduleAdminEmail, seriesLabel } from "./config";
import type { SeriesOption } from "./types";

export interface ScheduleAccess {
  userId: string;
  email: string;
  isAdmin: boolean;
  ownSeries: string;
  ownSeriesConfigured: boolean;
  series: SeriesOption[];
  repSeries: string[];
  editableSeries: string[];
  configuredSeriesCodes: string[];
}

export const getScheduleAccess = cache(
  async (): Promise<ScheduleAccess | null> => {
    const user = await currentUser();
    if (!user) return null;
    const primaryEmail = user.primaryEmailAddress;
    const rawEmail = primaryEmail?.emailAddress;
    if (
      !rawEmail ||
      primaryEmail?.verification?.status !== "verified" ||
      !STUDENT_EMAIL_REGEX.test(rawEmail)
    ) {
      return null;
    }

    const email = rawEmail.toLowerCase();
    const isAdmin = isScheduleAdminEmail(email);
    const ownSeries = email.slice(0, 2);
    const db = getScheduleDb();

    const [allSeries, repRows] = await Promise.all([
      db.select().from(series).orderBy(asc(series.code)),
      db
        .select()
        .from(seriesRepresentatives)
        .where(eq(seriesRepresentatives.clerkUserId, user.id)),
    ]);

    const configuredSeriesCodes = allSeries.map((row) => row.code);
    const configuredSet = new Set(configuredSeriesCodes);
    const repSeries = repRows
      .map((row) => row.seriesCode)
      .filter((code) => configuredSet.has(code));
    const editableSeries = isAdmin ? [...configuredSeriesCodes] : repSeries;

    let availableCodes: string[];
    if (isAdmin) {
      availableCodes = [...configuredSeriesCodes];
    } else {
      const set = new Set<string>();
      if (configuredSet.has(ownSeries)) set.add(ownSeries);
      for (const code of repSeries) set.add(code);
      availableCodes = configuredSeriesCodes.filter((code) => set.has(code));
    }

    const seriesOptions: SeriesOption[] = allSeries
      .filter((row) => availableCodes.includes(row.code))
      .map((row) => ({ code: row.code, label: seriesLabel(row.code) }));

    return {
      userId: user.id,
      email,
      isAdmin,
      ownSeries,
      ownSeriesConfigured: configuredSet.has(ownSeries),
      series: seriesOptions,
      repSeries,
      editableSeries,
      configuredSeriesCodes,
    };
  },
);

export function canEditSeries(access: ScheduleAccess, seriesCode: string) {
  return access.isAdmin || access.editableSeries.includes(seriesCode);
}

export function canReadSeries(access: ScheduleAccess, seriesCode: string) {
  return access.series.some((option) => option.code === seriesCode);
}

export async function listAllSeries() {
  const db = getScheduleDb();
  return db.select().from(series).orderBy(asc(series.code));
}

export async function listSeriesWithRepresentatives(seriesCodes?: string[]) {
  const db = getScheduleDb();
  const rows = seriesCodes
    ? await db
        .select()
        .from(seriesRepresentatives)
        .where(inArray(seriesRepresentatives.seriesCode, seriesCodes))
    : await db.select().from(seriesRepresentatives);
  return rows;
}
