import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A part of the drawing that can be pointed at. The others fade. */
export type Part = "minus1" | "minus2" | "ground" | "feedback" | "plus" | "out";

type Resistor = { name: string; value?: string };
export type Drawn = {
  /** Terms into the minus input. */
  minus?: ({ source: string; capacitor?: boolean } & Resistor)[];
  /** From the minus input to ground. */
  ground?: Resistor;
  feedback?: Resistor;
  plus:
    | { kind: "ground" }
    | { kind: "open" }
    | { kind: "straight"; source: string }
    | { kind: "divider"; source: string; top: Resistor; bottom: Resistor };
};

const WIRE = "fill-none stroke-ink stroke-[3]";
// One user unit is about half a pixel on a phone, so this is 14px there.
const TEXT = 30;
const SUB = 24;
const NAME = "fill-ink font-medium";
const NOTE = "fill-action font-semibold";

/** V_2 or R_f with a real subscript. */
function Label({
  x,
  y,
  children,
  end,
  middle,
  className = NAME,
}: {
  x: number;
  y: number;
  children: string;
  end?: boolean;
  middle?: boolean;
  className?: string;
}) {
  const [main, sub] = children.split("_");
  return (
    <text
      x={x}
      y={y}
      textAnchor={end ? "end" : middle ? "middle" : "start"}
      fontSize={TEXT}
      className={className}
    >
      {main}
      {sub && (
        <tspan dy="7" fontSize={SUB}>
          {sub}
        </tspan>
      )}
    </text>
  );
}

const zigzag = (length: number) =>
  "M0 0h" +
  (length - 72) / 2 +
  "l6 -12 12 24 12 -24 12 24 12 -24 12 24 6 -12h" +
  (length - 72) / 2;

/** A resistor from left to right, with its name and value above it. */
function Across({
  x,
  y,
  length,
  resistor: { name, value },
  capacitor,
}: {
  x: number;
  y: number;
  length: number;
  resistor: Resistor;
  capacitor?: boolean;
}) {
  const half = length / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        className={WIRE}
        d={
          capacitor
            ? `M0 0h${half - 7}m0 -20v40m14 -40v40m0 -20h${half - 7}`
            : zigzag(length)
        }
      />
      <Label x={half} y={-24} middle>
        {value ?? name}
      </Label>
    </g>
  );
}

const Ground = ({ x, y }: { x: number; y: number }) => (
  <path className={WIRE} d={`M${x} ${y}v14m-18 0h36m-29 8h22m-15 8h8`} />
);

/** Little marks that run along a wire, to show where the current goes. */
const Current = ({ d }: { d: string }) => (
  <path
    d={d}
    className="stroke-action lesson-current fill-none stroke-[7]"
    strokeDasharray="1 23"
    strokeLinecap="round"
  />
);

/** One op-amp with everything around it, drawn the way it is in a paper. */
export default function OpAmpCircuit({
  circuit: { minus = [], ground, feedback, plus },
  focus,
  current,
  notes,
  label,
  className,
}: {
  circuit: Drawn;
  /** What is being talked about. Leave it out to show everything the same. */
  focus?: Part[];
  /** Shows the current from the first minus term to the output. */
  current?: boolean;
  notes?: { minus?: string; plus?: string };
  /** What the drawing shows, in words. */
  label: string;
  className?: string;
}) {
  const part = (name: Part, children: ReactNode) => (
    <g
      className={cn(
        "transition-opacity duration-300 motion-reduce:transition-none",
        focus && !focus.includes(name) && "opacity-30",
      )}
    >
      {children}
    </g>
  );
  // The minus input is at 190. A second branch sits above it.
  const branches = [...minus, ...(ground ? [ground] : [])].length;
  const rows = branches > 1 ? [190, 90] : [190];
  const back = feedback ? "M330 190V40H380M490 40H575V230" : "";
  return (
    <svg
      viewBox="0 -14 680 434"
      role="img"
      aria-label={label}
      className={cn("mx-auto block w-full", className)}
    >
      {minus.map(({ source, capacitor, ...resistor }, i) => (
        <g key={i}>
          {part(
            i ? "minus2" : "minus1",
            <>
              <Label x={4} y={rows[i] + 9}>
                {source}
              </Label>
              <path className={WIRE} d={`M52 ${rows[i]}h48`} />
              <Across
                x={100}
                y={rows[i]}
                length={150}
                resistor={resistor}
                capacitor={capacitor}
              />
              <path
                className={WIRE}
                d={i ? `M250 ${rows[i]}h30V190` : "M250 190h150"}
              />
            </>,
          )}
        </g>
      ))}
      {ground &&
        part(
          "ground",
          <>
            <path className={WIRE} d="M70 90h30M250 90h30V190" />
            <Across x={100} y={90} length={150} resistor={ground} />
            <Ground x={70} y={90} />
          </>,
        )}
      {feedback &&
        part(
          "feedback",
          <>
            <path className={WIRE} d={back} />
            <Across x={380} y={40} length={110} resistor={feedback} />
            <circle cx={330} cy={190} r={5} className="fill-ink" />
            <circle cx={575} cy={230} r={5} className="fill-ink" />
          </>,
        )}
      {!minus.length && (
        <path className={WIRE} d={feedback ? "M330 190h70" : "M340 190h60"} />
      )}

      <path
        d="M400 145v170l130 -85z"
        className="fill-page stroke-ink stroke-[3]"
      />
      <path className={WIRE} d="M414 190h18M414 270h18m-9 -9v18" />
      {part(
        "out",
        <>
          <path className={WIRE} d="M530 230h90" />
          <Label x={628} y={239}>
            V_o
          </Label>
        </>,
      )}

      {part(
        "plus",
        plus.kind === "divider" ? (
          <>
            <Label x={4} y={279}>
              {plus.source}
            </Label>
            <path className={WIRE} d="M52 270h48M250 270h150" />
            <Across x={100} y={270} length={150} resistor={plus.top} />
            <circle cx={330} cy={270} r={5} className="fill-ink" />
            <g transform="translate(330 270) rotate(90)">
              <path className={WIRE} d={zigzag(110)} />
            </g>
            <Label x={352} y={350}>
              {plus.bottom.value ?? plus.bottom.name}
            </Label>
            <Ground x={330} y={380} />
          </>
        ) : plus.kind === "straight" ? (
          <>
            <Label x={4} y={279}>
              {plus.source}
            </Label>
            <path className={WIRE} d="M52 270h348" />
          </>
        ) : plus.kind === "ground" ? (
          <>
            <path className={WIRE} d="M400 270h-70v40" />
            <Ground x={330} y={310} />
          </>
        ) : (
          <path className={WIRE} d="M340 270h60" />
        ),
      )}

      {current && <Current d="M56 190H330V40H575V230" />}
      {notes?.minus && (
        <Label x={322} y={234} end className={NOTE}>
          {notes.minus}
        </Label>
      )}
      {notes?.plus && (
        <Label x={322} y={316} end className={NOTE}>
          {notes.plus}
        </Label>
      )}
    </svg>
  );
}
