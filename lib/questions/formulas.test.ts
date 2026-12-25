import { expect, it, vi } from "vitest";
import { drawFormulas, formulaIssue } from "./formulas";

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
