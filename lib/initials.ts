// A letter with everything drawn on it. Bangla joins letters with a hasanta,
// and one half of a joined letter or an emoji is not something to show.
const LETTER = /^\p{L}(?:\u09CD\p{L}|\p{M})*/u;

/** Two whole letters that stand for a name, or "" when it has none. */
export function initials(name: string) {
  // Skip titles and notes such as "(Math)", which aren't part of the name.
  const words = name
    .replace(/\(.*?\)/g, "")
    .replace(/^((Dr|Prof|Md|Mst|Engr)\.?\s+)+/i, "")
    .split(/\s+/)
    .filter((word) => LETTER.test(word));
  if (!words.length) return "";
  const first = LETTER.exec(words[0])![0];
  const second =
    words.length > 1
      ? LETTER.exec(words.at(-1)!)![0]
      : (LETTER.exec(words[0].slice(first.length))?.[0] ?? "");
  return (first + second).toUpperCase();
}
