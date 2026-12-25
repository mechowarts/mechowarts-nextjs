import "katex/dist/katex.min.css";
import Image from "next/image";
import type { Figure } from "@/db/schema";
import type { Piece } from "@/lib/questions/formulas";
import { cn } from "@/lib/utils";

// Drawings come out small, because they are measured for paper.
const LARGER = 1.35;

function Picture({ figure: { id, alt, width, height } }: { figure: Figure }) {
  const src = "/api/questions/figures/" + id;
  return (
    // Opens on its own, to zoom in on a phone.
    <a
      href={src}
      target="_blank"
      rel="noopener"
      className="border-line mx-auto my-3 block w-fit max-w-full rounded-md border bg-white p-3"
    >
      <Image
        unoptimized
        src={src}
        alt={alt}
        width={Math.round(width * LARGER)}
        height={Math.round(height * LARGER)}
        className="h-auto max-h-[36rem] w-auto max-w-full object-contain"
      />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

// KaTeX hides a copy for screen readers with `absolute`, so whatever scrolls has
// to be `relative`. Otherwise that copy makes the whole page wider.
/** A text with its formulas, code, tables and pictures, drawn on the server. */
export default function QuestionText({ pieces }: { pieces: Piece[] }) {
  return pieces.map((piece, i) => {
    if (typeof piece === "string")
      return (
        <span key={i} className="whitespace-pre-line">
          {piece}
        </span>
      );
    if ("html" in piece)
      return (
        <span
          key={i}
          className={
            piece.block
              ? "relative block overflow-x-auto overflow-y-hidden py-1 [&_.katex-display]:my-2"
              : undefined
          }
          dangerouslySetInnerHTML={{ __html: piece.html }}
        />
      );
    if ("bold" in piece)
      return (
        <strong key={i} className="font-semibold">
          <QuestionText pieces={piece.bold} />
        </strong>
      );
    if ("code" in piece)
      return piece.block ? (
        <pre
          key={i}
          tabIndex={0}
          className="border-line bg-muted my-3 overflow-x-auto rounded-md border p-3 text-sm wrap-normal"
        >
          <code>{piece.code}</code>
        </pre>
      ) : (
        <code key={i} className="bg-muted rounded-xs px-1">
          {piece.code}
        </code>
      );
    if ("figure" in piece) return <Picture key={i} figure={piece.figure} />;
    return <Table key={i} rows={piece.table} head={piece.head} />;
  });
}

function Table({ rows, head }: { rows: Piece[][][]; head: boolean }) {
  const [first, ...rest] = rows;
  const cell = "border-line border px-3 py-1.5 text-left align-top";
  const line = (row: Piece[][], heading = false) =>
    row.map((pieces, i) => {
      const Cell = heading ? "th" : "td";
      return (
        <Cell
          key={i}
          scope={heading ? "col" : undefined}
          className={cn(cell, heading && "bg-muted font-semibold")}
        >
          <QuestionText pieces={pieces} />
        </Cell>
      );
    });
  return (
    <div className="relative my-3 overflow-x-auto">
      <table className="w-max max-w-none border-collapse tabular-nums">
        {head && (
          <thead>
            <tr>{line(first, true)}</tr>
          </thead>
        )}
        <tbody>
          {(head ? rest : rows).map((row, i) => (
            <tr key={i}>{line(row)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
