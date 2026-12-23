"use server";

import { revalidatePath } from "next/cache";
import { getScheduleDb } from "@/db";
import { staff } from "@/db/schema";
import { getScheduleAccess } from "@/lib/schedule/access";

export async function addStaff(_previous: string, form: FormData) {
  const access = await getScheduleAccess();
  const canManage = !!access?.isAdmin || (access?.repSeries.length ?? 0) > 0;
  if (!canManage)
    return "Only administrators or class representatives can add staff.";
  const name = String(form.get("name") ?? "").trim();
  if (!name) return "Enter a name.";
  if (name.length > 160) return "Name must be 160 characters or fewer.";
  const role = String(form.get("role") ?? "").trim() || null;
  const contact = String(form.get("contact") ?? "").trim() || null;
  if ((role?.length ?? 0) > 120 || (contact?.length ?? 0) > 160)
    return "Shorten the role or contact information.";
  try {
    await getScheduleDb().insert(staff).values({ name, role, contact });
  } catch {
    return "Could not add staff. Please try again.";
  }
  revalidatePath("/dashboard/family/staff");
  return "Staff member added.";
}
