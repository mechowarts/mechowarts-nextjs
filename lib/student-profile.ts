export const PROFILE_FIELD_KEYS = [
  "bloodGroup",
  "school",
  "college",
  "hometown",
  "whatsapp",
  "facebook",
] as const;

export const PROFILE_SAVED = "Profile saved.";

export type ProfileFieldKey = (typeof PROFILE_FIELD_KEYS)[number];

export const PROFILE_FIELDS: {
  key: ProfileFieldKey;
  label: string;
  placeholder: string;
}[] = [
  { key: "bloodGroup", label: "Blood group", placeholder: "A+" },
  { key: "school", label: "School", placeholder: "RUET High School" },
  { key: "college", label: "College", placeholder: "Rajshahi College" },
  { key: "hometown", label: "Hometown", placeholder: "Dhaka" },
  { key: "whatsapp", label: "WhatsApp", placeholder: "+880 ..." },
  { key: "facebook", label: "Facebook", placeholder: "facebook.com/..." },
];

export const PROFILE_VISIBILITIES = [
  "private",
  "series",
  "series_and_juniors",
  "public",
] as const;

export type ProfileVisibility = (typeof PROFILE_VISIBILITIES)[number];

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
  series_and_juniors: "My series and juniors",
  public: "All verified students",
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
