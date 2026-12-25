import type { CoverTools } from "@/lib/cover-pdf";
import { A4, coverMarks, type Cover } from "@/lib/report-cover";

/** The crest's width divided by its height. */
export const CREST = { src: "/ruet-logo.png", ratio: 480 / 582 };

/** The same marks the PDF gets, so what you see is what you print. */
export default function CoverPreview({
  cover,
  tools,
}: {
  cover: Cover;
  tools: CoverTools;
}) {
  const marks = coverMarks(
    cover,
    tools.measure,
    cover.style.logo ? CREST.ratio : 0,
  );
  return (
    <svg
      viewBox={`0 0 ${A4.width} ${A4.height}`}
      role="img"
      aria-label={"Preview of the " + cover.kind.toLowerCase() + " cover"}
      className="block w-full bg-white text-black"
      fontFamily='"Times New Roman", "Liberation Serif", Tinos, Times, serif'
      fill="currentColor"
      stroke="none"
    >
      {marks.map((mark, i) =>
        mark.type === "line" ? (
          <line
            key={i}
            x1={mark.x1}
            y1={mark.y1}
            x2={mark.x2}
            y2={mark.y2}
            stroke="currentColor"
            strokeWidth={mark.weight}
          />
        ) : mark.type === "logo" ? (
          <image
            key={i}
            href={CREST.src}
            x={mark.x}
            y={mark.y}
            width={mark.width}
            height={mark.height}
          />
        ) : (
          <text
            key={i}
            x={mark.x}
            y={mark.y}
            fontSize={mark.size}
            fontWeight={mark.font === "bold" ? 700 : 400}
            fontStyle={mark.font === "italic" ? "italic" : "normal"}
            textLength={mark.width || undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {mark.text}
          </text>
        ),
      )}
    </svg>
  );
}
