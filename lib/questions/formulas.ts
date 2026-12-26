import "server-only";
import katex from "katex";
import type { Figure } from "@/db/schema";

/** A part of a text, ready to show. KaTeX has already drawn the formulas. */
export type Piece =
  | string
  | { html: string; block: boolean }
  | { bold: Piece[] }
  | { code: string; block: boolean }
  | { figure: Figure }
  | { table: Piece[][][]; head: boolean };

type Part =
  | { type: "text" | "bold" | "code" | "listing" | "figure"; text: string }
  | { type: "formula"; text: string; block: boolean }
  | { type: "table"; rows: string[][]; head: boolean };

// $x^2$ sits in the sentence and $$x^2$$ has its own line. Write \$ for a
// real dollar sign.
const INLINE =
  /(?<!\\)(\$\$[^$]+\$\$|\$[^$\n]+\$)|`([^`\n]+)`|\*\*([^*\n]+(?:\*[^*\n]+)*)\*\*|\{\{([a-z\d-]{1,40})\}\}/g;
const LISTING = /^```[\w+-]*\n([\s\S]*?)\n?^```[ \t]*$/m;
const TABLE = /(?:^\|.*\|[ \t]*(?:\n|$)){2,}/m;
const RULE = /^\|(?:\s*:?-+:?\s*\|)+$/;

const plain = (text: string) => text.replaceAll("\\$", "$");

const ownLine = (part?: Part) =>
  part?.type === "figure" || (part?.type === "formula" && part.block);

function inline(text: string): Part[] {
  const parts: Part[] = [];
  let from = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index > from)
      parts.push({ type: "text", text: text.slice(from, match.index) });
    from = match.index + match[0].length;
    const [, formula, code, bold, figure] = match;
    if (formula) {
      const block = formula.startsWith("$$");
      parts.push({
        type: "formula",
        text: formula.slice(block ? 2 : 1, block ? -2 : -1),
        block,
      });
    } else if (code) parts.push({ type: "code", text: code });
    else if (bold) parts.push({ type: "bold", text: bold });
    else parts.push({ type: "figure", text: figure });
  }
  if (from < text.length) parts.push({ type: "text", text: text.slice(from) });
  // The breaks around what has its own line are only there to set it apart.
  return parts.flatMap((part, i): Part[] => {
    if (part.type !== "text") return [part];
    let { text } = part;
    if (ownLine(parts[i - 1])) text = text.replace(/^\s*\n/, "");
    if (ownLine(parts[i + 1])) text = text.replace(/\n\s*$/, "");
    return text ? [{ ...part, text }] : [];
  });
}

/** Splits on the first match of a pattern, over and over. */
function around(
  text: string,
  pattern: RegExp,
  found: (match: RegExpExecArray) => Part,
  rest: (text: string) => Part[],
): Part[] {
  const parts: Part[] = [];
  for (;;) {
    const match = pattern.exec(text);
    if (!match) return text ? [...parts, ...rest(text)] : parts;
    const before = text.slice(0, match.index).replace(/\n+$/, "");
    if (before) parts.push(...rest(before));
    parts.push(found(match));
    text = text.slice(match.index + match[0].length).replace(/^\n+/, "");
  }
}

const read = (text: string) =>
  around(
    text.replace(/\r\n?/g, "\n"),
    LISTING,
    ([, code]) => ({ type: "listing", text: code }),
    (text) =>
      around(
        text,
        TABLE,
        ([table]) => {
          const lines = table.trim().split("\n");
          const head = RULE.test(lines[1].trim());
          return {
            type: "table",
            head,
            rows: lines
              .filter((line) => !RULE.test(line.trim()))
              .map((line) =>
                line
                  .trim()
                  .slice(1, -1)
                  .split("|")
                  .map((cell) => cell.trim()),
              ),
          };
        },
        inline,
      ),
  );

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

/** Everything in a text, drawn and in order. */
export function drawFormulas(text: string, figures: Figure[] = []): Piece[] {
  const pieces = (parts: Part[]): Piece[] =>
    parts.flatMap((part): Piece[] => {
      switch (part.type) {
        case "text":
          return [plain(part.text)];
        case "bold":
          return [{ bold: pieces(inline(part.text)) }];
        case "code":
        case "listing":
          return [{ code: part.text, block: part.type === "listing" }];
        case "formula":
          return [
            { html: draw(part.text, part.block, false), block: part.block },
          ];
        case "figure": {
          const figure = figures.find(({ name }) => name === part.text);
          return figure ? [{ figure }] : [];
        }
        case "table":
          return [
            {
              head: part.head,
              table: part.rows.map((row) =>
                row.map((cell) => pieces(inline(cell))),
              ),
            },
          ];
      }
    });
  return pieces(read(text));
}

/** The pictures a text asks for. */
export const figuresIn = (text: string) =>
  read(text).flatMap((part) => (part.type === "figure" ? [part.text] : []));

function issue(parts: Part[]): string | undefined {
  for (const part of parts) {
    if (part.type === "text" && /(?<!\\)\$/.test(part.text))
      return "A formula is missing one of its $ signs. Write \\$ for a real dollar sign.";
    if (part.type === "text" && part.text.includes("```"))
      return "Some code is missing the ``` line above or below it.";
    if (part.type === "formula") {
      try {
        draw(part.text, part.block, true);
      } catch {
        return `This formula can’t be read: ${part.text.trim().slice(0, 80)}`;
      }
    }
    const inside =
      part.type === "bold"
        ? issue(inline(part.text))
        : part.type === "table"
          ? part.rows
              .flat()
              .map((cell) => issue(inline(cell)))
              .find(Boolean)
          : undefined;
    if (inside) return inside;
    if (
      part.type === "table" &&
      part.rows.some((row) => row.length !== part.rows[0].length)
    )
      return "Every row of a table needs the same number of cells.";
  }
}

/** What can't be shown in a text, or nothing. */
export const formulaIssue = (text: string) => issue(read(text));

/** A whole question, drawn. */
export const drawQuestion = (question: {
  body: string;
  choices?: string[] | null;
  explanation: string;
  figures: Figure[];
}) => {
  const draw = (text: string) => drawFormulas(text, question.figures);
  return {
    body: draw(question.body),
    choices: question.choices?.map(draw) ?? null,
    solution: draw(question.explanation),
  };
};
export type Drawn = ReturnType<typeof drawQuestion>;
