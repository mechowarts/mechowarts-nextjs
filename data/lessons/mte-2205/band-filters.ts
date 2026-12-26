import {
  arrow,
  box,
  capacitor,
  circle,
  dot,
  graph,
  ground,
  line,
  path,
  resistor,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { amp, inverting } from "./parts";

const one = inverting({ front: true, back: true });

/** Both corners of the drawings, in decades of the frequency. */
const f1 = 2.3;
const f2 = 3.7;
const low = (d: number, at: number) => 1 / Math.sqrt(1 + 100 ** (d - at));
const high = (d: number, at: number) => 1 / Math.sqrt(1 + 100 ** (at - d));
/** A low pass up to f1 and a high pass from f2, added as vectors. */
const notch = (d: number) => {
  const w1 = 10 ** (d - f1);
  const w2 = 10 ** (d - f2);
  return (
    Math.hypot(1 - w1 * w2, 2 * w2) / (Math.hypot(1, w1) * Math.hypot(1, w2))
  );
};

const axes = { at: [80, 40, 540, 290], x: [1, 5], y: [0, 1.15] } as const;
const edge = (d: number, name: string, part: string): Draw => {
  const x = Math.round(80 + ((d - 1) / 4) * 540);
  return [
    path(`M${x} 70V330`, { part, dashed: true }),
    text(x, 362, name, { part }),
  ];
};

/** The second order low pass around one op-amp. */
const second: Draw = [
  text(38, 175, "v_i", { part: "rc", tone: "action" }),
  resistor(66, 175, 134, "R", { part: "rc" }),
  resistor(200, 175, 130, "R", { part: "rc" }),
  line(330, 175, 410, 175, { part: "rc" }),
  capacitor(330, 175, 95, "C", { down: true, other: true, part: "rc" }),
  ground(330, 270, { part: "rc" }),
  dot(200, 175, { part: "rc" }),
  dot(330, 175, { part: "rc" }),
  path("M200 175V70", { part: "rc" }),
  capacitor(200, 70, 360, "C", { part: "rc" }),
  path("M560 70V200", { part: "rc" }),
  amp(500, 200, { plusUp: true, part: "amp" }),
  line(500, 200, 620, 200, { part: "amp" }),
  text(648, 200, "v_o", { part: "amp", tone: "action" }),
  dot(560, 200, { part: "amp" }),
  path("M410 225H380V280M560 200V280", { part: "gain" }),
  resistor(380, 280, 180, "R_f", { other: true, part: "gain" }),
  resistor(380, 280, 95, "R_a", { down: true, other: true, part: "gain" }),
  ground(380, 375, { part: "gain" }),
  dot(380, 280, { part: "gain" }),
];

const lesson: Lesson = {
  id: "band-filters",
  course: "MTE 2205",
  title: "Band filters and higher order",
  topics: [
    "band pass and band reject filters",
    "Second order active finite and infinite gain low pass",
  ],
  asked:
    "Seven finals from 2015 to 2023 ask a band filter or a higher order, for 3 to 5 marks a part. A class test of 2023 gave 10 marks for one band pass design.",
  recap: "write",
  stages: {
    pass: {
      label:
        "The gain of a band pass filter over the frequency. The high pass sets the lower corner f 1, the low pass sets the upper corner f 2. Only the frequencies between them come through.",
      draw: [
        graph({
          at: [...axes.at],
          x: [...axes.x],
          y: [...axes.y],
          xName: "",
          yName: "gain",
          curves: [
            {
              f: (d) => high(d, f1),
              part: "high",
              dashed: true,
            },
            { f: (d) => low(d, f2), part: "low", dashed: true },
            {
              f: (d) => low(d, f2) * high(d, f1),
              part: "band",
              tone: "action",
            },
          ],
        }),
        edge(f1, "f_1", "high"),
        edge(f2, "f_2", "low"),
        text(350, 200, "this band", { part: "band", tone: "action" }),
      ],
    },
    row: {
      label: "Three stages in a row: a low pass, a high pass and an amplifier.",
      draw: [
        text(24, 190, "v_i", { part: "low", tone: "action" }),
        arrow(48, 190, 86, 190, { part: "low" }),
        box(90, 140, 140, 100, ["low pass", "up to f_2"], { part: "low" }),
        arrow(230, 190, 256, 190, { part: "high" }),
        box(260, 140, 140, 100, ["high pass", "from f_1"], { part: "high" }),
        arrow(400, 190, 426, 190, { part: "gain" }),
        box(430, 140, 166, 100, ["amplifier", "gain K"], { part: "gain" }),
        arrow(596, 190, 626, 190, { part: "gain" }),
        text(652, 190, "v_o", { part: "gain", tone: "action" }),
      ],
    },
    one: {
      label:
        "A band pass filter with one op-amp. C i and R i lie in the input, R f and C f side by side in the feedback.",
      draw: one,
    },
    stop: {
      label:
        "The gain of a band stop filter. It is high below f 1 and above f 2, and small between them.",
      draw: [
        graph({
          at: [...axes.at],
          x: [...axes.x],
          y: [...axes.y],
          xName: "",
          yName: "gain",
          curves: [{ f: notch, part: "band", tone: "action" }],
        }),
        edge(f1, "f_1", "low"),
        edge(f2, "f_2", "high"),
        text(350, 130, "stopped", { part: "band", tone: "action" }),
      ],
    },
    side: {
      label:
        "The input goes to a low pass and a high pass side by side. A summing amplifier adds what comes out of them.",
      draw: [
        text(34, 200, "v_i", { part: "low high", tone: "action" }),
        path("M60 200H110M110 90V310", { part: "low high" }),
        dot(110, 200, { part: "low high" }),
        arrow(110, 90, 166, 90, { part: "low" }),
        box(170, 40, 200, 100, ["low pass", "up to f_1"], { part: "low" }),
        arrow(110, 310, 166, 310, { part: "high" }),
        box(170, 260, 200, 100, ["high pass", "from f_2"], { part: "high" }),
        path("M370 90H470V158M370 310H470V242", { part: "sum" }),
        circle(470, 200, 42, "+", { part: "sum", tone: "action" }),
        arrow(512, 200, 596, 200, { part: "sum" }),
        text(624, 200, "v_o", { part: "sum", tone: "action" }),
      ],
    },
    slopes: {
      label:
        "The gain in decibels falls after the cut-off by 20 decibels in each decade for the first order, by 40 for the second and by 60 for the third.",
      draw: [
        graph({
          at: [110, 40, 500, 300],
          x: [0, 2.4],
          y: [-66, 6],
          xName: "",
          yName: "dB",
          curves: [
            {
              f: (d) => -10 * Math.log10(1 + 100 ** (d - 1)),
              part: "first",
            },
            {
              f: (d) => -10 * Math.log10(1 + 100 ** (2 * (d - 1))),
              part: "second",
              tone: "action",
            },
            {
              f: (d) => -10 * Math.log10(1 + 100 ** (3 * (d - 1))),
              part: "third",
            },
          ],
          yMarks: [-20, -40, -60],
        }),
        text(318, 30, "f_c", { part: "axis" }),
        path("M318 52V340", { part: "axis", dashed: true, tone: "soft" }),
        text(610, 124, "order 1", { part: "first" }),
        text(604, 224, "2", { part: "second", tone: "action" }),
        text(490, 316, "3", { part: "third", at: "start" }),
      ],
    },
    second: {
      label:
        "A second order low pass filter. Two resistors R in a row lead to the plus input. One capacitor goes to ground, the other one back from the output. R f and R a set the gain.",
      draw: second,
    },
    write: {
      steps: [
        "Band pass: low and high pass in a row",
        "Band stop: side by side, then add",
        "$BW = f_2 - f_1$, $f_0 = \\sqrt{f_1f_2}$",
        "Each corner: $f = \\frac{1}{2\\pi RC}$",
        "Order $n$: $20n$ dB per decade",
        "Second order: $K = 3 - \\frac{1}{Q}$",
      ],
    },
  },
  scenes: [
    {
      id: "pass",
      title: "Only the middle comes through",
      lines: [
        {
          say: "A radio wants one band, without what lies below or above it. A band pass filter does this with two simple filters in a row.",
          cue: "pass:band",
        },
        {
          say: "The high pass sets the lower corner. The low pass sets the upper corner.",
          cue: "pass:high,low",
        },
        {
          say: "A third stage gives the gain. Every corner has its own resistor and capacitor.",
          cue: "row:low,high,gain",
          formula:
            "f_2 = \\dfrac{1}{2\\pi RC_1} \\quad f_1 = \\dfrac{1}{2\\pi RC_2}",
        },
        {
          say: "The bandwidth is the distance between the corners. The centre is the root of their product.",
          cue: "pass:band,high,low",
          formula: "BW = f_2 - f_1 \\quad f_0 = \\sqrt{f_1f_2}",
        },
        {
          say: "At the centre both filters still take away a little. So the gain there is somewhat smaller than K.",
          text: "At the centre both filters still take away a little. So the gain there is somewhat smaller than $K$.",
          cue: "pass:band",
          formula: "\\left|H(f_0)\\right| = K\\,\\dfrac{f_2}{f_1 + f_2}",
        },
      ],
      stop: {
        question:
          "A band pass filter has corners at 200 Hz and 1800 Hz. What are its bandwidth and its centre?",
        choices: [
          "1600 Hz and 600 Hz",
          "1600 Hz and 1000 Hz",
          "2000 Hz and 600 Hz",
          "9 Hz and 1000 Hz",
        ],
        answer: 0,
        because:
          "$1800 - 200 = 1600$ and $\\sqrt{200 \\times 1800} = 600$. The value 1000 is the plain average. On a scale of decades the middle is the root.",
      },
    },
    {
      id: "one",
      title: "With one op-amp",
      lines: [
        {
          say: "One op-amp can do it too. The capacitor in front stops slow signals, and the one in the feedback stops fast signals.",
          cue: "one:cap,in,back",
          formula: "H = -\\dfrac{sR_fC_i}{(1 + sR_iC_i)(1 + sR_fC_f)}",
        },
        {
          say: "Test it: at zero the gain is zero, and at infinity again. So it must be a band pass.",
          cue: "one:cap",
        },
      ],
    },
    {
      id: "stop",
      title: "Only the middle is stopped",
      lines: [
        {
          say: "A band stop filter does the opposite. Hum from the mains lies in the middle of your signal, and only that has to go.",
          cue: "stop:band",
        },
        {
          say: "In a row, the two filters would now stop everything. So they stand side by side, and an op-amp adds their outputs.",
          cue: "side:low,high,sum",
        },
        {
          say: "Now the low pass has the lower corner, and the high pass has the upper one.",
          cue: "stop:low,high",
        },
        {
          say: "A very narrow band stop is a notch filter. The twin T circuit gives it, and stops this one frequency.",
          cue: "stop:band",
          formula: "f_N = \\dfrac{1}{2\\pi RC}",
        },
      ],
    },
    {
      id: "order",
      title: "A steeper slope",
      lines: [
        {
          say: "The order tells how steep a filter falls. Each order adds twenty decibels in every decade.",
          cue: "slopes:first,second,third,axis",
        },
        {
          say: "So a higher order cuts noise that lies close to the signal. It costs more parts, and more delay.",
          cue: "slopes:second,third",
        },
        {
          say: "One op-amp gives the second order. Two equal pairs of R and C set the cut-off.",
          cue: "second:rc",
          formula: "f_c = \\dfrac{1}{2\\pi RC}",
        },
        {
          say: "The gain decides the shape near the corner, called Q. At a gain of one point five nine the curve is as flat as it can be. Close to three it swings.",
          cue: "second:gain,amp",
          formula: "K = 1 + \\dfrac{R_f}{R_a} = 3 - \\dfrac{1}{Q}",
        },
      ],
      stop: {
        question:
          "A signal lies ten times above the cut-off of a second order low pass. How much weaker does it get?",
        choices: [
          "About 100 times",
          "About 10 times",
          "About 20 times",
          "About 40 times",
        ],
        answer: 0,
        because:
          "Ten times is one decade, so the second order takes away 40 dB. In volts, 40 dB is a factor of 100.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Say first which band passes, and draw its gain.",
          cue: "pass:band,high,low",
        },
        {
          say: "For a band pass, put a low pass, a high pass and an amplifier in a row. For a band stop, put them side by side and add.",
          cue: "write:2",
        },
        {
          say: "Choose one resistor, and find a capacitor for each corner. Then give the bandwidth, the centre and the gain.",
          cue: "write:4",
        },
        {
          say: "For the order, write the slope, and what a higher order costs. For the second order, find the gain from Q.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [a, b] = rand.of([
      [100, 900],
      [400, 1600],
      [250, 4000],
      [300, 1200],
    ]);
    const corner = rand.of([300, 600, 1500, 2500]);
    const c = 1e6 / (2 * Math.PI * 10 * corner);
    const hum = rand.of([50, 60, 100, 400]);
    const r = 1e4 / (2 * Math.PI * hum);
    const [q, k] = rand.of([
      [1, 2],
      [2, 2.5],
      [4, 2.75],
      [10, 2.9],
    ]);
    const n = rand.of([3, 4, 5]);
    const [g, x, y] = rand.of([
      [10, 1, 4],
      [6, 2, 10],
      [20, 1, 9],
    ]);
    return [
      number(
        `A band pass filter has its corners at ${a} Hz and ${b} Hz. Where is its centre frequency, in Hz?`,
        Math.sqrt(a * b),
        "Hz",
        `$f_0 = \\sqrt{${a} \\times ${b}} = ${Math.sqrt(a * b)}$ Hz. The bandwidth is ${b - a} Hz.`,
      ),
      number(
        `A stage of a band filter needs its corner at ${corner} Hz. You choose $R$ = 10 kΩ. Which $C$ fits, in nF?`,
        c,
        "nF",
        `$C = \\frac{1}{2\\pi fR} = \\frac{1}{2\\pi \\times ${corner} \\times 10^4} = ${Number(c.toPrecision(3))}$ nF.`,
      ),
      number(
        `Hum of ${hum} Hz has to go. A twin-T notch filter is built with $C$ = 100 nF. Which $R$ does it need, in kΩ?`,
        r,
        "kΩ",
        `$R = \\frac{1}{2\\pi f_NC} = \\frac{1}{2\\pi \\times ${hum} \\times 10^{-7}} = ${Number(r.toPrecision(4))}$ kΩ.`,
      ),
      number(
        `A second order low pass with equal $R$ and equal $C$ needs $Q$ = ${q}. You take $R_a$ = 10 kΩ. Which $R_f$ does it need, in kΩ?`,
        10 * (k - 1),
        "kΩ",
        `$K = 3 - \\frac{1}{${q}} = ${k}$, and $K = 1 + \\frac{R_f}{R_a}$. So $R_f = ${Number((k - 1).toFixed(2))} \\times 10 = ${Number((10 * (k - 1)).toFixed(1))}$ kΩ.`,
      ),
      number(
        `A filter falls by ${20 * n} dB in each decade. Of which order is it?`,
        n,
        "",
        `Each order gives 20 dB per decade: $\\frac{${20 * n}}{20} = ${n}$.`,
        0.1,
      ),
      number(
        `A band pass is made of $\\frac{${y}}{s + ${y}}$, $\\frac{s}{s + ${x}}$ and an amplifier of gain ${g}. How big is its gain at the centre?`,
        (g * y) / (x + y),
        "",
        `At $\\omega_0 = \\sqrt{\\omega_1\\omega_2}$ the gain is $K\\frac{\\omega_2}{\\omega_1 + \\omega_2} = ${g} \\times \\frac{${y}}{${x + y}} = ${Number(((g * y) / (x + y)).toFixed(2))}$. It is below ${g}, because both slopes still take a little.`,
      ),
      sort(
        rand,
        "Which filter does each job?",
        {
          "Band pass": [
            "Choose one radio station",
            "Keep the waves of the brain between 8 and 13 Hz",
          ],
          "Band stop": ["Take the 50 Hz hum out of a heart signal"],
          "Low pass": ["Remove fast noise from a temperature signal"],
          "High pass": ["Remove the slow drift of an electrode"],
        },
        "Ask which part you want to keep: a band, everything but a band, the slow part or the fast part.",
      ),
      choice(
        rand,
        "Why can the low pass and the high pass of a band stop filter not stand in a row?",
        [
          "The low pass would stop what the high pass lets through",
          "Their gains would add up to more than 1",
          "The op-amps would load each other",
          "A row always needs a third stage",
        ],
        "The low pass keeps what is below $f_1$, and the high pass what is above $f_2$. In a row nothing gets through both. Side by side, each one brings its own part.",
      ),
      order(
        rand,
        "Put the steps of a band pass design in order.",
        [
          "Read both corners and the gain from the task",
          "Choose one $R$ for both filters",
          "Find a $C$ for each corner",
          "Choose $R_f$ and $R_i$ for the gain",
          "Draw the three stages with their values",
        ],
        "The corners fix $C$ once $R$ is chosen. The gain sits in its own stage, so it comes last.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [lo, hi, k] = rand.of([
        [200, 2000, 20],
        [300, 1500, 8],
        [400, 3600, 15],
      ]);
      const cap = (f: number) =>
        Number((1e6 / (2 * Math.PI * f * 20)).toPrecision(3));
      return {
        ask: `Design an active band pass filter that keeps the band from ${lo} Hz to ${hi} Hz and has a gain of ${k}. Use resistors of 20 kΩ in both filter stages. Give its bandwidth and its centre frequency as well.`,
        guide: [
          [
            1,
            "A low pass, a high pass and an inverting amplifier in a row, as a circuit",
          ],
          [
            1,
            `The low pass has the upper corner: $C_1 = \\frac{1}{2\\pi \\times ${hi} \\times 20 \\times 10^3} = ${cap(hi)}$ nF`,
          ],
          [
            1,
            `The high pass has the lower corner: $C_2 = \\frac{1}{2\\pi \\times ${lo} \\times 20 \\times 10^3} = ${cap(lo)}$ nF`,
          ],
          [
            1,
            `The amplifier: $\\frac{R_f}{R_i} = ${k}$, for example ${k} kΩ and 1 kΩ`,
          ],
          [
            1,
            `$BW = ${hi - lo}$ Hz and $f_0 = \\sqrt{${lo} \\times ${hi}} = ${Number(Math.sqrt(lo * hi).toFixed(0))}$ Hz`,
          ],
        ],
      };
    },
    () => ({
      ask: "An inverting op-amp has $R_i$ and $C_i$ in a row at its input, and $R_f$ beside $C_f$ in its feedback. Derive $H(s)$ and prove that it is a band pass. How would a higher order change its curve?",
      figure: { label: "An op-amp with two capacitors.", draw: one },
      guide: [
        [
          1,
          "$Z_i = \\frac{1 + sR_iC_i}{sC_i}$ and $Z_f = \\frac{R_f}{1 + sR_fC_f}$",
        ],
        [
          1,
          "$H = -\\frac{Z_f}{Z_i} = -\\frac{sR_fC_i}{(1 + sR_iC_i)(1 + sR_fC_f)}$",
        ],
        [
          1,
          "$H$ is zero at $s = 0$ and at $s = \\infty$, so it is a band pass",
        ],
        [
          1,
          "Each order makes the slope 20 dB per decade steeper, so it cuts nearer to the corner. It needs more parts and adds delay",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "8ab6c331-94e0-4d61-97ed-7c31d073c50e",
      "bf1145cc-07e5-4a99-93db-30df07e6b2c0",
      "ae8b9b4d-1f88-4155-905b-e46d3e012b7b",
    ],
    final: [
      "94f8af72-e116-440f-a0cc-3e63daef0faa",
      "cbe20d16-265b-4971-9954-081cf44cf841",
      "3d66945c-338a-4ccf-8077-beb7bade8324",
      "9c565b29-65d7-436a-a8d9-69aa06d68bb2",
      "24e2ce50-1498-4829-9326-719de22fb65d",
      "df8b8df0-95db-4e37-94fc-fb3bb78becfb",
    ],
  },
};
export default lesson;
