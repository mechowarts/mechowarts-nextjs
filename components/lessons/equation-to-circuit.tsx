import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { WithNames } from "./equation";
import OpAmpCircuit, { type Drawn } from "./op-amp-circuit";

const rf = { name: "R_f", value: "60 kΩ" };
const v2 = { source: "V_2", name: "R_2", value: "30 kΩ" };
const v3 = { source: "V_3", name: "R_3", value: "20 kΩ" };

const minusOnly: Drawn = {
  minus: [{ source: "V_2", name: "R_2" }],
  feedback: { name: "R_f" },
  plus: { kind: "ground" },
};
const twoMinus: Drawn = {
  minus: [v2, v3],
  feedback: rf,
  plus: { kind: "ground" },
};
const divider = (values: boolean): Drawn => ({
  ...twoMinus,
  plus: {
    kind: "divider",
    source: "V_1",
    top: { name: "R_a", value: values ? "10 kΩ" : undefined },
    bottom: { name: "R_b", value: values ? "20 kΩ" : undefined },
  },
});
const big: Drawn = {
  minus: [v2],
  feedback: rf,
  plus: { kind: "straight", source: "V_1" },
};

/** The question as a box that nobody has filled in yet. */
const BlackBox = () => (
  <svg
    viewBox="0 -14 680 434"
    role="img"
    aria-label="Three inputs, V1, V2 and V3, go into an empty box. Vo comes out."
    className="mx-auto block w-full"
  >
    {[110, 210, 310].map((y, i) => (
      <g key={y}>
        <text x={60} y={y + 9} fontSize={30} className="fill-ink font-medium">
          V
          <tspan dy="7" fontSize={24}>
            {i + 1}
          </tspan>
        </text>
        <path className="stroke-ink stroke-[3]" d={`M115 ${y}h95`} />
      </g>
    ))}
    <rect
      x={210}
      y={60}
      width={260}
      height={300}
      rx={4}
      strokeDasharray="12 9"
      className="stroke-dash fill-none stroke-[3]"
    />
    <text
      x={340}
      y={234}
      textAnchor="middle"
      fontSize={72}
      className="fill-muted-foreground"
    >
      ?
    </text>
    <path className="stroke-ink stroke-[3]" d="M470 210h95" />
    <text x={580} y={219} fontSize={30} className="fill-ink font-medium">
      V
      <tspan dy="7" fontSize={24}>
        o
      </tspan>
    </text>
  </svg>
);

/** Two stages in a row: what each term goes through. */
function TwoStages({ path, capacitor }: { path: boolean; capacitor: boolean }) {
  const line = "fill-none stroke-ink stroke-[3]";
  const amp = (x: number, name: string) => (
    <>
      <path
        d={`M${x} 120v160l120 -80z`}
        className="fill-page stroke-ink stroke-[3]"
      />
      <text
        x={x + 16}
        y={210}
        fontSize={30}
        className="fill-ink font-medium"
        aria-hidden
      >
        {name}
      </text>
    </>
  );
  const source = (y: number, name: string) => (
    <text x={4} y={y} fontSize={30} className="fill-ink font-medium">
      {name}
    </text>
  );
  const flow = "stroke-action lesson-current fill-none stroke-[7]";
  return (
    <svg
      viewBox="0 -14 680 434"
      role="img"
      aria-label="2V1 and 3V2 go through op-amp A and then B. 4V3 only goes through B."
      className="mx-auto block w-full"
    >
      {source(179, "2V₁")}
      {source(239, "3V₂")}
      <path className={line} d="M65 170h95M65 230h95M280 200h100M500 200h95" />
      {source(359, capacitor ? "V₃" : "4V₃")}
      <path
        className={line}
        d={
          capacitor
            ? "M65 350h115m0 -20v40m14 -40v40m0 -20h146V240h40"
            : "M65 350h275V240h40"
        }
      />
      {amp(160, "−A")}
      {amp(380, "−B")}
      <text x={606} y={209} fontSize={30} className="fill-ink font-medium">
        V
        <tspan dy="7" fontSize={24}>
          o
        </tspan>
      </text>
      {capacitor && (
        <text
          x={187}
          y={404}
          textAnchor="middle"
          fontSize={30}
          className="fill-action font-semibold"
        >
          C
        </text>
      )}
      {path && (
        <>
          <path
            d="M65 170H160M280 200H380M500 200H595"
            className={flow}
            strokeDasharray="1 23"
            strokeLinecap="round"
          />
          <text x={296} y={180} fontSize={30} className="fill-action">
            flip
          </text>
          <text x={512} y={180} fontSize={30} className="fill-action">
            flip
          </text>
        </>
      )}
    </svg>
  );
}

