import { ordinal, tierName } from "@/lib/leagues/rules";

/** What the student's place means for them, in one sentence. */
export function outlook({
  own,
  tier,
  upFrom,
  safeFrom,
}: {
  own?: { xp: number; move: -1 | 0 | 1 };
  tier: number;
  upFrom?: number;
  safeFrom?: number;
}) {
  if (!own) return "Finish a focus session to join this week’s table.";
  if (own.move > 0)
    return `Stay there and you move up to ${tierName(tier + 1)} on Saturday.`;
  if (own.move < 0 && safeFrom !== undefined)
    return `${safeFrom - own.xp} more XP keeps you in ${tierName(tier)}.`;
  if (upFrom !== undefined)
    return `${upFrom - own.xp} more XP puts you in line for ${tierName(tier + 1)}.`;
  return "This is the highest league. Stay out of the bottom fifth to keep it.";
}

/** How the week that ended on Friday went. */
export function lastWeek({
  place,
  tier,
  nextTier,
}: {
  place: number;
  tier: number;
  nextTier: number;
}) {
  const next =
    nextTier === tier
      ? "stayed there"
      : `moved ${nextTier > tier ? "up" : "down"} to ${tierName(nextTier)}`;
  return `Last week you came ${ordinal(place)} in ${tierName(tier)} and ${next}.`;
}
