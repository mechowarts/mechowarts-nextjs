import { createHash } from "node:crypto";
import type { Chapter } from "./topics";

// Keep decimals, abbreviations and parenthesized lists intact.
export function splitSyllabus(source: string | null): Chapter[] {
  const chapters: Chapter[] = [];
  const seen = new Map<string, number>();
  let chapter: Chapter = { title: "Topics", topics: [] };
  for (const sentence of (source ?? "").split(
    /(?:\n+|(?<=\.)(?<!\b(?:e\.g|i\.e|Dr|[A-Z])\.)\s+(?=[A-Z]))/u,
  )) {
    const heading = sentence.match(/^\s*([^:;.,]{2,90}):(?:\s+|$)/);
    if (heading) chapter = { title: heading[1].trim(), topics: [] };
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
      const text = sentence.slice(start, i).trim();
      start = i + 1;
      if (!text) continue;
      if (!chapter.topics.length) chapters.push(chapter);
      const hash = createHash("sha256")
        .update(JSON.stringify([chapter.title, text]))
        .digest("hex");
      const ordinal = seen.get(hash) ?? 0;
      seen.set(hash, ordinal + 1);
      chapter.topics.push({ text, key: hash + "-" + ordinal });
    }
  }
  return chapters;
}
