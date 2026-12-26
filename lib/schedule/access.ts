import "server-only";

import { asc, eq } from "drizzle-orm";
import { cache } from "react";

import { getScheduleDb } from "@/db";
import { series, studentRoles } from "@/db/schema";
import { studentDataId } from "@/lib/student-data";
import { studentRoll } from "@/lib/student-directory";
import { whyNoAccess } from "@/lib/signed-out";
import { getStudentSession } from "@/lib/student-session";

import { isScheduleAdminEmail, seriesLabel } from "./config";
import type { SeriesOption } from "./types";

export interface ScheduleAccess {
  userId: string;
  studentId: string;
  email: string;
  isAdmin: boolean;
  /** The administrator while editing is off. They still read everything. */
  readsAll?: boolean;
  ownSeries: string;
  ownSeriesConfigured: boolean;
  series: SeriesOption[];
  repSeries: string[];
  editableSeries: string[];
  /** Series whose slides, books and topic progress this student can manage. */
  contentSeries: string[];
  configuredSeriesCodes: string[];
}

export const getScheduleAccess = cache(
  async (): Promise<ScheduleAccess | null> => {
    const session = await getStudentSession();
    if (!session?.allowed || !session.profile || session.pendingApproval)
      return null;
    const user = session.profile;
    const email = user.email.toLowerCase();
    const isAdmin = !user.roll && isScheduleAdminEmail(email);
    const roll = studentRoll(user);
    const ownSeries = roll.slice(0, 2);
    const db = getScheduleDb();

    const [allSeries, roleRows, studentId] = await Promise.all([
      db.select().from(series).orderBy(asc(series.code)),
      db.select().from(studentRoles).where(eq(studentRoles.roll, roll)),
      studentDataId(user),
    ]);

    const configuredSeriesCodes = allSeries.map((row) => row.code);
    const configuredSet = new Set(configuredSeriesCodes);
    const seriesWith = (role: "cr" | "cm") =>
      roleRows
        .filter((row) => row.role === role && configuredSet.has(row.seriesCode))
        .map((row) => row.seriesCode);
    const repSeries = seriesWith("cr");
    const editableSeries = isAdmin ? [...configuredSeriesCodes] : repSeries;
    const contentSeries = [
      ...new Set([...editableSeries, ...seriesWith("cm")]),
    ];

    let availableCodes: string[];
    if (isAdmin) {
      availableCodes = [...configuredSeriesCodes];
    } else {
      const set = new Set<string>();
      if (configuredSet.has(ownSeries)) set.add(ownSeries);
      for (const code of contentSeries) set.add(code);
      availableCodes = configuredSeriesCodes.filter((code) => set.has(code));
    }

    const seriesOptions: SeriesOption[] = allSeries
      .filter((row) => availableCodes.includes(row.code))
      .map((row) => ({ code: row.code, label: seriesLabel(row.code) }));

    return {
      userId: user.id,
      studentId,
      email,
      isAdmin,
      ownSeries,
      ownSeriesConfigured: configuredSet.has(ownSeries),
      series: seriesOptions,
      repSeries,
      editableSeries,
      contentSeries,
      configuredSeriesCodes,
    };
  },
);

/** What to tell somebody who has no access. */
export const noAccessReason = async () =>
  whyNoAccess(await getStudentSession());

export function canEditSeries(access: ScheduleAccess, seriesCode: string) {
  return access.isAdmin || access.editableSeries.includes(seriesCode);
}

export function canEditContent(access: ScheduleAccess, seriesCode: string) {
  return access.isAdmin || access.contentSeries.includes(seriesCode);
}

export function canReadSeries(access: ScheduleAccess, seriesCode: string) {
  return access.series.some((option) => option.code === seriesCode);
}

export async function listAllSeries() {
  const db = getScheduleDb();
  return db.select().from(series).orderBy(asc(series.code));
}
