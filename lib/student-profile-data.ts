import "server-only";

import { asc, eq, inArray } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { staff, studentProfileFields } from "@/db/schema";

export type ProfileFieldRow = {
  roll: string;
  fieldKey: string;
  value: string | null;
  visibility: string;
};

export async function getProfileFieldRows(
  roll: string,
): Promise<ProfileFieldRow[]> {
  const db = getScheduleDb();
  return db
    .select()
    .from(studentProfileFields)
    .where(eq(studentProfileFields.roll, roll));
}

export async function directoryRows() {
  return getScheduleDb()
    .select()
    .from(studentProfileFields)
    .where(
      inArray(studentProfileFields.visibility, [
        "public",
        "series",
        "series_and_juniors",
      ]),
    );
}
export async function getStaffRows() {
  const db = getScheduleDb();
  return db.select().from(staff).orderBy(asc(staff.name));
}
