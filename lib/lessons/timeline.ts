/** When a line can be heard, in seconds from the start of the track. */
export type Time = { start: number; end: number };

/**
 * How long before a line the player starts when it jumps there. Headphones
 * need a moment to wake up, and this part of the track is silent.
 */
export const RUN_UP = 0.5;
/** How long after its last line a scene stops to ask something. */
const ASK_AFTER = 0.35;

/**
 * The line that is being said, or the one that was said last. A line begins
 * with its run up, so jumping to a line never lands on the one before it. The
 * browser rounds the time a little, which the extra moment is for.
 */
export function lineAt(times: Time[], seconds: number) {
  let at = 0;
  while (
    at + 1 < times.length &&
    times[at + 1].start - RUN_UP - 0.05 <= seconds
  )
    at++;
  return at;
}

/** Where to start so that a line is heard from its first sound. */
export const startOf = (times: Time[], line: number) =>
  Math.max(0, times[line].start - RUN_UP);

/**
 * Where to go on after a pause. In the middle of a line this is its start, so
 * nobody hears half a word.
 */
export function resumeAt(times: Time[], seconds: number) {
  const line = times.findIndex(({ end }) => seconds < end);
  if (line < 0) return seconds;
  return Math.min(seconds, startOf(times, line));
}

export const askAt = (times: Time[], lastLine: number) =>
  times[lastLine].end + ASK_AFTER;

/** 3:05 */
export const clock = (seconds: number) =>
  Math.floor(seconds / 60) +
  ":" +
  String(Math.floor(seconds % 60)).padStart(2, "0");
