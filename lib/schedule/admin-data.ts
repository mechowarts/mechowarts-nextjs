import "server-only";

import { and, asc, eq, inArray, notExists } from "drizzle-orm";

import { getScheduleDb } from "@/db";
import {
  championships,
  rollAccounts,
  semesters,
  series,
  seriesRepresentatives,
  studentRoles,
} from "@/db/schema";

import type { RoleAssignment } from "./types";

export async function getRoleAssignments(
  seriesCodes: string[],
): Promise<RoleAssignment[]> {
  return getScheduleDb()
    .select({
      roll: studentRoles.roll,
      seriesCode: studentRoles.seriesCode,
      role: studentRoles.role,
    })
    .from(studentRoles)
    .where(inArray(studentRoles.seriesCode, seriesCodes))
    .orderBy(
      asc(studentRoles.seriesCode),
      asc(studentRoles.role),
      asc(studentRoles.roll),
    );
}

/** Series with nothing in them. Only these can be deleted. */
export async function getEmptySeries() {
  const db = getScheduleDb();
  const rows = await db
    .select({ code: series.code })
    .from(series)
    .where(
      and(
        ...[
          semesters,
          rollAccounts,
          studentRoles,
          seriesRepresentatives,
          championships,
        ].map((table) =>
          notExists(
            db
              .select({ code: table.seriesCode })
              .from(table)
              .where(eq(table.seriesCode, series.code)),
          ),
        ),
      ),
    );
  return rows.map(({ code }) => code);
}
