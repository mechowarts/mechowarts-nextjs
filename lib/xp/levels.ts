/** Focus minutes that still earn XP in one day. The view `xp_daily` agrees. */
export const FOCUS_XP_LIMIT = 120;

export const focusXp = (minutes: number) => Math.min(FOCUS_XP_LIMIT, minutes);

/** Each level takes 100 XP more than the one before it. */
const levelStart = (level: number) => 50 * level * (level - 1);

export const levelOf = (total: number) =>
  Math.floor((1 + Math.sqrt(1 + total / 12.5)) / 2);

export function levelProgress(total: number) {
  const level = levelOf(total);
  const start = levelStart(level);
  const end = levelStart(level + 1);
  return { level, done: total - start, size: end - start, left: end - total };
}
