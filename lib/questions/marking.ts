import type { MockItem, PaperRef } from "@/db/schema";
import type { Piece } from "./formulas";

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
const addressOf =
  (page: string) => (filters: Record<string, string | number | undefined>) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(filters))
      if (value) query.set(key, String(value));
    return page + (query.size ? "?" + query : "");
  };
export const questionsHref = addressOf(QUESTIONS);
/** Where people look after the questions of their courses. */
export const manageHref = addressOf("/dashboard/admin/questions");

export const reasons = {
  answer: "The answer or solution",
  question: "The question itself",
  figure: "A picture",
  topic: "The topic it is under",
  other: "Something else",
} as const;
export type Reason = keyof typeof reasons;

/** The answer to every open report about a question that is retired. */
export const TAKEN_OUT = "It was taken out of the bank.";

/** The start of a text without its marks, for one line in a list. */
export const gist = (pieces: Piece[]): Piece[] =>
  pieces.filter(
    (piece) =>
      typeof piece === "string" ||
      "html" in piece ||
      "bold" in piece ||
      ("code" in piece && !piece.block),
  );

/** Units in words, or written another way. "percent" has to come before "per". */
const spelled: [RegExp, string][] = [
  [/percent/gi, "%"],
  [/per\b/gi, "/"],
  [/micro[\s-]*(?=[a-z])/gi, "μ"],
  [/mega[\s-]*(?=[a-z])/gi, "M"],
  [/milli[\s-]*(?=[a-z])/gi, "m"],
  [/centi[\s-]*(?=[a-z])/gi, "c"],
  [/kilo[\s-]*(?=[a-z])/gi, "k"],
  [/ohms?/gi, "Ω"],
  [/volts?/gi, "V"],
  [/amp(?:ere)?s?/gi, "A"],
  [/watts?/gi, "W"],
  [/farads?/gi, "F"],
  [/newtons?/gi, "N"],
  [/joules?/gi, "J"],
  [/hertz/gi, "Hz"],
  [/met(?:er|re)s?/gi, "m"],
  [/grams?/gi, "g"],
  [/min(?:ute)?s?/gi, "min"],
  [/sec(?:ond)?s?/gi, "s"],
  [/hours?|hrs?/gi, "h"],
  [/years?|yrs?/gi, "yr"],
  [/rad(?:ian)?s?/gi, "rad"],
  [/degrees?|deg/gi, "°"],
  [/celsius/gi, "C"],
  [/\br(?:ev)?s?\/min/gi, "rpm"],
  [/taka|bdt|টাকা|৳/gi, "tk"],
  [/dollars?|usd/gi, "$"],
];

/** One spelling for a unit, so "N.m", "N-m" and "N·m" are the same. */
function plainUnit(unit: string) {
  let text = unit
    .replace(/[º˚]/g, "°")
    // Turns ² into 2, and the two signs for µ and for Ω into one.
    .normalize("NFKC")
    .replace(/[−–]/g, "-");
  for (const [word, sign] of spelled) text = text.replace(word, () => sign);
  return (
    text
      .replace(/(?<!\p{L})u(?=\p{L})/gu, "μ")
      // The only capital that matters: MV is not mV.
      .replace(/(?<!\p{L})M(?=\p{L})/gu, "!")
      .toLowerCase()
      .replace(/[\s.·⋅•*×^()[\]]|-(?!\d)/g, "")
  );
}

/** Every way the unit of a question may be typed after the number. */
function spellings(unit: string) {
  const plain = plainUnit(unit);
  return [
    plain,
    // 25 C for °C, and ms^-2 for m/s².
    plain.replace(/^°(?=\p{L})/u, ""),
    plain.replace(
      /^([^/]+)\/([^/\d]+)(\d?)$/,
      (_, top, bottom, power) => `${top}${bottom}-${power || 1}`,
    ),
  ].filter(Boolean);
}

