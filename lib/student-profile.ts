import { ROLE_LABELS } from "@/constants";
import { contactLink } from "./contact-links";
import { listed } from "./schedule/names";

export const PROFILE_FIELD_KEYS = [
  "bloodGroup",
  "school",
  "college",
  "hometown",
  "whatsapp",
  "facebook",
] as const;

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const PROFILE_SAVED = "Profile saved.";

export type ProfileFieldKey = (typeof PROFILE_FIELD_KEYS)[number];

export const PROFILE_FIELDS: {
  key: ProfileFieldKey;
  label: string;
  placeholder: string;
}[] = [
  { key: "bloodGroup", label: "Blood group", placeholder: "Not set" },
  { key: "school", label: "School", placeholder: "RUET High School" },
  { key: "college", label: "College", placeholder: "Rajshahi College" },
  { key: "hometown", label: "Hometown", placeholder: "Dhaka" },
  { key: "whatsapp", label: "WhatsApp", placeholder: "01712345678" },
  { key: "facebook", label: "Facebook", placeholder: "facebook.com/..." },
];

export const PROFILE_VISIBILITIES = [
  "private",
  "series",
  "series_and_juniors",
  "public",
] as const;

export type ProfileVisibility = (typeof PROFILE_VISIBILITIES)[number];

/** What is wrong with a detail someone typed, or "" when it is fine. */
export function detailIssue(key: ProfileFieldKey, typed: string) {
  const value = typed.trim();
  if (!value) return "";
  if (key === "bloodGroup" && !BLOOD_GROUPS.includes(value))
    return "Choose one of the eight blood groups.";
  if (key === "whatsapp" && !contactLink(key, value))
    return "Write a phone number, such as 01712345678 or +880 1712 345678.";
  if (key === "facebook" && !contactLink(key, value))
    return "Write a facebook.com address or your Facebook user name.";
  return "";
}

export function isProfileFieldKey(value: unknown): value is ProfileFieldKey {
  return (
    typeof value === "string" &&
    (PROFILE_FIELD_KEYS as readonly string[]).includes(value)
  );
}

export function isProfileVisibility(
  value: unknown,
): value is ProfileVisibility {
  return (
    typeof value === "string" &&
    (PROFILE_VISIBILITIES as readonly string[]).includes(value)
  );
}

/**
 * A profile field is visible to the viewer when the viewer is the owner,
 * or when the field's visibility allows it:
 * - private: owner only
 * - series: owner and students in the same series
 * - series_and_juniors: owner, same series, and juniors (higher series codes)
 * - public: any verified student
 */
export function profileFieldVisible(
  viewerRoll: string | null,
  ownerRoll: string,
  visibility: ProfileVisibility,
): boolean {
  if (!viewerRoll || !isProfileVisibility(visibility)) return false;
  if (viewerRoll === ownerRoll) return true;
  if (visibility === "private") return false;
  if (visibility === "public") return true;

  const viewerSeries = viewerRoll.slice(0, 2);
  const ownerSeries = ownerRoll.slice(0, 2);
  if (visibility === "series") return viewerSeries === ownerSeries;
  return (
    viewerSeries === ownerSeries || Number(viewerSeries) > Number(ownerSeries)
  );
}

export const audienceLabels: Record<ProfileVisibility, string> = {
  private: "Only me",
  series: "My series",
  series_and_juniors: "Series and juniors",
  public: "Every student",
};
export type ProfileDetails = Record<
  ProfileFieldKey,
  { value: string | null; visibility: ProfileVisibility }
>;
export function visibleDetails(
  rows: { fieldKey: string; visibility: string; value: string | null }[],
  viewer: string | null,
  owner: string,
) {
  const audience = rows.find((r) => r.fieldKey === "profile")?.visibility;
  if (
    !isProfileVisibility(audience) ||
    audience === "private" ||
    !profileFieldVisible(viewer, owner, audience)
  )
    return null;
  return PROFILE_FIELDS.flatMap(({ key, label }) => {
    const field = rows.find((r) => r.fieldKey === key);
    if (
      !field?.value ||
      !isProfileVisibility(field.visibility) ||
      field.visibility === "private" ||
      !profileFieldVisible(viewer, owner, field.visibility)
    )
      return [];
    return [{ key, label, value: field.value }];
  });
}

/** What someone may manage, such as "Class representative, 24 Series". */
export function roleLines(access: {
  isAdmin: boolean;
  repSeries: string[];
  contentSeries: string[];
}) {
  if (access.isAdmin) return ["Administrator"];
  // A representative manages the content of the series too.
  const content = access.contentSeries.filter(
    (code) => !access.repSeries.includes(code),
  );
  return (
    [
      [ROLE_LABELS.cr, access.repSeries],
      [ROLE_LABELS.cm, content],
    ] as const
  ).flatMap(([label, codes]) =>
    codes.length ? `${label}, ${listed(codes)} Series` : [],
  );
}
