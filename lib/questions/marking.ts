import type { MockItem } from "@/db/schema";

/** What one answered report pays. The view `xp_daily` agrees with these. */
export const REPORT_XP = 15;
export const FIX_XP = 30;
/** How many of each still pay in one day. */
export const PAID_A_DAY = 5;

/** How many questions one page has when reading them all. */
export const MOST_READ = 20;

export const QUESTIONS = "/dashboard/questions";
export const questionHref = (id: string) => `${QUESTIONS}?question=${id}`;
export const testHref = (id: string) => `${QUESTIONS}?test=${id}`;
/** An address with some filters, leaving out the empty ones. */
export const questionsHref = (
  filters: Record<string, string | number | undefined>,
) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters))
    if (value) query.set(key, String(value));
  return QUESTIONS + (query.size ? "?" + query : "");
};

export const reasons = {
  answer: "The answer or solution",
  question: "The question itself",
  figure: "A picture",
  topic: "The topic it is under",
  other: "Something else",
} as const;
export type Reason = keyof typeof reasons;

/** A number the way a student types it: 1,500 or 3/4 or 2.5x10^-3. */
export function readNumber(text: string) {
  const clean = text
    .trim()
    .replace(/[−–]/g, "-")
    .replace(/(?<=\d),(?=\d{3}(?!\d))/g, "")
    .replace(/\s*(?:[x×*]\s*10\s*\^?\s*\(?|e)\s*([+-]?\d+)\)?$/i, "e$1");
  const plain = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
  if (plain.test(clean)) return Number(clean);
  const [top, bottom, ...rest] = clean.split("/").map((part) => part.trim());
  if (bottom === undefined || rest.length) return null;
  if (!plain.test(top) || !plain.test(bottom) || !Number(bottom)) return null;
  return Number(top) / Number(bottom);
}

type Key = {
  kind: "choice" | "number" | "written";
  answerIndex: number | null;
  answerValue: number | null;
  tolerancePercent: number | null;
};

/** Whether an answer is right. Nothing for a written question. */
export function isRight(key: Key, answer: string | null) {
  if (key.kind === "written") return null;
  if (answer === null) return false;
  if (key.kind === "choice") return answer === String(key.answerIndex);
  const given = readNumber(answer);
  if (given === null || key.answerValue === null) return false;
  const off = Math.abs(given - key.answerValue);
  // A little more than nothing, because 0.1 + 0.2 is not quite 0.3.
  return (
    off <=
    (Math.abs(key.answerValue) * (key.tolerancePercent ?? 0)) / 100 + 1e-9
  );
}

export const total = (items: Pick<MockItem, "got" | "outOf">[]) => ({
  got: items.reduce((sum, { got }) => sum + (got ?? 0), 0),
  outOf: items.reduce((sum, { outOf }) => sum + outOf, 0),
  /** Written answers the student still has to mark. */
  left: items.filter(({ got }) => got === null).length,
});

export const examName = (exam: "final" | "ct") =>
  exam === "final" ? "Semester final" : "Class tests";

/** "Semester final 2019, 6(b)" for each paper it was in. */
export const askedWhere = (
  papers: { year: number; exam: "final" | "ct"; part: string }[],
) =>
  papers.map(({ year, exam, part }) =>
    [exam === "final" ? `Final ${year}` : `Class test ${year}`, part]
      .filter(Boolean)
      .join(", "),
  );
