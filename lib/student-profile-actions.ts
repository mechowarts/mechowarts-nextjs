"use server";
import { revalidatePath } from "next/cache";
import { sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { studentProfileFields } from "@/db/schema";
import { whyNoAccess } from "@/lib/signed-out";
import { getStudentSession } from "@/lib/student-session";
import { studentRoll } from "@/lib/student-directory";
import { guestMode, NOT_FOR_GUESTS } from "@/lib/guest-rules";
import {
  PROFILE_FIELD_KEYS,
  PROFILE_SAVED,
  detailIssue,
  isProfileVisibility,
} from "./student-profile";
import { getProfileFieldRows } from "./student-profile-data";

export async function saveStudentProfile(_previous: string, form: FormData) {
  if (guestMode()) return NOT_FOR_GUESTS;
  const session = await getStudentSession();
  if (!session?.allowed || session.pendingApproval || !session.profile)
    return whyNoAccess(session);
  const roll = studentRoll(session.profile);
  if (form.get("roll") !== roll)
    return "Someone else is signed in now. Load the page again.";
  try {
    const saved = new Map(
      (await getProfileFieldRows(roll)).map((row) => [row.fieldKey, row.value]),
    );
    const rows: (typeof studentProfileFields.$inferInsert)[] = [];
    for (const fieldKey of ["profile", ...PROFILE_FIELD_KEYS] as const) {
      const visibility = form.get("audience-" + fieldKey);
      const raw = fieldKey === "profile" ? "" : form.get(fieldKey);
      if (
        !isProfileVisibility(visibility) ||
        typeof raw !== "string" ||
        raw.length > 160
      )
        return "Check your entries and visibility settings.";
      // What was saved before these checks may stay as it is.
      const issue =
        fieldKey !== "profile" &&
        raw.trim() !== (saved.get(fieldKey) ?? "") &&
        detailIssue(fieldKey, raw);
      if (issue) return issue;
      rows.push({ roll, fieldKey, visibility, value: raw.trim() || null });
    }
    await getScheduleDb()
      .insert(studentProfileFields)
      .values(rows)
      .onConflictDoUpdate({
        target: [studentProfileFields.roll, studentProfileFields.fieldKey],
        set: {
          value: sql`excluded.value`,
          visibility: sql`excluded.visibility`,
          updatedAt: sql`now()`,
        },
      });
  } catch {
    return "Could not save your profile. Please try again.";
  }
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/family/students");
  return PROFILE_SAVED;
}
