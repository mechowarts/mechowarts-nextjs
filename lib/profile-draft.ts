import {
  isProfileFieldKey,
  isProfileVisibility,
  type ProfileDetails,
  type ProfileVisibility,
} from "./student-profile";

/** The parts of the profile form someone changed and has not saved yet. */
export type ProfileDraft = {
  scope?: ProfileVisibility;
  details?: Partial<ProfileDetails>;
};

const key = (roll: string) => "mechowarts:profile:" + roll;

/** Kept until the tab closes, and the form warns before that. */
export function readProfileDraft(roll: string): ProfileDraft {
  try {
    const kept = JSON.parse(sessionStorage.getItem(key(roll)) ?? "{}");
    const details: Partial<ProfileDetails> = {};
    for (const [field, detail] of Object.entries(kept.details ?? {})) {
      const { value, visibility } = detail as Record<string, unknown>;
      if (
        isProfileFieldKey(field) &&
        typeof value === "string" &&
        isProfileVisibility(visibility)
      )
        details[field] = { value, visibility };
    }
    return {
      scope: isProfileVisibility(kept.scope) ? kept.scope : undefined,
      details,
    };
  } catch {
    return {};
  }
}

/** Takes the draft as text, and false once there is nothing unsaved. */
export function keepProfileDraft(roll: string, draft: string | false) {
  try {
    if (draft) sessionStorage.setItem(key(roll), draft);
    else sessionStorage.removeItem(key(roll));
  } catch {
    // Private windows can refuse. The warning on closing still works.
  }
}
