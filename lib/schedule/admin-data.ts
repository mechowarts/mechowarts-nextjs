import "server-only";

import { asc, inArray } from "drizzle-orm";

import { getScheduleDb } from "@/db";
import { studentRoles } from "@/db/schema";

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
