import { expect, it, vi } from "vitest";
import { drawFormulas, figuresIn, formulaIssue } from "./formulas";

vi.mock("server-only", () => ({}));

it("draws what is between dollar signs and leaves the rest as text", () => {
  const [before, inline, middle, block, ...rest] = drawFormulas(
    "Let $x^2$ be <b>big</b>. $$\\int_0^1 x\\,dx$$",
  );
  expect(before).toBe("Let ");
  expect(inline).toMatchObject({ block: false });
  expect(middle).toBe(" be <b>big</b>. ");
  expect(block).toMatchObject({ block: true });
  expect(rest).toEqual([]);
});

it("keeps a real dollar sign", () => {
  expect(drawFormulas("It costs \\$5 and \\$6")).toEqual([
    "It costs $5 and $6",
  ]);
  expect(formulaIssue("It costs \\$5")).toBeUndefined();
});

it.each([
  "\\href{javascript:alert(1)}{x}",
  "\\includegraphics{https://example.com/a.png}",
  "\\htmlData{a=b}{x}",
  "\\text{<img src=x onerror=alert(1)>}",
])("never lets %s add a link, an image or a script", (formula) => {
  const [piece] = drawFormulas(`$${formula}$`);
  const { html } = piece as { html: string };
  expect(html).not.toMatch(/<(a|img|script)\b|href=|data-a/);
});

it("says which formula can’t be read", () => {
  expect(formulaIssue("$\\frac{1}{2}$ and $\\frac{1}$")).toContain("\\frac{1}");
  expect(formulaIssue("$x and nothing else")).toContain("$ signs");
  expect(formulaIssue("$x$ and $$y$$")).toBeUndefined();
});

it("shows code, tables, bold words and figures", () => {
  const figure = { name: "fig-1", id: "x", alt: "A", width: 10, height: 5 };
  const pieces = drawFormulas(
    "**Given** `int a[5]`\n\n```c\nif (a > 1 && $b) {}\n```\n\n| x | $x^2$ |\n|---|---|\n| 1 | 1 |\n\nSee {{fig-1}} and {{gone}}.",
    [figure],
  );
  expect(pieces[0]).toEqual({ bold: ["Given"] });
  expect(pieces).toContainEqual({ code: "int a[5]", block: false });
  expect(pieces).toContainEqual({ code: "if (a > 1 && $b) {}", block: true });
  expect(pieces).toContainEqual({ figure });
  const table = pieces.find((p) => typeof p === "object" && "table" in p);
  expect(table).toMatchObject({ head: true });
  expect((table as { table: unknown[][] }).table).toHaveLength(2);
  expect(figuresIn("a {{fig-1}} $x^{{2}}$ {{b}}")).toEqual(["fig-1", "b"]);
});

it("notices broken code and tables", () => {
  expect(formulaIssue("```c\nint a;")).toContain("```");
  expect(formulaIssue("| a | b |\n| c |")).toContain("same number");
  expect(formulaIssue("| a | $\\frac{1$ |\n| c | d |")).toContain("read");
  expect(formulaIssue("**a** `$x` and 2 * 3 * 4")).toBeUndefined();
});

it("drops the breaks around what has its own line", () => {
  const [before, formula, after] = drawFormulas(
    "So:\n\n$$x$$\n\nThen $y$\nor z",
  );
  expect(before).toBe("So:");
  expect(formula).toMatchObject({ block: true });
  expect(after).toBe("Then ");
  expect(drawFormulas("One $x$\ntwo").at(-1)).toBe("\ntwo");
});
