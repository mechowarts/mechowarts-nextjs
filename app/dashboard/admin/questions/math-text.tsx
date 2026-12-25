import "katex/dist/katex.min.css";
import type { Piece } from "@/lib/questions/formulas";

/** A text with its formulas. KaTeX has already drawn them on the server. */
export default function MathText({ pieces }: { pieces: Piece[] }) {
  return pieces.map((piece, i) =>
    typeof piece === "string" ? (
      <span key={i} className="whitespace-pre-line">
        {piece}
      </span>
    ) : (
      <span
        key={i}
        className={piece.block ? "block overflow-x-auto py-1" : undefined}
        dangerouslySetInnerHTML={{ __html: piece.html }}
      />
    ),
  );
}