function plainNumber(text: string) {
  const clean = text
    .trim()
    .replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)))
    // The small figures on a phone's keyboard, as in 10⁻³.
    .replace(/[⁺⁻⁰¹²³⁴-⁹]+/g, (power) => "^" + power.normalize("NFKC"))
    .replace(/[−–]/g, "-")
    // 1,500 and 1,50,000, but not 1,5.
    .replace(/(?<=\d),(?=(?:\d{2,3},)*\d{3}(?!\d))/g, "")
    .replace(/\s*(?:[x×*]\s*10\s*\^?\s*\(?|e)\s*([+-]?\d+)\)?$/i, "e$1");
  const plain = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
  if (plain.test(clean)) return Number(clean);
  const [top, bottom, ...rest] = clean.split("/").map((part) => part.trim());
  if (bottom === undefined || rest.length) return null;
  if (!plain.test(top) || !plain.test(bottom) || !Number(bottom)) return null;
  return Number(top) / Number(bottom);
}

/**
 * A number the way a student types it: 1,500 or 3/4 or 2.5x10^-3 or ২.৫. The
 * question's own `unit` may follow it. Any other unit makes it no number we can
 * read, because 0.2 mF would otherwise be marked as 0.2 µF.
 */
export function readNumber(text: string, unit?: string | null) {
  const number = plainNumber(text);
  if (number !== null || !unit) return number;
  const own = spellings(unit);
  for (let end = 1; end < text.length; end++) {
    if (!own.includes(plainUnit(text.slice(end)))) continue;
    const number = plainNumber(text.slice(0, end));
    if (number !== null) return number;
  }
  return null;
}

/** What to say when `readNumber` finds nothing. */
export const notANumber = (unit?: string | null) =>
  `We can’t read this as a number. Write only the number${unit ? ", in " + unit : ""}, such as 0.25 or 2.5e-3.`;

export type Key = {
  kind: "choice" | "number" | "written";
  answerIndex: number | null;
  answerValue: number | null;
  tolerancePercent: number | null;
  unit: string | null;
};

/** Whether an answer is right. Nothing for a written question. */
export function isRight(key: Key, answer: string | null) {
  if (key.kind === "written") return null;
  if (answer === null) return false;
  if (key.kind === "choice") return answer === String(key.answerIndex);
  const given = readNumber(answer, key.unit);
  if (given === null || key.answerValue === null) return false;
  const off = Math.abs(given - key.answerValue);
  // A little more than nothing, because 0.1 + 0.2 is not quite 0.3. It goes
  // with the size of the answer, which can be as small as 1e-12.
  return (
    off <=
    Math.abs(key.answerValue) * ((key.tolerancePercent ?? 0) / 100 + 1e-9)
  );
}

/** Seconds as 1:05, or 2:03:09 from an hour on. */
export const countdown = (seconds: number) =>
  [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .filter((part, i) => i || part)
    .map((part, i) => (i ? String(part).padStart(2, "0") : part))
    .join(":");

export const total = (items: Pick<MockItem, "got" | "outOf">[]) => ({
  got: items.reduce((sum, { got }) => sum + (got ?? 0), 0),
  outOf: items.reduce((sum, { outOf }) => sum + outOf, 0),
  /** Written answers the student still has to mark. */
  left: items.filter(({ got }) => got === null).length,
});

export const examName = (exam: "final" | "ct") =>
  exam === "final" ? "Semester final" : "Class tests";

type Asked = { papers?: PaperRef[]; askedIn?: number[] };

/**
 * The exams a question was in, newest first and finals before class tests. Of
 * some, nobody knows more than the year.
 */
export const examsOf = ({ papers = [], askedIn = [] }: Asked) =>
  [
    ...papers,
    ...askedIn
      .filter((year) => !papers.some((paper) => paper.year === year))
      .map((year) => ({ year, exam: null, part: "" })),
  ].sort(
    (a, b) =>
      b.year - a.year || Number(a.exam === "ct") - Number(b.exam === "ct"),
  );

/** "Final 2019, 6(b)" for each exam it was in, or only the year. */
export const askedWhere = (question: Asked) =>
  examsOf(question).map(({ year, exam, part }) =>
    [exam && (exam === "final" ? "Final" : "Class test"), year]
      .filter(Boolean)
      .join(" ")
      .concat(part && ", " + part),
  );
