import { vernier } from "@/data/lessons/me-2256/parts";
import { box, circle, dot, line, path, text } from "../draw";
import type { Play, Values } from "../types";

/** The cutting speed in metres per minute. */
const cutting = (bar: number, rpm: number) => (Math.PI * bar * rpm) / 1000;
/** The small end of a bar after a taper of 40 mm length. */
const taperEnd = (bar: number, angle: number) =>
  Math.max(0, bar - 2 * 40 * Math.tan((angle * Math.PI) / 180));

/** How many equal parts the dividing head makes. Its wheel has 40 teeth. */
const partsOf = ({ turns, holes, ring }: Values) =>
  40 / Math.max(turns + holes / ring, 1e-3);

/** Where a block sends the tool. It stands at X 20, Y 10. */
const target = ({ g, x, y }: Values) => (g === 91 ? [20 + x, 10 + y] : [x, y]);

const at = (values: Values, x: number, y: number) => {
  const [toX, toY] = target(values);
  return toX === x && toY === y;
};

/**
 * A simple model of a bead on steel at 24 V, in mm and J/mm. Depth: the rule
 * of Jackson and Shrubsall. Width: the half circle that melts under a moving
 * point of heat. Height: the metal that the electrode leaves.
 */
const weld = ({ amps, speed }: Values) => {
  const heat = (0.8 * 24 * amps) / speed;
  const wide = 2 * Math.sqrt(0.0352 * heat);
  const metal = (0.32 * amps) / speed;
  return {
    heat,
    deep: 0.04 * Math.cbrt(amps ** 4 / (speed * 24 ** 2)),
    wide,
    high: (1.5 * metal) / wide,
  };
};

/** What the torch burns with this much of each gas. */
const flame = ({ gas, ox }: Values) => {
  if (gas === 0) return "off";
  if (ox === 0) return "yellow and sooty";
  if (ox / gas < 0.97) return "carburising";
  return ox / gas > 1.15 ? "oxidising" : "neutral";
};

