import {
  arrow,
  box,
  circle,
  dot,
  graph,
  line,
  path,
  placeIn,
  text,
} from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { bridge, changes } from "./parts";

const heat = {
  at: [80, 50, 520, 290] as [number, number, number, number],
  x: [0, 650] as [number, number],
  y: [0, 3.6] as [number, number],
};
const points = {
  at: [90, 50, 500, 290] as [number, number, number, number],
  x: [0, 130] as [number, number],
  y: [0, 170] as [number, number],
};
const at = placeIn(points);
const [x1, y1] = at(50, 120);
const [x2, y2] = at(100, 140);
const [x0, y0] = at(0, 100);

const rtdBridge = [
  bridge(["R", "R_T", "R", "R"]),
  changes(240, 295, { part: "b" }),
];

const lesson: Lesson = {
  id: "temperature-sensors",
  course: "MTE 2205",
  title: "Temperature: RTD, thermistor, thermocouple, pyrometer",
  topics: ["RTD", "thermistors", "radiation pyrometry"],
  asked:
    "Six of the nine finals ask it, for 2 to 5 marks. Most of it is the RTD: how it works, or a temperature from a resistance or a bridge. The one class test that had it asked for the Seebeck effect.",
  recap: "write",
  stages: {
    metals: {
      label:
        "Resistance against temperature. Nickel is steep and bends up. Copper ends early. Platinum is an almost straight line up to a high temperature.",
      draw: [
        graph({
          ...heat,
          xName: "temperature",
          yName: "R / R_0",
          yMarks: [1],
          curves: [
            {
              f: (x) => 1 + 0.0055 * x + 0.0000067 * x * x,
              to: 310,
              part: "Ni",
            },
            { f: (x) => 1 + 0.0043 * x, to: 200, part: "Cu", dashed: true },
            {
              f: (x) => 1 + 0.0039 * x - 0.0000005775 * x * x,
              to: 620,
              part: "Pt",
              tone: "action",
            },
          ],
        }),
        text(350, 70, "nickel", { part: "Ni", at: "start" }),
        text(215, 245, "copper", { part: "Cu", at: "start" }),
        text(480, 180, "platinum", { part: "Pt", tone: "action", at: "start" }),
      ],
    },
    line: {
      label:
        "Two measured points, 120 ohm at 50 degrees and 140 ohm at 100 degrees. The line through them meets the axis at R zero, 100 ohm.",
      draw: [
        graph({ ...points, xName: "T in \u00b0C", yName: "R in \u03a9" }),
        line(x0, y0, ...at(125, 150), { part: "slope", tone: "action" }),
        dot(x1, y1, { part: "one" }),
        dot(x2, y2, { part: "two" }),
        dot(x0, y0, { part: "zero", tone: "action" }),
        path(`M${x1} ${y1}V340`, { part: "one", dashed: true }),
        path(`M${x2} ${y2}V340`, { part: "two", dashed: true }),
        text(x1, 370, "50", { part: "one", small: true }),
        text(x2, 370, "100", { part: "two", small: true }),
        text(x1, y1 - 32, "120", { part: "one" }),
        text(x2, y2 - 32, "140", { part: "two" }),
        text(x0 - 16, y0, "R_0", { part: "zero", tone: "action", at: "end" }),
      ],
    },
    bridge: {
      label:
        "An RTD in the lower left arm of a bridge. The three other arms are equal resistors.",
      draw: rtdBridge,
    },
    back: {
      steps: [
        "Share: $s = \\frac{1}{2} + V_o/V_s$",
        "Resistance: $R_T = R\\,\\frac{s}{1 - s}$",
        "Temperature: $T = \\frac{R_T/R_0 - 1}{\\alpha}$",
        "Power: $P = I^2R_T$",
      ],
    },
    ntc: {
      label:
        "Resistance against temperature. The thermistor falls quickly in a bent curve. The RTD rises slowly in a straight line.",
      draw: [
        graph({
          at: [80, 50, 520, 290],
          x: [0, 100],
          y: [0, 10],
          xName: "temperature",
          yName: "resistance",
          curves: [
            {
              f: (x) => 9.4 * Math.exp(-x / 26),
              part: "ntc",
              tone: "action",
            },
            { f: (x) => 2.6 + 0.0105 * x, part: "rtd", dashed: true },
          ],
        }),
        text(200, 130, "thermistor", {
          part: "ntc",
          tone: "action",
          at: "start",
        }),
        text(520, 215, "RTD", { part: "rtd" }),
      ],
    },
    couple: {
      label:
        "Two different metal wires joined at a hot point on the left. Their other ends are at a cold place, where a meter shows a small voltage.",
      draw: [
        path("M80 210L190 110H470", { part: "a" }),
        path("M80 210L190 310H470", { part: "b", tone: "action" }),
        dot(80, 210, { part: "hot" }),
        text(48, 256, "hot", { part: "hot" }),
        text(300, 78, "metal A", { part: "a" }),
        text(300, 344, "metal B", { part: "b", tone: "action" }),
        path("M470 60H530V360H470Z", { part: "cold", dashed: true }),
        text(500, 390, "cold", { part: "cold" }),
        path("M470 110H600V170M470 310H600V250", { part: "meter" }),
        circle(600, 210, 40, "V", { part: "meter", tone: "action" }),
      ],
    },
    glow: {
      label:
        "A hot steel block sends out radiation. A lens collects it on a detector, and a meter shows the temperature. Nothing touches the steel.",
      draw: [
        box(20, 140, 130, 140, ["hot", "steel"], { part: "steel" }),
        path("M160 210L330 90M160 210L330 330", {
          part: "rays",
          tone: "action",
        }),
        path("M330 90L480 210L330 330", { part: "rays", tone: "action" }),
        path("M330 70Q372 210 330 350Q288 210 330 70Z", { part: "lens" }),
        text(330, 385, "lens", { part: "lens" }),
        box(484, 165, 180, 90, "detector", { part: "detector" }),
        arrow(574, 258, 574, 310, { part: "detector" }),
        text(574, 336, "meter", { part: "detector" }),
      ],
    },
    compare: {
      head: ["Sensor", "°C", "Strong at"],
      rows: [
        ["RTD", "up to 850", "exact"],
        ["Thermistor", "up to 300", "sensitive"],
        ["Thermocouple", "up to 1700", "very hot"],
        ["Pyrometer", "above 600", "no contact"],
      ],
    },
    write: {
      steps: [
        "RTD: $R_T = R_0(1 + \\alpha T)$, platinum",
        "Two points: slope, $R_0$, then $\\alpha$",
        "Bridge: $\\frac{V_o}{V_s} = \\frac{R_T}{R + R_T} - \\frac{1}{2}$",
        "Thermistor: falls fast, small range",
        "Thermocouple: $V = S(T_h - T_c)$",
        "Pyrometer: radiation, no contact",
      ],
    },
  },
  scenes: [
    {
      id: "rtd",
      title: "Metal feels heat",
      lines: [
        {
          say: "Heat a metal wire. Its atoms shake more, the electrons hit them more often, and the resistance rises.",
          cue: "metals:Pt",
        },
        {
          say: "A resistance temperature detector, or RTD, uses this. The rise is almost a straight line.",
          cue: "metals:Ni,Cu,Pt",
          formula: "R_T = R_0(1 + \\alpha T)",
        },
        {
          say: "Nickel is the steepest, but its line bends. Copper is straight, but it soon reacts with the air.",
          cue: "metals:Ni,Cu",
        },
        {
          say: "Platinum stays straight and clean, even when it is very hot. So most of them are made of platinum, and are called PRT.",
          text: "Platinum stays straight and clean, even when it is very hot. So most of them are made of platinum, and are called PRTs: platinum resistance thermometers.",
          cue: "metals:Pt",
        },
      ],
    },
    {
      id: "line",
      title: "Two points, one line",
      lines: [
        {
          say: "Some problems give two resistances at two temperatures. Put both points on a line.",
          cue: "line:one,two",
        },
        {
          say: "Here twenty ohms more come with fifty degrees. So the slope is zero point four ohms for each degree.",
          text: "Here 20 Ω more come with 50 °C. So the slope is 0.4 Ω for each degree.",
          cue: "line:one,two,slope",
          formula: "\\dfrac{140 - 120}{100 - 50} = 0.4",
        },
        {
          say: "Go back along the line to zero degrees. That gives R zero. Then alpha is the slope over R zero.",
          text: "Go back along the line to 0 °C. That gives $R_0$. Then $\\alpha$ is the slope over $R_0$.",
          cue: "line:zero,slope",
          formula: "R_0 = 120 - 20 = 100 \\quad \\alpha = \\dfrac{0.4}{100}",
        },
        {
          say: "Look which temperature the given resistance belongs to. If it is twenty degrees, count the degrees from there.",
          text: "Look which temperature the given resistance belongs to. If it is 20 °C, count the degrees from there.",
          cue: "line:slope",
          formula: "R_T = R_{20}\\left[1 + \\alpha_{20}(T - 20)\\right]",
        },
      ],
      stop: {
        question:
          "A sensor has 100 Ω at 0 °C and $\\alpha = 0.004$ for each °C. It shows 130 Ω. How hot is it?",
        choices: ["30 °C", "75 °C", "325 °C", "7.5 °C"],
        answer: 1,
        because:
          "$130/100 = 1.3$, so $\\alpha T = 0.3$ and $T = 0.3/0.004 = 75$ °C.",
      },
    },
    {
      id: "bridge",
      title: "Read it with a bridge",
      lines: [
        {
          say: "A bridge turns the resistance into a voltage. The three other arms are equal.",
          cue: "bridge:b,meter",
        },
        {
          say: "A hot sensor gets more than half of the supply. The meter shows its share, minus one half.",
          cue: "bridge:a,b,meter",
          formula: "\\dfrac{V_o}{V_s} = \\dfrac{R_T}{R + R_T} - \\dfrac{1}{2}",
        },
        {
          say: "So walk back. From the voltage to the share, from the share to the resistance, and then to the temperature.",
          cue: "back:3",
        },
        {
          say: "The current also heats the sensor itself. This power has to stay small, or the sensor measures its own heat.",
          cue: "back:4",
          formula: "I = \\dfrac{V_s}{R + R_T}",
        },
      ],
    },
    {
      id: "others",
      title: "Three other sensors",
      lines: [
        {
          say: "A thermistor is a small bead of metal oxides. In the common kind, heat makes the resistance fall, and very fast.",
          cue: "ntc:ntc",
          formula:
            "R = R_0\\,e^{\\beta\\left(\\frac{1}{T} - \\frac{1}{T_0}\\right)}, \\; T \\text{ in K}",
        },
        {
          say: "So it notices tiny changes, but only in a small range. It guards batteries and motors against too much heat.",
          cue: "ntc:ntc,rtd",
        },
        {
          say: "A thermocouple is two different metals, joined at one end. Heat the joint, and a small voltage appears. This is the Seebeck effect.",
          cue: "couple:a,b,hot",
          formula: "",
        },
        {
          say: "The voltage follows the difference between the hot and the cold end. So you have to know the cold end too.",
          cue: "couple:hot,cold,meter",
          formula: "V = S\\,(T_h - T_c)",
        },
        {
          say: "A radiation pyrometer touches nothing. It collects the radiation of glowing steel with a lens. A thermal camera does this for a whole picture.",
          cue: "glow:steel,rays,lens,detector",
          formula: "",
        },
        {
          say: "To choose one, look at the range first, and then at what it does best.",
          cue: "compare",
        },
      ],
      stop: {
        question:
          "Both ends of a thermocouple are at 80 °C. What does its meter show?",
        choices: [
          "A voltage for 80 °C",
          "Zero",
          "Twice the voltage of one end",
          "A negative voltage",
        ],
        answer: 1,
        because:
          "It only feels the difference $T_h - T_c$, and that is zero here.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For an RTD, write why the resistance rises, the formula, and why platinum is best.",
          cue: "write:1",
        },
        {
          say: "With two points, find the slope, then R zero, then alpha.",
          text: "With two points, find the slope, then $R_0$, then $\\alpha$.",
          cue: "write:2",
        },
        {
          say: "With a bridge, draw it, find the share, and walk back to the temperature.",
          cue: "write:3",
        },
        {
          say: "For the other three, know one sentence on how they work, and one place where each fits.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const t = rand.of([50, 80, 120, 200]);
    const known = rand.of([120, 135, 160]);
    const back = (known / 100 - 1) / 0.0039;
    const [ta, ra, tb, rb, zero, alpha] = rand.of([
      [50, 60, 100, 70, 50, 0.004],
      [100, 75, 200, 100, 50, 0.005],
      [40, 116, 90, 136, 100, 0.004],
      [20, 220, 70, 270, 200, 0.005],
    ]);
    const out = rand.of([0.2, 0.4, 0.5, 0.6]);
    const share = 0.5 + out / 10;
    const rt = (100 * share) / (1 - share);
    return [
      number(
        `A platinum sensor has 100 Ω at 0 °C and $\\alpha = 0.0039$ for each °C. How big is its resistance at ${t} °C?`,
        100 * (1 + 0.0039 * t),
        "Ω",
        `$100(1 + 0.0039 \\times ${t}) = ${Number((100 * (1 + 0.0039 * t)).toFixed(2))}$ Ω.`,
        0.5,
      ),
      number(
        `A platinum sensor has 100 Ω at 0 °C and $\\alpha = 0.0039$ for each °C. It shows ${known} Ω. How hot is it, in °C?`,
        back,
        "°C",
        `$\\alpha T = ${known}/100 - 1 = ${Number((known / 100 - 1).toFixed(2))}$. Divided by 0.0039 this is ${back.toFixed(1)} °C.`,
      ),
      number(
        `A wire has ${ra} Ω at ${ta} °C and ${rb} Ω at ${tb} °C. How big is its resistance at 0 °C?`,
        zero,
        "Ω",
        `The slope is $(${rb} - ${ra})/(${tb} - ${ta}) = ${(rb - ra) / (tb - ta)}$ Ω for each °C. So $R_0 = ${ra} - ${(rb - ra) / (tb - ta)} \\times ${ta} = ${zero}$ Ω, and $\\alpha = ${alpha}$.`,
      ),
      number(
        `An RTD sits in a bridge with three arms of 100 Ω and a supply of 10 V. The meter shows ${out} V. How big is the RTD, in Ω?`,
        rt,
        "Ω",
        `Its share is $0.5 + ${out}/10 = ${share}$. So $R_T = 100 \\times ${share}/${Number((1 - share).toFixed(2))} = ${rt.toFixed(1)}$ Ω.`,
        1,
      ),
      sort(
        rand,
        "Which sensor fits each job?",
        {
          RTD: ["An exact reading in a food laboratory"],
          Thermistor: [
            "Small changes in a pack of batteries",
            "A cheap digital fever thermometer",
          ],
          Thermocouple: ["Inside a brick kiln at 1100 °C"],
          Pyrometer: ["A strip of glowing steel that moves"],
        },
        "The range decides first. Then: exact, sensitive, hot, or without contact.",
      ),
      choice(
        rand,
        "The common thermistor (NTC) gets warmer. What happens to its resistance?",
        [
          "It falls, fast at first and then more slowly",
          "It rises in a straight line",
          "It falls in a straight line",
          "It stays, and only the voltage changes",
        ],
        "In a metal oxide, heat sets more charge carriers free. The curve is exponential, so it needs a table or a formula to read it.",
      ),
    ];
  },
  written: [
    (rand) => {
      const out = rand.of([0.45, 0.6, 0.75]);
      const share = 0.5 + out / 12;
      const rt = (100 * share) / (1 - share);
      const temp = (rt / 100 - 1) / 0.0039;
      const amps = 12 / (100 + rt);
      return {
        ask: `An RTD is one arm of a bridge. The three other arms are 100 Ω, and the supply is 12 V. The meter shows ${out} V. The RTD has 100 Ω at 0 °C and $\\alpha = 0.0039\\ ^\\circ\\mathrm{C}^{-1}$. Find its temperature and the power lost in it.`,
        guide: [
          [
            1,
            "The bridge with the RTD in one arm, and $\\frac{V_o}{V_s} = \\frac{R_T}{R + R_T} - \\frac{1}{2}$",
          ],
          [
            1,
            `$\\frac{R_T}{100 + R_T} = 0.5 + ${out}/12 = ${share}$, so $R_T = ${rt.toFixed(2)}$ Ω`,
          ],
          [
            1,
            `$T = \\frac{${rt.toFixed(2)}/100 - 1}{0.0039} = ${temp.toFixed(1)}$ °C`,
          ],
          [
            1,
            `$I = \\frac{12}{100 + ${rt.toFixed(2)}} = ${(amps * 1000).toFixed(1)}$ mA, so $P = I^2R_T = ${(amps * amps * rt).toFixed(3)}$ W`,
          ],
        ],
        figure: { label: "An RTD in a bridge.", draw: rtdBridge },
      };
    },
    () => ({
      ask: "The motor of a rice mill has to switch off before its winding is too hot. Suggest a sensor, explain how it works, and show how it stops the motor.",
      guide: [
        [
          1,
          "A thermistor (NTC), pressed into the winding: small, cheap and very sensitive in this range",
        ],
        [
          1,
          "Its resistance falls fast as it gets hotter: $R = R_0\\,e^{\\beta(1/T - 1/T_0)}$",
        ],
        [
          1,
          "Circuit: a divider or bridge gives a voltage, and a comparator compares it with the voltage of the limit",
        ],
        [
          1,
          "Above the limit a relay opens and cuts the supply. It closes again only when the winding is cool",
        ],
      ],
    }),
  ],
  past: {
    test: ["bf1aa88e-3d2d-4b29-b638-a199ee7f2917"],
    final: [
      "8a67f447-702b-475d-befd-ea39ca26a549",
      "5c491d8c-8bae-498f-8796-18fc8ffc3c29",
      "b9ee431f-2c12-4e8f-a341-e809893eb5f1",
      "e9253941-f2ca-4606-91d9-66f5cac53758",
      "1136d233-7387-46b5-8768-4d219c97ba0f",
      "55c4f63e-1139-4bb0-a653-f3958271f785",
    ],
  },
};
export default lesson;
