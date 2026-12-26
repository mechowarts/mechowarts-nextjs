import { requireStudent, getStudentSession } from "@/lib/student-session";
import { studentRoll } from "@/lib/student-directory";
import { getProfileFieldRows } from "@/lib/student-profile-data";
import {
  PROFILE_FIELD_KEYS,
  isProfileFieldKey,
  isProfileVisibility,
  roleLines,
  type ProfileFieldKey,
  type ProfileVisibility,
} from "@/lib/student-profile";
import StudentProfileForm from "@/components/student-profile-form";
import ProfileSettings from "@/components/dashboard/profile-settings";
import PersonAvatar from "@/components/schedule/teacher-avatar";
import {
  getDashboardAccess,
  toggleDashboardEdit,
} from "@/lib/schedule/dashboard-access";
import { getScheduleAccess } from "@/lib/schedule/access";
import { awardBadges, loadBadges } from "@/lib/badges/data";
import { settleDue } from "@/lib/championship/settle";
import { clock } from "@/lib/clock";
import { loadXp } from "@/lib/xp/data";
import Badges from "./badges";
import Level from "./level";

export const metadata = { title: "My profile" };

export default async function ProfilePage() {
  await requireStudent();
  const session = await getStudentSession();
  if (!session?.allowed || session.pendingApproval || !session.profile)
    return null;
  const roll = studentRoll(session.profile);
  const now = clock();
  // Marks the championship first, because it brings XP and badges.
  await settleDue(roll.slice(0, 2), now);
  const [rows, access, dashboard, xp, badges] = await Promise.all([
    getProfileFieldRows(roll),
    getScheduleAccess(),
    getDashboardAccess(),
    loadXp(roll, now),
    awardBadges(roll, now).then(() => loadBadges(roll)),
  ]);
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
  const roles = access ? roleLines(access) : [];
  const { fullName, imageUrl, email, roll: rollAccount } = session.profile;
  return (
    // On phones the settings come last, so the details are reached first.
    <div className="mx-auto grid max-w-[70rem] gap-x-16 gap-y-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <div className="grid gap-8">
        <header className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
          <PersonAvatar
            size="xl"
            name={fullName}
            photo={imageUrl ?? undefined}
          />
          <div className="grid gap-1">
            <h1 className="text-title text-ink wrap-anywhere">{fullName}</h1>
            <p className="text-muted-foreground text-base tabular-nums">
              {roll} · {roll.slice(0, 2)} Series
            </p>
            {roles.map((role) => (
              <p key={role} className="text-ink text-base font-medium">
                {role}
              </p>
            ))}
            {email && (
              <p className="text-muted-foreground text-sm wrap-anywhere">
                {email}
              </p>
            )}
          </div>
        </header>
        <Level xp={xp} />
      </div>
      <div className="grid min-w-0 content-start gap-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <Badges badges={badges} />
        <StudentProfileForm
          key={roll}
          roll={roll}
          audience={isProfileVisibility(audience) ? audience : "private"}
          initial={initial}
        />
      </div>
      <ProfileSettings
        google={!rollAccount}
        editing={access?.isAdmin ? !!dashboard?.isAdmin : undefined}
        toggleEditing={toggleDashboardEdit}
      />
    </div>
  );
}