/** By the id of the lesson. */
export const plays: Record<string, Play> = {
  // The wheel has no unit, so that the size has to be read from the scales.
  "lab-hand-tools": {
    knobs: [
      {
        id: "wheel",
        name: "Thumb wheel",
        from: 0,
        to: 60,
        step: 0.25,
        start: 15,
      },
    ],
    goals: [
      {
        ask: "Set the jaws to 12.4 mm.",
        hint: "Bring the zero just after 12. Then turn until line 4 of the vernier meets a line above.",
        done: ({ wheel }) => Math.round(wheel * 4) === 124,
      },
      {
        ask: "Set the jaws to 7.9 mm.",
        hint: "The zero stands just before 8, so the reading is 7 and something. Line 9 has to meet.",
        done: ({ wheel }) => Math.round(wheel * 4) === 79,
      },
      {
        ask: "This caliper shows 0.3 mm when its jaws are closed. A bar has to be 10 mm. Set what it must show.",
        hint: "It always shows 0.3 mm too much. So a bar of 10 mm shows 10.3 mm.",
        done: ({ wheel }) => Math.round(wheel * 4) === 103,
      },
    ],
    show: ({ wheel }) => {
      const size = Math.round(wheel * 4) / 10;
      const whole = Math.floor(size + 1e-6);
      return {
        label: `The zero of the vernier stands after ${whole} millimetres. Its line ${Math.round((size - whole) * 10)} meets a line above.`,
        draw: vernier(size),
        read: [
          ["Zero stands after", `${whole} mm`],
          ["Line that meets", String(Math.round((size - whole) * 10))],
        ],
      };
    },
  },
  "lab-lathe-shaper": {
    knobs: [
      {
        id: "bar",
        name: "Bar",
        unit: "mm",
        from: 20,
        to: 80,
        step: 10,
        start: 50,
      },
      {
        id: "rpm",
        name: "Spindle",
        unit: "rpm",
        from: 60,
        to: 600,
        step: 10,
        start: 500,
      },
      {
        id: "angle",
        name: "Compound rest",
        unit: "°",
        from: 0,
        to: 20,
        step: 0.5,
        start: 0,
      },
    ],
    goals: [
      {
        ask: "The bar is 50 mm of mild steel. Cut at 25 to 30 m/min.",
        hint: "At 500 rpm the metal passes the tool far too fast. Turn the spindle down.",
        done: ({ bar, rpm }) =>
          bar === 50 && cutting(bar, rpm) >= 25 && cutting(bar, rpm) <= 30,
      },
      {
        ask: "Make the end of the 50 mm bar 40 mm thick. The taper is 40 mm long.",
        hint: "The radius drops by 5 mm over 40 mm. The angle is about 7 degrees.",
        done: ({ bar, angle }) =>
          bar === 50 && Math.abs(taperEnd(bar, angle) - 40) < 0.8,
      },
      {
        ask: "Now take a bar of 20 mm, and cut at 25 to 30 m/min again.",
        hint: "The bar is 2.5 times thinner, so the spindle has to turn 2.5 times faster.",
        done: ({ bar, rpm }) =>
          bar === 20 && cutting(bar, rpm) >= 25 && cutting(bar, rpm) <= 30,
      },
    ],
    show: ({ bar, rpm, angle }) => {
      const v = cutting(bar, rpm);
      const end = taperEnd(bar, angle);
      const high = bar * 1.6;
      const low = end * 1.6;
      return {
        label: `A bar of ${bar} mm in a chuck. Its right end is turned down to ${end.toFixed(1)} mm. The metal passes the tool at ${v.toFixed(0)} metres per minute.`,
        draw: [
          box(60, 70, 60, 280, []),
          path(
            `M120 ${210 - high}H340L520 ${210 - low}V${210 + low}L340 ${210 + high}H120`,
          ),
          line(30, 210, 640, 210, { dashed: true, tone: "soft" }),
          path(`M430 ${210 - (high + low) / 2 - 4}l22 -56h-44z`, {
            tone: "action",
          }),
          text(590, 250, `${end.toFixed(0)} mm`),
          text(230, 385, `${v.toFixed(0)} m/min`, { tone: "action" }),
        ],
        read: [
          ["Cutting speed", `${v.toFixed(1)} m/min`],
          ["Small end", `${end.toFixed(1)} mm`],
        ],
      };
    },
  },
  "lab-milling-drilling": {
    knobs: [
      { id: "turns", name: "Full turns", from: 0, to: 6, step: 1, start: 3 },
      { id: "holes", name: "Extra holes", from: 0, to: 20, step: 1, start: 4 },
      { id: "ring", name: "Hole circle", from: 15, to: 21, step: 1, start: 16 },
    ],
    goals: [
      {
        ask: "Mill a head with 8 flats.",
        hint: "40 divided by 8 is a whole number. You need no extra holes.",
        done: (values) => Math.abs(partsOf(values) - 8) < 1e-6,
      },
      {
        ask: "Cut a gear with 36 teeth.",
        hint: "40/36 is 1 and 4/36, or 1 and 1/9. Take a circle that can be divided by 9.",
        done: (values) => Math.abs(partsOf(values) - 36) < 1e-6,
      },
      {
        ask: "Cut a gear with 28 teeth.",
        hint: "40/28 is 1 and 3/7. Only one of these circles can be divided by 7.",
        done: (values) => Math.abs(partsOf(values) - 28) < 1e-6,
      },
    ],
    show: (values) => {
      const { turns, holes, ring } = values;
      const parts = partsOf(values);
      const still = turns + holes === 0;
      const step = still ? 0 : 360 / parts;
      const even = Math.abs(parts - Math.round(parts)) < 1e-6;
      const point = (x: number, y: number, r: number, degrees: number) => {
        const a = (degrees * Math.PI) / 180;
        return [x + r * Math.sin(a), y - r * Math.cos(a)].map(
          (one) => Math.round(one * 10) / 10,
        );
      };
      const cuts = !still
        ? Array.from({ length: Math.ceil(parts - 1e-6) }, (_, i) => {
            const [x1, y1] = point(160, 200, 92, i * step);
            const [x2, y2] = point(160, 200, 122, i * step);
            return `M${x1} ${y1}L${x2} ${y2}`;
          }).join("")
        : "";
      return {
        label: `The crank makes ${turns} turns and ${holes} holes on the circle with ${ring} holes. The job turns ${step.toFixed(2)} degrees each time.`,
        draw: [
          circle(160, 200, 122, []),
          path(cuts || "M160 78V108", { tone: "action" }),
          text(
            160,
            200,
            still ? "still" : even ? `${Math.round(parts)} parts` : "uneven",
            {
              tone: "action",
            },
          ),
          text(160, 365, "job"),
          Array.from({ length: ring }, (_, i) => {
            const [x, y] = point(510, 200, 122, (i * 360) / ring);
            return i <= holes % ring
              ? circle(x, y, 9, [], { tone: "action" })
              : dot(x, y, { tone: "soft" });
          }),
          line(510, 200, 510, 78, { tone: "soft" }),
          line(
            510,
            200,
            ...(point(510, 200, 122, (holes * 360) / ring) as [number, number]),
            { tone: "action" },
          ),
          text(510, 365, "crank plate"),
        ],
        read: [
          ["The job turns", `${step.toFixed(2)}°`],
          ["Parts all around", still ? "none" : parts.toFixed(2)],
        ],
      };
    },
  },
  "lab-cnc": {
    knobs: [
      { id: "g", name: "Mode G", from: 90, to: 91, step: 1, start: 90 },
      { id: "x", name: "X", unit: "mm", from: -20, to: 80, step: 5, start: 40 },
      { id: "y", name: "Y", unit: "mm", from: 0, to: 50, step: 5, start: 20 },
    ],
    goals: [
      {
        ask: "Drill at A with G90.",
        hint: "With G90 you write the place itself, measured from X0 Y0.",
        done: (values) => values.g === 90 && at(values, 60, 40),
      },
      {
        ask: "Reach A again, but now with G91.",
        hint: "With G91 you write how far the tool goes from where it stands.",
        done: (values) => values.g === 91 && at(values, 60, 40),
      },
      {
        ask: "Stay in G91 and drill at B.",
        hint: "B lies to the left of the tool, so X is negative.",
        done: (values) => values.g === 91 && at(values, 10, 50),
      },
    ],
    show: (values) => {
      const { g, x, y } = values;
      const [toX, toY] = target(values);
      const place = (one: number, two: number) =>
        [110 + one * 5, 350 - two * 5] as const;
      const [endX, endY] = place(toX, toY);
      const [startX, startY] = place(20, 10);
      const [aX, aY] = place(60, 40);
      const [bX, bY] = place(10, 50);
      return {
        label: `A plate with its zero at the lower left corner. The tool stands at X 20, Y 10 and goes to X ${toX}, Y ${toY}. Hole A is at X 60, Y 40, and hole B at X 10, Y 50.`,
        draw: [
          box(110, 50, 500, 300, []),
          dot(110, 350),
          text(110, 384, "X0 Y0"),
          circle(aX, aY, 16, []),
          text(aX + 40, aY, "A"),
          circle(bX, bY, 16, []),
          text(bX + 40, bY, "B"),
          circle(startX, startY, 16, [], { tone: "soft" }),
          text(startX + 26, startY + 26, "tool 20, 10", {
            at: "start",
            small: true,
            tone: "soft",
          }),
          line(startX, startY, endX, endY, { tone: "action", dashed: true }),
          dot(endX, endY, { tone: "action" }),
        ],
        read: [
          ["Block", `G${g} X${x} Y${y}`],
          ["Tool goes to", `X ${toX}, Y ${toY}`],
        ],
      };
    },
  },
  "lab-welding": {
    knobs: [
      {
        id: "amps",
        name: "Current",
        unit: "A",
        from: 60,
        to: 180,
        step: 10,
        start: 80,
      },
      {
        id: "speed",
        name: "Speed",
        unit: "mm/s",
        from: 2,
        to: 8,
        step: 0.5,
        start: 5,
      },
    ],
    goals: [
      {
        ask: "Melt at least 2 mm deep into the plate.",
        hint: "More current goes deeper. So does a slower hand.",
        done: (values) => weld(values).deep >= 2,
      },
      {
        ask: "This electrode can take 140 A at most. Still melt 2 mm deep.",
        hint: "Go to 140 A or less, and find the right speed.",
        done: (values) => values.amps <= 140 && weld(values).deep >= 2,
      },
      {
        ask: "Do the same with less than 700 J in each mm, so that the plate bends less.",
        hint: "Heat gets less with speed. The depth follows the current much more.",
        done: (values) =>
          values.amps <= 140 &&
          weld(values).deep >= 2 &&
          weld(values).heat < 700,
      },
    ],
    show: (values) => {
      const { heat, deep, wide, high } = weld(values);
      const mm = 22;
      const left = 340 - (wide / 2) * mm;
      const right = 340 + (wide / 2) * mm;
      const round = (one: number) => Math.round(one * 10) / 10;
      return {
        label: `A plate of 6 mm, cut through the bead. The weld is ${deep.toFixed(1)} mm deep and ${wide.toFixed(1)} mm wide.`,
        draw: [
          path(`M${round(left)} 180H60V312H620V180H${round(right)}`),
          path(
            `M${round(left)} 180Q340 ${round(180 - 2 * high * mm)} ${round(right)} 180Q340 ${round(180 + 2 * deep * mm)} ${round(left)} 180`,
            { tone: "action" },
          ),
          line(20, 180, 20, 312, { tone: "soft" }),
          text(120, 246, "6 mm"),
          text(340, 350, `${deep.toFixed(1)} mm deep`, { tone: "action" }),
        ],
        read: [
          ["Depth", `${deep.toFixed(1)} mm`],
          ["Heat", `${Math.round(heat)} J/mm`],
        ],
      };
    },
  },
  "lab-gas-soldering": {
    knobs: [
      {
        id: "gas",
        name: "Acetylene",
        unit: "l/min",
        from: 0,
        to: 10,
        step: 0.5,
        start: 6,
      },
      {
        id: "ox",
        name: "Oxygen",
        unit: "l/min",
        from: 0,
        to: 14,
        step: 0.5,
        start: 3,
      },
    ],
    goals: [
      {
        ask: "Make a neutral flame for steel.",
        hint: "Add oxygen until the feather has just gone.",
        done: (values) => flame(values) === "neutral",
      },
      {
        ask: "Now make an oxidising flame for brass.",
        hint: "It needs more oxygen than acetylene. The cone gets short.",
        done: (values) => flame(values) === "oxidising",
      },
      {
        ask: "The steel is thick. Make a neutral flame with 9 l/min of acetylene or more.",
        hint: "Open the acetylene first. Then bring the oxygen up to it.",
        done: (values) => values.gas >= 9 && flame(values) === "neutral",
      },
    ],
    show: (values) => {
      const { gas, ox } = values;
      const kind = flame(values);
      const share = gas > 0 ? Math.min(ox / gas, 2) : 0;
      const outer = 160 + 24 * gas;
      const cone = (60 + 8 * gas) / Math.max(1, share * share);
      const feather = cone * (1 + 2.2 * Math.max(0, 1 - share));
      const round = (one: number) => Math.round(one);
      const tongue = (length: number, half: number) =>
        `M150 ${200 - half}Q${round(150 + length * 0.55)} ${200 - half * 1.8} ${round(150 + length)} 200Q${round(150 + length * 0.55)} ${200 + half * 1.8} 150 ${200 + half}`;
      return {
        label: `A torch with ${gas} litres of acetylene and ${ox} litres of oxygen each minute. The flame is ${kind}.`,
        draw: [
          path("M30 168H100L150 184V216L100 232H30Z"),
          gas > 0 ? path(tongue(outer, 36), { tone: "soft" }) : [],
          gas > 0 && ox > 0 && share < 0.97
            ? path(tongue(Math.min(feather, outer - 30), 17), {
                tone: "action",
                dashed: true,
              })
            : [],
          gas > 0 && ox > 0
            ? path(
                share > 1.15
                  ? `M150 186L${round(150 + cone)} 200L150 214`
                  : tongue(cone, 12),
                { tone: "action" },
              )
            : [],
          text(340, 350, kind, { tone: "action" }),
        ],
        read: [
          ["Flame", kind],
          [
            "Oxygen for each litre",
            gas > 0 ? `${(ox / gas).toFixed(2)} l` : "none",
          ],
        ],
      };
    },
  },
};
