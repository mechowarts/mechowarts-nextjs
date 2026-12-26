import { arrow, box, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { bridge, changes } from "./parts";

/** The grid of a foil gauge, `w` long, with its two leads at the left. */
const grid = (x: number, y: number, w: number, part: string) =>
  path(
    `M${x - 40} ${y}H${x + w}v14H${x}v14H${x + w}v14H${x}v14H${x + w}v14H${x - 40}`,
    { part, tone: "action" },
  );
/** The same grid, standing. */
const standing = (x: number, y: number, h: number, part: string) =>
  path(
    `M${x} ${y + h + 30}V${y}h13V${y + h}h13V${y}h13V${y + h}h13V${y}h13V${y + h + 30}`,
    { part, tone: "action" },
  );

/** The active gauge below its dummy, in one side of the bridge. */
const compensated = [
  bridge(["dummy", "gauge", "R", "R"]),
  changes(240, 295, { part: "b" }),
];

const lesson: Lesson = {
  id: "strain-gauge",
  course: "MTE 2205",
  title: "Strain gauge, bridge and load cell",
  topics: ["Strain gauge and load cell sensor"],
  asked:
    "Six of the nine finals ask it, for 3 to 6 marks a part. Class tests go deeper, with up to 10 marks. Most of it is the gauge factor and the change of resistance under a stress.",
  recap: "write",
  stages: {
    bar: {
      label:
        "A strain gauge, a thin wire laid in a grid, is glued on a bar. The bar is pulled at both ends.",
      draw: [
        path("M110 130H570V290H110Z", { part: "bar" }),
        arrow(100, 210, 30, 210, { part: "force" }),
        arrow(580, 210, 650, 210, { part: "force" }),
        text(62, 170, "F", { part: "force" }),
        text(618, 170, "F", { part: "force" }),
        grid(260, 175, 200, "gauge"),
        text(340, 335, "gauge", { part: "gauge", tone: "action" }),
        text(340, 90, "steel bar", { part: "bar" }),
      ],
    },
    wire: {
      label: "A wire before and after the pull. It gets longer and thinner.",
      draw: [
        box(150, 60, 340, 80, "L, A", { part: "before" }),
        path("M150 60V330M490 60V330", { part: "long", dashed: true }),
        box(90, 245, 460, 52, [], { part: "after", tone: "action" }),
        arrow(80, 271, 25, 271, { part: "after" }),
        arrow(560, 271, 615, 271, { part: "after" }),
        text(520, 340, "longer", { part: "long", at: "start" }),
        text(320, 200, "thinner", { part: "thin" }),
        text(320, 272, "\u03c1 changes", { part: "rho", tone: "action" }),
      ],
    },
    kinds: {
      head: ["", "Metal", "Semiconductor"],
      rows: [
        ["Gauge factor", "about 2", "100 and more"],
        ["Heat", "small effect", "big effect"],
        ["Strain", "large is fine", "only small"],
      ],
    },
    good: {
      points: [
        "High gauge factor: more signal",
        "High resistivity: a small gauge",
        "Little change with heat",
        "The same factor over the whole range",
        "Strong, easy to solder and to glue",
      ],
    },
    bridge: {
      label:
        "A Wheatstone bridge. The left side has the dummy gauge above the active gauge. The right side has two equal resistors. The meter sits between the two middle points.",
      draw: compensated,
    },
    cell: {
      label:
        "A load cell. A load presses on a steel block. Two gauges stand along the load, two lie across it.",
      draw: [
        arrow(340, 0, 340, 66, { part: "load", tone: "action" }),
        text(362, 24, "load", { part: "load", tone: "action", at: "start" }),
        path("M190 70H490V350H190Z", { part: "block" }),
        path("M120 350H560", { part: "block" }),
        path("M190 90Q172 210 190 330M490 90Q508 210 490 330", {
          part: "load",
          dashed: true,
        }),
        standing(238, 130, 130, "along"),
        grid(400, 170, 62, "across"),
        text(160, 210, "along", { part: "along", at: "end" }),
        text(522, 210, "across", { part: "across", at: "start" }),
        text(270, 390, "shorter", { part: "along" }),
        text(420, 390, "longer", { part: "across" }),
      ],
    },
    full: {
      label:
        "A bridge of four gauges. The two along the load sit in opposite arms, and so do the two across it.",
      draw: bridge(["along", "across", "across", "along"]),
    },
    path: {
      label:
        "Load gives strain, strain gives a change of resistance, and the bridge gives a voltage.",
      draw: [
        ["load", "strain \u03b5", "\u0394R", "voltage"].map((name, i) => {
          const y = 0 + i * 108;
          return [
            box(230, y, 220, 64, name, { part: String(i + 1) }),
            i ? arrow(340, y - 42, 340, y - 4, { part: String(i + 1) }) : [],
          ];
        }),
        ["steel block", "gauge factor", "bridge"].map((name, i) =>
          text(364, 86 + i * 108, name, {
            part: String(i + 2),
            tone: "action",
            at: "start",
            small: true,
          }),
        ),
      ],
    },
    write: {
      steps: [
        "$G_f = 1 + 2\\nu + \\frac{\\Delta\\rho/\\rho}{\\varepsilon}$",
        "$\\varepsilon = \\sigma/E$, then $\\Delta R = R\\,G_f\\,\\varepsilon$",
        "Heat: $\\Delta R_T = R\\,\\alpha\\,\\Delta T$",
        "One gauge: $V_o \\approx \\frac{1}{4}V_sG_f\\varepsilon$",
        "Dummy gauge in the next arm: heat cancels",
        "Load cell: four gauges on a steel block",
      ],
    },
  },
  scenes: [
    {
      id: "gauge",
      title: "Stretch a wire",
      lines: [
        {
          say: "Glue a thin wire on a steel bar and pull. The wire stretches with the steel, and its resistance goes up.",
          cue: "bar:gauge,force",
        },
        {
          say: "Three things happen. The wire gets longer, it gets thinner, and its material also resists a little more.",
          cue: "wire:long,thin,rho,after",
          formula: "R = \\dfrac{\\rho L}{A}",
        },
        {
          say: "Strain is the change of length, over the length. It has no unit, and it is very small.",
          cue: "wire:before,after",
          formula: "\\varepsilon = \\dfrac{\\Delta L}{L}",
        },
        {
          say: "The gauge factor compares the change of resistance with the strain. It tells how strongly the gauge answers.",
          cue: "bar:gauge",
          formula: "G_f = \\dfrac{\\Delta R/R}{\\varepsilon}",
        },
      ],
    },
    {
      id: "factor",
      title: "Where the factor comes from",
      lines: [
        {
          say: "Take small changes in the formula of resistance. More length adds, more area takes away.",
          cue: "wire:long,thin,rho",
          formula:
            "\\dfrac{\\Delta R}{R} = \\dfrac{\\Delta L}{L} - \\dfrac{\\Delta A}{A} + \\dfrac{\\Delta\\rho}{\\rho}",
        },
        {
          say: "A stretched wire shrinks in width and in height, each by Poisson's ratio times the strain. So the area counts twice.",
          cue: "wire:thin,after",
          formula: "\\dfrac{\\Delta A}{A} = -2\\nu\\varepsilon",
        },
        {
          say: "Divide by the strain. One comes from the length, two nu from the area, and the rest from the material. That rest is the piezo resistive effect.",
          text: "Divide by the strain. $1$ comes from the length, $2\\nu$ from the area, and the rest from the material. That rest is the piezo-resistive effect.",
          cue: "wire:long,thin,rho",
          formula:
            "G_f = 1 + 2\\nu + \\dfrac{\\Delta\\rho/\\rho}{\\varepsilon}",
        },
        {
          say: "Metals reach about two. Semiconductors reach a hundred, but they also answer strongly to heat.",
          cue: "kinds",
        },
        {
          say: "So a good gauge material has a high factor, a high resistivity, and little change with heat.",
          cue: "good",
        },
      ],
      stop: {
        question:
          "A 350 Ω gauge with $G_f = 2$ is strained by 0.001. How much does its resistance change?",
        choices: ["0.7 Ω", "0.35 Ω", "7 Ω", "0.002 Ω"],
        answer: 0,
        because:
          "$\\Delta R = R\\,G_f\\,\\varepsilon = 350 \\times 2 \\times 0.001 = 0.7$ Ω. The value 0.002 is $\\Delta R/R$, which has no unit.",
      },
    },
    {
      id: "bridge",
      title: "The bridge",
      lines: [
        {
          say: "That change is tiny. So we put the gauge in a bridge, where nothing shows until something changes.",
          cue: "bridge:b,meter",
        },
        {
          say: "Without a load, both sides give half of the supply. The meter reads zero.",
          cue: "bridge:left,right,meter",
        },
        {
          say: "A load moves only one side. For a small strain, the output is a quarter of the supply, times gauge factor, times strain.",
          cue: "bridge:b,meter",
          formula: "V_o \\approx \\dfrac{V_s}{4}\\,G_f\\,\\varepsilon",
        },
        {
          say: "But heat changes the gauge as well. The bridge can't tell it from a load, so it shows a false strain.",
          cue: "bridge:b",
          formula: "\\varepsilon_{false} = \\dfrac{\\alpha\\,\\Delta T}{G_f}",
        },
        {
          say: "So put an equal gauge in the next arm, on the same steel, but without load. This is the dummy gauge.",
          cue: "bridge:a",
        },
        {
          say: "Heat now changes both in the same way. Their ratio stays one half, and the false reading is gone.",
          cue: "bridge:a,b,meter",
          formula:
            "\\dfrac{R(1 + \\alpha\\Delta T)}{2R(1 + \\alpha\\Delta T)} = \\dfrac{1}{2}",
        },
      ],
      stop: {
        question: "Where does the dummy gauge have to be?",
        choices: [
          "On the loaded part, beside the active gauge",
          "On the same metal, at the same heat, with no load",
          "In the arm opposite to the active gauge",
          "Far away from the heat, in the meter",
        ],
        answer: 1,
        because:
          "It has to feel the heat but no load. In the bridge it sits next to the active gauge, because opposite arms would add the heat instead of cancelling it.",
      },
    },
    {
      id: "cell",
      title: "The load cell",
      lines: [
        {
          say: "A load cell is a steel block with four gauges. The load presses it a little shorter and wider.",
          cue: "cell:load,block",
        },
        {
          say: "Two gauges stand along the load, and get shorter. Two lie across it, and get longer.",
          cue: "cell:along,across",
        },
        {
          say: "In the bridge, equal gauges sit in opposite arms. So all four work together. The signal is bigger, and heat cancels by itself.",
          cue: "full",
          formula:
            "V_o \\approx \\dfrac{V_s}{2}(1 + \\nu)\\,G_f\\,\\varepsilon",
        },
        {
          say: "So load becomes strain, strain becomes resistance, and resistance becomes voltage. It stays as long as the load stays.",
          cue: "path:1,2,3,4",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Know the gauge factor and its three terms: length, area and material.",
          cue: "write:1",
        },
        {
          say: "In a problem, begin with the strain. It is stress over the modulus of elasticity. Then the resistance follows, from the load and from the heat.",
          cue: "write:3",
        },
        {
          say: "For the output, draw the bridge and use a quarter of the supply.",
          cue: "write:4",
        },
        {
          say: "Add the dummy gauge, and show that the heat cancels.",
          cue: "write:5",
        },
        {
          say: "For a load cell, draw the block with its four gauges, and follow the load to the voltage.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const r = rand.of([120, 200, 350]);
    const g = rand.of([2, 2.1, 2.2]);
    const stress = rand.of([50, 80, 100, 150]);
    const strain = stress / 200;
    const dr = (r * g * strain) / 1000;
    const alpha = rand.of([10, 20, 30]);
    const warm = rand.of([5, 10, 20]);
    const vs = rand.of([5, 10]);
    const micro = rand.of([400, 800, 1200, 2000]);
    const out = (vs / 4) * 2 * micro * 0.001;
    return [
      number(
        `A ${r} Ω gauge with $G_f = ${g}$ sits on steel with $E$ = 200 GN/m². The stress is ${stress} MN/m². How much does the resistance change?`,
        dr,
        "Ω",
        `$\\varepsilon = \\sigma/E = ${strain} \\times 10^{-3}$. Then $\\Delta R = ${r} \\times ${g} \\times ${strain} \\times 10^{-3} = ${Number(dr.toFixed(4))}$ Ω.`,
      ),
      number(
        `A gauge with $G_f = ${g}$ sits on steel. Heat raises its resistance too, by the share $\\alpha = ${alpha} \\times 10^{-6}$ for each °C. The steel gets ${warm} °C warmer, without a new load. Which false strain shows up, in µm/m?`,
        (alpha * warm) / g,
        "µm/m",
        `$\\alpha\\Delta T = ${alpha * warm} \\times 10^{-6}$. The bridge reads it as strain, so divide by $G_f = ${g}$: ${Number(((alpha * warm) / g).toFixed(1))} µm/m.`,
      ),
      number(
        `One active gauge with $G_f = 2$ is in a bridge of equal arms. The supply is ${vs} V and the strain ${micro} µm/m. How big is the output in mV?`,
        out,
        "mV",
        `$V_o \\approx \\frac{1}{4} \\times ${vs} \\times 2 \\times ${micro} \\times 10^{-6}$ V $= ${Number(out.toFixed(2))}$ mV.`,
      ),
      choice(
        rand,
        "Which part of the gauge factor $1 + 2\\nu + \\frac{\\Delta\\rho/\\rho}{\\varepsilon}$ comes from the wire getting thinner?",
        [
          "$2\\nu$",
          "$1$",
          "$\\frac{\\Delta\\rho/\\rho}{\\varepsilon}$",
          "$1 + 2\\nu$",
        ],
        "The width and the height both shrink by $\\nu\\varepsilon$, so the area shrinks by $2\\nu\\varepsilon$. The 1 comes from the length.",
      ),
      sort(
        rand,
        "Metal gauge or semiconductor gauge?",
        {
          Metal: [
            "Its gauge factor is about 2",
            "It follows large strains",
            "Heat changes it only a little",
          ],
          Semiconductor: [
            "Its gauge factor is above 100",
            "Most of its change is the piezo-resistive effect",
          ],
        },
        "In a metal, the shape of the wire does most of the work. In a semiconductor, the resistivity itself changes a lot.",
      ),
      order(
        rand,
        "A truck drives on a weighbridge. Put what happens in order.",
        [
          "The steel block gets a little shorter",
          "The gauges on it change their length",
          "Their resistance changes",
          "The bridge is no longer balanced",
          "The amplified voltage shows the weight",
        ],
        "Load, strain, resistance, voltage: each step is proportional to the one before it.",
      ),
    ];
  },
  written: [
    (rand) => {
      const r = rand.of([120, 350]);
      const g = rand.of([2, 2.1]);
      const stress = rand.of([70, 105, 140]);
      const warm = rand.of([10, 15, 25]);
      const strain = stress / 70;
      const load = (r * g * strain) / 1000;
      const heat = (r * 20 * warm) / 1e6;
      const tidy = (one: number) => Number(one.toFixed(4));
      return {
        ask: `A ${r} Ω strain gauge with a gauge factor of ${g} is glued on aluminium with $E$ = 70 GN/m². Find the change of resistance (i) for a stress of ${stress} MN/m² and (ii) when it gets ${warm} °C warmer, with $\\alpha = 20 \\times 10^{-6}$ for each °C. (iii) Show how the effect of heat can be removed.`,
        guide: [
          [
            1,
            `Strain: $\\varepsilon = \\sigma/E = ${stress}/70000 = ${tidy(strain)} \\times 10^{-3}$`,
          ],
          [1, `Load: $\\Delta R = R\\,G_f\\,\\varepsilon = ${tidy(load)}$ Ω`],
          [
            1,
            `Heat: $\\Delta R_T = R\\,\\alpha\\,\\Delta T = ${tidy(heat)}$ Ω`,
          ],
          [
            1,
            "The bridge with the active gauge and a dummy gauge in the next arm, on the same metal without load",
          ],
          [
            1,
            "Proof: heat multiplies both by $1 + \\alpha\\Delta T$, so their ratio stays $\\frac{1}{2}$ and $V_o = 0$",
          ],
        ],
        figure: {
          label: "A bridge with an active gauge and a dummy gauge on one side.",
          draw: compensated,
        },
      };
    },
    () => ({
      ask: "You pull a wire with $R = \\rho L/A$. Work out the relative change of its resistance for a small strain, and get the gauge factor from it. Where does each of its terms come from?",
      guide: [
        [
          1,
          "$G_f = \\frac{\\Delta R/R}{\\varepsilon}$, the relative change of resistance for each unit of strain",
        ],
        [
          1,
          "From $R = \\rho L/A$: $\\frac{\\Delta R}{R} = \\frac{\\Delta L}{L} - \\frac{\\Delta A}{A} + \\frac{\\Delta\\rho}{\\rho}$",
        ],
        [
          1,
          "$A$ goes with $d^2$, and $\\Delta d/d = -\\nu\\varepsilon$, so $\\Delta A/A = -2\\nu\\varepsilon$",
        ],
        [1, "$G_f = 1 + 2\\nu + \\frac{\\Delta\\rho/\\rho}{\\varepsilon}$"],
        [1, "The terms are length, area, and the piezo-resistive effect"],
      ],
    }),
  ],
  past: {
    test: [
      "f7b58564-d1a4-41d8-98b5-d3603b5cab1c",
      "866fe811-ef7d-49e9-91fa-c03a12ba8e09",
      "b6c84bfc-e546-4947-821e-05718cd5ba5b",
      "58abb7e3-97d5-4503-b59c-55307e568872",
    ],
    final: [
      "8553371e-2c85-4deb-b1cf-22eb04faf553",
      "f314c8b3-80af-4c6f-aaa5-68473bdbc955",
      "56986672-1887-4cae-a48d-9cc43df63696",
      "bd37759f-4bc0-451f-a784-2b58ee3c9336",
      "1d00c4f6-1198-4d81-aef1-e5c078e74bde",
      "69c085a6-c053-4583-bfd7-e5799d45d3e6",
    ],
  },
};
export default lesson;
