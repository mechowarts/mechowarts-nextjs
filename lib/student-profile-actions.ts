"use server";
import { revalidatePath } from "next/cache";
import { sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { studentProfileFields } from "@/db/schema";
import { getStudentSession } from "@/lib/student-session";
import { studentRoll } from "@/lib/student-directory";
import { guestMode, NOT_FOR_GUESTS } from "@/lib/guest-rules";
import {
  PROFILE_FIELD_KEYS,
  PROFILE_SAVED,
  isProfileVisibility,
} from "./student-profile";

export async function saveStudentProfile(_previous: string, form: FormData) {
  if (guestMode()) return NOT_FOR_GUESTS;
  const session = await getStudentSession();
  if (!session?.allowed || session.pendingApproval || !session.profile)
    return "An approved student account is required.";
  const roll = studentRoll(session.profile);
  if (form.get("roll") !== roll)
    return "Your account changed. Reload your profile.";
  const rows: (typeof studentProfileFields.$inferInsert)[] = [];
  for (const fieldKey of ["profile", ...PROFILE_FIELD_KEYS]) {
    const visibility = form.get("audience-" + fieldKey);
    const raw = fieldKey === "profile" ? "" : form.get(fieldKey);
    if (
      !isProfileVisibility(visibility) ||
      typeof raw !== "string" ||
      raw.length > 160
    )
      return "Check your entries and visibility settings.";
    rows.push({ roll, fieldKey, visibility, value: raw.trim() || null });
  }
  try {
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
