import { splitSyllabus } from "./syllabus";
import type { Chapter } from "./topics";

type Topic = Chapter["topics"][number];

// Words that say nothing about what a topic is.
const SMALL = new Set(["a", "an", "and", "in", "its", "of", "or", "the"]);
const ENDINGS = new Set(["s", "es", "d", "ed", "al", "ly", "ing"]);

const inCapitals = (word: string) =>
  word === word.toUpperCase() && word !== word.toLowerCase();

const wordsOf = (text: string) =>
  (text.match(/[\p{L}\p{M}\p{N}+#]+/gu) ?? []).filter(
    (word) => !SMALL.has(word.toLowerCase()),
  );

/** One letter added, dropped, changed or swapped with the next. */
function oneLetterOff(a: string, b: string) {
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  let end = 0;
  while (
    end < Math.min(a.length, b.length) - start &&
    a.at(-1 - end) === b.at(-1 - end)
  )
    end++;
  const [from, to] = [
    a.slice(start, a.length - end),
    b.slice(start, b.length - end),
  ];
  return (
    (from.length < 2 && to.length < 2) ||
    (from.length === 2 && from[0] === to[1] && from[1] === to[0])
  );
}

/**
 * The same word, with a letter fixed or another ending. Numbers and names in
 * capitals, such as AC and DC, must be equal. So must the first letter,
 * because "asynchronous" is not a typo of "synchronous".
 */
function sameWord(before: string, after: string) {
  const [a, b] = [before.toLowerCase(), after.toLowerCase()];
  if (a === b) return true;
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  if (
    short.length < 4 ||
    a[0] !== b[0] ||
    /\d/.test(a + b) ||
    inCapitals(before) ||
    inCapitals(after)
  )
    return false;
  if (long.startsWith(short) && ENDINGS.has(long.slice(short.length)))
    return true;
  return short.length > 4 && oneLetterOff(a, b);
}

/** Whether both name one topic: the same words in the same order. */
export function sameTopic(before: string, after: string) {
  const [a, b] = [wordsOf(before), wordsOf(after)];
  return (
    !!a.length &&
    a.length === b.length &&
    a.every((word, i) => sameWord(word, b[i]))
  );
}

/** The last topic of a sentence has its full stop. */
const bare = ({ text }: Topic) => text.toLowerCase().replace(/[.\s]+$/, "");

/** The pairs of equal texts that keep their order, as many as there can be. */
function kept(before: Topic[], after: Topic[]) {
  const most = Array.from({ length: before.length + 1 }, () =>
    Array<number>(after.length + 1).fill(0),
  );
  for (let i = before.length - 1; i >= 0; i--)
    for (let j = after.length - 1; j >= 0; j--)
      most[i][j] =
        bare(before[i]) === bare(after[j])
          ? most[i + 1][j + 1] + 1
          : Math.max(most[i + 1][j], most[i][j + 1]);
  const pairs: [number, number][] = [];
  for (let i = 0, j = 0; i < before.length && j < after.length;) {
    if (bare(before[i]) === bare(after[j])) pairs.push([i++, j++]);
    else if (most[i + 1][j] >= most[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

/** Each old chapter with what it is called now. */
function chapterPairs(before: Chapter[], after: Chapter[]) {
  const left = [...after];
  const pairs: [Chapter, Chapter][] = [];
  const take = (old: Chapter, fits: (chapter: Chapter) => boolean) => {
    const at = left.findIndex(fits);
    if (at < 0) return false;
    pairs.push([old, ...left.splice(at, 1)] as [Chapter, Chapter]);
    return true;
  };
  const unnamed = before.filter(
    (old) => !take(old, (chapter) => chapter.title === old.title),
  );
  for (const old of unnamed) {
    const texts = new Set(old.topics.map(bare));
    // A new name that shares its topics, or the old one with a letter fixed.
    take(old, ({ title, topics }) => {
      const shared = topics.filter((topic) => texts.has(bare(topic))).length;
      return (
        sameTopic(old.title, title) ||
        (shared > 1 && shared * 2 >= Math.max(topics.length, old.topics.length))
      );
    });
  }
  return pairs;
}

/**
 * A topic is known by its text, so fixing one letter would lose everything
 * linked to it. This finds the topics that were only reworded, as old key to
 * new key. It leaves out whatever is not certain: progress on the wrong topic
 * is worse than none.
 */
export function rewordedTopics(before: string | null, after: string | null) {
  const [old, now] = [splitSyllabus(before), splitSyllabus(after)];
  const [oldKeys, newKeys] = [old, now].map(
    (chapters) =>
      new Set(chapters.flatMap(({ topics }) => topics.map(({ key }) => key))),
  );
  const moved = new Map<string, string>();
  const taken = new Set<string>();
  const went = ({ key }: Topic) => !newKeys.has(key) && !moved.has(key);
  const came = ({ key }: Topic) => !oldKeys.has(key) && !taken.has(key);
  const move = (a: Topic, b: Topic) => {
    if (!went(a) || !came(b)) return;
    moved.set(a.key, b.key);
    taken.add(b.key);
  };

  for (const [a, b] of chapterPairs(old, now)) {
    const end: [number, number] = [a.topics.length, b.topics.length];
    let [i, j] = [0, 0];
    for (const [nextI, nextJ] of [...kept(a.topics, b.topics), end]) {
      // Between two topics that stayed, the same number means the same places.
      if (nextI - i === nextJ - j)
        for (; i < nextI; i++, j++)
          if (sameTopic(a.topics[i].text, b.topics[j].text))
            move(a.topics[i], b.topics[j]);
      if (nextI < a.topics.length && nextJ < b.topics.length)
        move(a.topics[nextI], b.topics[nextJ]);
      [i, j] = [nextI + 1, nextJ + 1];
    }
    // Only its place changed, and the full stop that the last one has.
    for (const topic of a.topics) {
      const same = b.topics.find((t) => came(t) && bare(t) === bare(topic));
      if (same) move(topic, same);
    }
  }

  const lost = old.flatMap(({ topics }) => topics.filter(went));
  const fresh = now.flatMap(({ topics }) => topics.filter(came));
  if (
    lost.length === 1 &&
    fresh.length === 1 &&
    sameTopic(lost[0].text, fresh[0].text)
  )
    move(lost[0], fresh[0]);
  return moved;
}
