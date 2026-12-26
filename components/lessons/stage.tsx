import QuestionText from "@/components/questions/question-text";
import type { Shape } from "@/lib/lessons/draw";
import type { ReadyStage } from "@/lib/lessons/lessons";
import { cn } from "@/lib/utils";

const strokes = {
  ink: "stroke-ink",
  action: "stroke-action",
  soft: "stroke-dash",
};
const fills = {
  ink: "fill-ink",
  action: "fill-action",
  soft: "fill-muted-foreground",
};
// One unit is about half a pixel on a phone, so this is 14px there.
const SIZE = { normal: 30, small: 26 };

/** R_f, x^2 and e^{-st} with real small letters. */
function Words({ words, small }: { words: string; small: number }) {
  return words
    .split(/([_^](?:\{[^}]*\}|[\p{L}\d+−-]))/u)
    .map((part, i, all) => {
      const moved = /^[_^]/.test(part);
      const before = i ? all[i - 1] : "";
      // What comes after a small letter goes back to the line.
      const back = /^_/.test(before) ? -7 : /^\^/.test(before) ? 12 : 0;
      if (!moved)
        return part ? (
          <tspan key={i} dy={back || undefined}>
            {part}
          </tspan>
        ) : null;
      return (
        <tspan key={i} dy={(part[0] === "_" ? 7 : -12) + back} fontSize={small}>
          {part.slice(1).replace(/^\{|\}$/g, "")}
        </tspan>
      );
    });
}

/** A drawing of shapes. The parts in `focus` stay bright. */
export function Drawing({
  shapes,
  label,
  focus,
  className,
}: {
  shapes: Shape[];
  /** What it shows, in words. */
  label: string;
  focus?: string[];
  className?: string;
}) {
  return (
    <svg
      viewBox="0 -14 680 434"
      role="img"
      aria-label={label}
      className={cn("mx-auto block w-full", className)}
    >
      {shapes.map((shape, i) => {
        const named = shape.part
          ?.split(" ")
          .some((part) => focus?.includes(part));
        if (shape.only && !named) return null;
        const tone = shape.tone ?? "ink";
        const look = cn(
          "transition-opacity duration-300 motion-reduce:transition-none",
          focus && shape.part && !named && "opacity-30",
        );
        if ("text" in shape) {
          const size = shape.small ? SIZE.small : SIZE.normal;
          return (
            <text
              key={i}
              x={shape.x}
              y={shape.y + size * 0.34}
              textAnchor={shape.at ?? "start"}
              fontSize={size}
              className={cn(
                look,
                fills[tone],
                tone === "action" ? "font-semibold" : "font-medium",
              )}
            >
              <Words words={shape.text} small={size * 0.8} />
            </text>
          );
        }
        if (shape.moves)
          return (
            <path
              key={i}
              d={shape.d}
              className={cn(
                look,
                "stroke-action lesson-current fill-none stroke-[7]",
              )}
              strokeDasharray="1 23"
              strokeLinecap="round"
            />
          );
        return (
          <path
            key={i}
            d={shape.d}
            strokeLinejoin="round"
            strokeDasharray={shape.dashed ? "12 9" : undefined}
            className={cn(
              look,
              shape.fill
                ? fills[tone]
                : cn("fill-none", strokes[tone], "stroke-[3]"),
            )}
          />
        );
      })}
    </svg>
  );
}

/** What is on the stage while a line is said. See `Line.cue`. */
export default function Stage({
  stages,
  cue,
}: {
  stages: Record<string, ReadyStage>;
  cue?: string;
}) {
  const [name, rest] = cue?.split(":") ?? [];
  const stage = name ? stages[name] : undefined;
  if (!stage) return null;
  if (stage.kind === "drawing")
    return (
      <Drawing
        shapes={stage.shapes}
        label={stage.label}
        focus={rest?.split(",")}
      />
    );
  const upTo = rest === undefined ? Infinity : Number(rest);
  const faded = (i: number) =>
    cn(
      "transition-opacity duration-300 motion-reduce:transition-none",
      i >= upTo && "opacity-25",
    );
  if (stage.kind === "list")
    return (
      <div className="relative overflow-x-auto">
        <ol className="mx-auto grid w-fit gap-2 text-base lg:gap-3 lg:text-lg">
          {stage.items.map((item, i) => (
            <li key={i} className={cn("flex items-start gap-3", faded(i))}>
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 flex shrink-0 items-center justify-center",
                  stage.numbered
                    ? "border-ink size-6 rounded-xs border-[1.5px] text-sm tabular-nums"
                    : "bg-ink mt-2.5 size-1.5 rounded-xs",
                )}
              >
                {stage.numbered && i + 1}
              </span>
              <span>
                <QuestionText pieces={item} />
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  return (
    <div className="relative overflow-x-auto">
      <table className="mx-auto border-collapse text-base lg:text-lg">
        <thead>
          <tr className="border-line border-b">
            {stage.head.map((cell, i) => (
              <th
                key={i}
                scope="col"
                className="px-2 py-1.5 text-left font-semibold lg:px-4"
              >
                <QuestionText pieces={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stage.rows.map((row, i) => (
            <tr key={i} className={cn("border-line border-b", faded(i))}>
              {row.map((cell, j) => (
                <td key={j} className="px-2 py-1.5 align-top lg:px-4">
                  <QuestionText pieces={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