// Short enough for one line on a phone. The voice says the rest.
const steps = [
  "Split into minus and plus terms",
  "Rf, then each minus resistor",
  "N, then the divider",
  "Draw it with every value",
  "Check with 1 V at each input",
];

const Steps = ({ upTo }: { upTo: number }) => (
  <ol className="mx-auto grid w-fit gap-2 text-base lg:gap-3 lg:text-lg">
    {steps.map((step, i) => (
      <li
        key={step}
        className={cn(
          "flex items-start gap-3 transition-opacity duration-300 motion-reduce:transition-none",
          i >= upTo && "opacity-30",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-xs border-[1.5px] text-sm tabular-nums",
            i < upTo ? "border-ink" : "border-dash border-dashed",
          )}
        >
          {i === 4 ? <Check className="size-4" /> : i + 1}
        </span>
        <span>
          <WithNames>{step}</WithNames>
        </span>
      </li>
    ))}
  </ol>
);

/** What is on the stage while a line is said. */
export default function EquationScene({ cue }: { cue?: string }) {
  switch (cue) {
    case "op-amp":
    case "no-current":
    case "same-voltage":
      return (
        <OpAmpCircuit
          circuit={{ feedback: { name: "R_f" }, plus: { kind: "open" } }}
          notes={
            cue === "no-current"
              ? { minus: "i = 0", plus: "i = 0" }
              : cue === "same-voltage"
                ? { minus: "same", plus: "voltage" }
                : undefined
          }
          label="An op-amp with a resistor from its output back to its minus input."
        />
      );
    case "minus-one":
    case "minus-zero":
    case "minus-current":
    case "minus-values":
      return (
        <OpAmpCircuit
          circuit={
            cue === "minus-values"
              ? { ...minusOnly, minus: [v2], feedback: rf }
              : minusOnly
          }
          focus={
            cue === "minus-zero"
              ? ["plus"]
              : cue === "minus-one"
                ? ["minus1"]
                : ["minus1", "feedback", "out"]
          }
          current={cue === "minus-current"}
          notes={cue === "minus-zero" ? { minus: "0 V" } : undefined}
          label="V2 goes through R2 to the minus input. Rf goes from the output back to it. The plus input is on ground."
        />
      );
    case "minus-two":
      return (
        <OpAmpCircuit
          circuit={twoMinus}
          focus={["minus1", "minus2", "feedback", "out"]}
          label="V2 through 30 kilohms and V3 through 20 kilohms meet at the minus input. Rf is 60 kilohms."
        />
      );
    case "plus-start":
    case "plus-divider":
    case "plus-values":
    case "plus-done":
      return (
        <OpAmpCircuit
          circuit={
            cue === "plus-start"
              ? { ...twoMinus, plus: { kind: "straight", source: "V_1" } }
              : divider(cue !== "plus-divider")
          }
          focus={cue === "plus-done" ? undefined : ["plus", "out"]}
          label={
            cue === "plus-start"
              ? "V1 goes to the plus input of the same circuit."
              : "V1 reaches the plus input through a divider of 10 kilohms and 20 kilohms to ground."
          }
        />
      );
    case "big-start":
    case "big-ground":
    case "big-done":
      return (
        <OpAmpCircuit
          circuit={
            cue === "big-start"
              ? big
              : {
                  ...big,
                  ground: {
                    name: "R_g",
                    value: cue === "big-done" ? "30 kΩ" : undefined,
                  },
                }
          }
          focus={cue === "big-ground" ? ["ground"] : undefined}
          label={
            cue === "big-start"
              ? "V2 goes through 30 kilohms to the minus input, V1 straight to the plus input."
              : "The same circuit with Rg from the minus input to ground."
          }
        />
      );
    case "two-start":
    case "two-path":
    case "two-capacitor":
      return (
        <TwoStages
          path={cue === "two-path"}
          capacitor={cue === "two-capacitor"}
        />
      );
    default:
      return cue?.startsWith("write-") ? (
        <Steps upTo={Number(cue.slice(6))} />
      ) : (
        <BlackBox />
      );
  }
}
