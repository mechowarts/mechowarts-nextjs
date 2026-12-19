import { createHash } from "node:crypto";
import type { Chapter } from "./topics";

// Keep acronyms and mixed-case product names intact while fixing the first
// letter of a lowercase topic label (for example, "introduction" -> "Introduction").
export function fixTopicCasing(value: string): string {
  const text = value.trim().replace(/\s+/g, " ");
  if (!text) return text;
  const match = /[A-Za-z0-9][A-Za-z0-9'’-]*/.exec(text);
  if (!match || !/^[a-z]/.test(match[0])) return text;
  if (/[A-Z]/.test(match[0].slice(1))) return text;
  const index = match.index;
  return (
    text.slice(0, index) + match[0][0].toUpperCase() + text.slice(index + 1)
  );
}

// Keep decimals, abbreviations and parenthesized lists intact.
export function splitSyllabus(
  source: string | null,
  preserveText = false,
): Chapter[] {
  const chapters: Chapter[] = [];
  const seen = new Map<string, number>();
  let chapter: Chapter = { title: "Topics", topics: [] };
  const original = source ?? "";
  let cursor = 0;
  let previousEnd = 0;
  for (const sentence of (source ?? "").split(
    /(?:\n+|(?<=\.)(?<!\b(?:e\.g|i\.e|Dr|[A-Z])\.)\s+(?=[A-Z]))/u,
  )) {
    const offset = original.indexOf(sentence, cursor);
    cursor = offset + sentence.length;
    const heading = sentence.match(/^\s*([^:;.,]{2,90}):(?:\s+|$)/);
    if (heading) {
      chapter = { title: heading[1].trim(), topics: [] };
      previousEnd = offset + heading[0].length;
    }
    let depth = 0,
      start = heading?.[0].length ?? 0;
    for (let i = start; i <= sentence.length; i++) {
      const c = sentence[i];
      if (c === "(" || c === "[") depth++;
      if (c === ")" || c === "]") depth = Math.max(0, depth - 1);
      if (
        i < sentence.length &&
        (depth || !/[;,]/.test(c) || !/\s/.test(sentence[i + 1] ?? ""))
      )
        continue;
      const segment = sentence.slice(start, i);
      const text = segment.trim();
      const textStart =
        offset + start + segment.length - segment.trimStart().length;
      start = i + 1;
      if (!text) continue;
      if (!chapter.topics.length) chapters.push(chapter);
      const hash = createHash("sha256")
        .update(JSON.stringify([chapter.title, text]))
        .digest("hex");
      const ordinal = seen.get(hash) ?? 0;
      seen.set(hash, ordinal + 1);
      // Hash the original text so saved progress keys remain stable.
      chapter.topics.push({
        text: fixTopicCasing(text),
        key: hash + "-" + ordinal,
        ...(preserveText
          ? {
              original: text,
              separator: original.slice(previousEnd, textStart),
            }
          : {}),
      });
      previousEnd = textStart + text.length;
    }
  }
  return chapters;
}
