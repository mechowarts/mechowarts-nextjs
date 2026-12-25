import "server-only";
import katex from "katex";

/** Plain text, or a formula already drawn as HTML by KaTeX. */
export type Piece = string | { html: string; block: boolean };

// $x^2$ sits in the sentence and $$x^2$$ has its own line. Write \$ for a
// real dollar sign.
const FORMULA = /(?<!\\)(\$\$[^$]+\$\$|\$[^$\n]+\$)/;
const plain = (text: string) => text.replaceAll("\\$", "$");

function parts(text: string) {
  return text.split(FORMULA).map((part, i) => {
    if (i % 2 === 0) return { text: part };
    const block = part.startsWith("$$");
    return { formula: part.slice(block ? 2 : 1, block ? -2 : -1), block };
  });
}

function draw(formula: string, block: boolean, throwOnError: boolean) {
  return katex.renderToString(formula, {
    displayMode: block,
    throwOnError,
    // Nobody who writes a question can add links, images or raw HTML.
    trust: false,
    strict: "ignore",
    maxSize: 20,
    maxExpand: 200,
  });
}

/** Splits a text into plain pieces and drawn formulas. */
export function drawFormulas(text: string): Piece[] {
  return parts(text).flatMap((part): Piece[] =>
    part.formula === undefined
      ? part.text
        ? [plain(part.text)]
        : []
      : [{ html: draw(part.formula, part.block, false), block: part.block }],
  );
}

/** What is wrong with the formulas in a text, or nothing. */
export function formulaIssue(text: string) {
  for (const part of parts(text)) {
    if (part.formula === undefined) {
      if (/(?<!\\)\$/.test(part.text))
        return "A formula is missing one of its $ signs. Write \\$ for a real dollar sign.";
      continue;
    }
    try {
      draw(part.formula, part.block, true);
    } catch {
      return `This formula can’t be read: ${part.formula.trim().slice(0, 80)}`;
    }
  }
}
