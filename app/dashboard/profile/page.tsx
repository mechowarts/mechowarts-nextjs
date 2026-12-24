import { requireStudent, getStudentSession } from "@/lib/student-session";
import { studentRoll } from "@/lib/student-directory";
import { getProfileFieldRows } from "@/lib/student-profile-data";
import {
  PROFILE_FIELD_KEYS,
  isProfileFieldKey,
  isProfileVisibility,
  type ProfileFieldKey,
  type ProfileVisibility,
} from "@/lib/student-profile";
import StudentProfileForm from "@/components/student-profile-form";

export const metadata = { title: "My profile | Mechowarts" };

export default async function ProfilePage() {
  await requireStudent();
  const session = await getStudentSession();
  if (!session?.allowed || session.pendingApproval || !session.profile)
    return null;
  const roll = studentRoll(session.profile);
  const rows = await getProfileFieldRows(roll);
  const audience = rows.find((r) => r.fieldKey === "profile")?.visibility;
  const initial = {} as Record<
    ProfileFieldKey,
    { value: string | null; visibility: ProfileVisibility }
  >;
  for (const key of PROFILE_FIELD_KEYS) {
    initial[key] = { value: null, visibility: "private" };
  }

  for (const row of rows) {
    if (!isProfileFieldKey(row.fieldKey)) continue;
    initial[row.fieldKey] = {
      value: row.value,
      visibility: isProfileVisibility(row.visibility)
        ? row.visibility
        : "private",
    };
  }
  return (
    <StudentProfileForm
      key={roll}
      name={session.profile.fullName}
      photo={session.profile.imageUrl ?? undefined}
      roll={roll}
      audience={isProfileVisibility(audience) ? audience : "private"}
      initial={initial}
    />
  );
}
