/** Lowest first. A student's tier is the position in this list, from 1. */
export const TIERS = ["Aluminium", "Steel", "Titanium"] as const;
export const tierName = (tier: number) => TIERS[tier - 1];

/** Below this many active students, nobody moves down. */
const SMALLEST_TO_DROP = 5;

export type Score = { roll: string; xp: number };
export type Ranked<T extends Score = Score> = T & { place: number };

/** 1st, 2nd, 3rd, 4th */
export function ordinal(place: number) {
  const last = place % 10;
  const teen = place % 100 > 10 && place % 100 < 14;
  const ending = teen ? "th" : (["th", "st", "nd", "rd"][last] ?? "th");
  return place + ending;
}

/** Highest XP first. Equal XP shares a place. */
export function rank<T extends Score>(scores: T[]): Ranked<T>[] {
  const sorted = scores.toSorted(
    (a, b) => b.xp - a.xp || a.roll.localeCompare(b.roll),
  );
  return sorted.map((row) => ({
    ...row,
    place: sorted.findIndex((other) => other.xp === row.xp) + 1,
  }));
}

/**
 * One league for one week: who moves up, who moves down, and the XP that is
 * enough for each. Only students who earned something belong in `scores`.
 */
export function standings(scores: Score[], tier: number) {
  const ranked = rank(scores);
  const count = ranked.length;
  // Everyone tied on the line moves up, and nobody tied on it moves down.
  const upFrom =
    tier < TIERS.length && count
      ? ranked[Math.ceil(count / 5) - 1].xp
      : undefined;
  const safeFrom =
    tier > 1 && count >= SMALLEST_TO_DROP
      ? ranked[count - Math.floor(count / 5) - 1].xp
      : undefined;
  const rows = ranked.map((row) => {
    const move: -1 | 0 | 1 =
      upFrom !== undefined && row.xp >= upFrom
        ? 1
        : safeFrom !== undefined && row.xp < safeFrom
          ? -1
          : 0;
    return { ...row, move };
  });
  return { rows, upFrom, safeFrom };
}

/**
 * Closes finished weeks, oldest first, so each one starts from where the last
 * one left everybody. `tiers` is where they stood before the first of them.
 */
export function closeWeeks(
  weeks: Map<string, Map<string, number>>,
  tiers: Map<string, number>,
) {
  const now = new Map(tiers);
  return [...weeks.keys()].sort().flatMap((week) => {
    const scores = [...weeks.get(week)!].map(([roll, xp]) => ({
      roll,
      xp,
      tier: now.get(roll) ?? 1,
    }));
    return TIERS.flatMap((_, i) => {
      const tier = i + 1;
      const { rows } = standings(
        scores.filter((score) => score.tier === tier),
        tier,
      );
      return rows.map(({ roll, xp, place, move }) => {
        now.set(roll, tier + move);
        return { roll, week, tier, xp, place, nextTier: tier + move };
      });
    });
  });
}
