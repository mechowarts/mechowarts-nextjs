import { dot, graph, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { inverting } from "./parts";

const lowPass: Draw = inverting({ back: true });
const highPass: Draw = inverting({ front: true });

/** The gain of a first order filter with top 1 and cut-off 10^3, over decades. */
const low = (d: number) => 1 / Math.sqrt(1 + 100 ** (d - 3));
const high = (d: number) => 1 / Math.sqrt(1 + 100 ** (3 - d));

const curve = (
  f: (d: number) => number,
  name: string,
  side: "left" | "right",
) =>
  [
    graph({
      at: [90, 50, 520, 290],
      x: [1, 5],
      y: [0, 1.15],
      xName: "frequency",
      yName: "gain",
      curves: [{ f, part: "curve", tone: "action" }],
    }),
    path("M350 50V340", { part: "cut", dashed: true }),
    text(350, 372, "f_c", { part: "cut" }),
    text(76, 88, name, { part: "top", at: "end" }),
    path("M90 88H350", { part: "top", dashed: true, tone: "soft" }),
    dot(350, Math.round(340 - (290 * 0.707) / 1.15), { part: "cut" }),
    text(side === "left" ? 372 : 332, 146, `0.707${name}`, {
      part: "cut",
      at: side === "left" ? "start" : "end",
    }),
  ] satisfies Draw;

const lesson: Lesson = {
  id: "active-filters",
  course: "MTE 2205",
  title: "Low pass and high pass filters",
  topics: [
    "Active Filters: First order filters",
    "High pass",
    "Analog signal filters",
  ],
  asked:
    "Every final since 2015 has a filter question, for 3 to 8 marks. All class tests from 2020 to 2023 had one too: define a filter, find a transfer function and its type, or design a high pass.",
  recap: "write",
  stages: {
    response: {
      label:
        "The gain of a low pass filter over the frequency. It is flat at first, at the cut-off it has fallen to 0.707 of its top, and then it goes to zero. A dashed line shows the ideal filter, which falls at once.",
      draw: [
        curve(low, "K", "left"),
        path("M90 88H350V340H600", { part: "ideal", dashed: true }),
        text(180, 230, "pass band", { part: "pass" }),
        text(530, 236, "stop band", { part: "stop" }),
      ],
    },
    kinds: {
      head: ["", "Passive", "Active"],
      rows: [
        ["Made of", "R, L, C", "op-amp, R, C"],
        ["Gain", "at most 1", "can be more"],
        ["A load", "moves $f_c$", "does nothing"],
        ["Supply", "none", "needed"],
      ],
    },
    low: {
      label:
        "A low pass filter. The input goes through R i to the minus input of an op-amp. R f and the capacitor C lie side by side in the feedback.",
      draw: lowPass,
    },
    high: {
      label:
        "A high pass filter. The input goes through a capacitor C and R i to the minus input of an op-amp. R f is the feedback.",
      draw: highPass,
    },
    rising: {
      label:
        "The gain of a high pass filter. It starts at zero, reaches 0.707 of its top at the cut-off, and is flat after that.",
      draw: curve(high, "K", "right"),
    },
    type: {
      head: ["$H$ at $s = 0$", "$H$ at $s = \\infty$", "Type"],
      rows: [
        ["$K$", "0", "low pass"],
        ["0", "$K$", "high pass"],
        ["0", "0", "band pass"],
        ["$K$", "$K$", "band stop"],
      ],
    },
    write: {
      steps: [
        "Define filter, pass band, cut-off",
        "Impedances, then $H = -Z_f/Z_i$",
        "$s = 0$ and $s = \\infty$ tell the type",
        "Low pass: $f_c = \\frac{1}{2\\pi R_f C}$",
        "High pass: $f_c = \\frac{1}{2\\pi R_i C}$",
        "Gain in the pass band: $R_f/R_i$",
      ],
    },
  },
  scenes: [
    {
      id: "filter",
      title: "Pass some, stop the rest",
      lines: [
        {
          say: "Your sensor gives a slow signal, with fast noise on top. A filter lets the slow part pass and stops the fast part.",
          cue: "response:curve,pass,stop",
        },
        {
          say: "An ideal filter would fall like a wall. A real one has a slope.",
          cue: "response:ideal,curve",
        },
        {
          say: "The cut-off frequency is the border. There the gain has fallen to zero point seven of its top. That is three decibels less.",
          cue: "response:curve,cut,top",
          formula: "\\left|H(f_c)\\right| = \\dfrac{K}{\\sqrt 2} = 0.707K",
        },
      ],
    },
    {
      id: "kinds",
      title: "Passive or active",
      lines: [
        {
          say: "Resistors, coils and capacitors alone make a passive filter. With an op-amp it is active: it can amplify, and it needs no coil.",
          cue: "kinds:2",
        },
        {
          say: "Its output is also strong. So the next circuit does not move the cut-off.",
          cue: "kinds",
        },
      ],
    },
    {
      id: "low",
      title: "Low pass",
      lines: [
        {
          say: "Put a capacitor beside the feedback resistor. For slow signals the capacitor is like an open wire, so the gain is R f over R i.",
          text: "Put a capacitor beside the feedback resistor. For slow signals the capacitor is like an open wire, so the gain is $R_f/R_i$.",
          cue: "low:in,rf,cap",
        },
        {
          say: "For fast signals it is like a closed wire. The output is tied to the virtual ground, and the gain is zero.",
          cue: "low:cap,amp",
        },
        {
          say: "For the formula, divide the feedback impedance by the input impedance. The minus sign comes from the minus input.",
          cue: "low:back,cap,in",
          formula:
            "H = -\\dfrac{Z_f}{Z_i} = -\\dfrac{R_f}{R_i}\\cdot\\dfrac{1}{1 + sR_fC}",
        },
        {
          say: "The cut-off comes from the resistor beside the capacitor.",
          cue: "low:rf,cap",
          formula: "f_c = \\dfrac{1}{2\\pi R_fC}",
        },
      ],
      stop: {
        question: "You double $R_i$ of this low pass filter. What happens?",
        choices: [
          "The gain halves, the cut-off stays",
          "The gain stays, the cut-off halves",
          "Both halve",
          "The gain doubles, the cut-off stays",
        ],
        answer: 0,
        because:
          "$R_i$ is only in the gain $R_f/R_i$. The cut-off holds $R_f$ and $C$ alone.",
      },
    },
    {
      id: "high",
      title: "High pass",
      lines: [
        {
          say: "Now put the capacitor in front. It stops slow signals, and fast ones go through it.",
          cue: "high:cap,in",
        },
        {
          say: "So the gain climbs from zero, and stays flat after the cut-off.",
          cue: "rising:curve,cut,top",
        },
        {
          say: "The input impedance is now R i and the capacitor in a row. So the cut-off comes from R i.",
          text: "The input impedance is now $R_i$ and the capacitor in a row. So the cut-off comes from $R_i$.",
          cue: "high:cap,in,back",
          formula:
            "H = -\\dfrac{sR_fC}{1 + sR_iC} \\quad f_c = \\dfrac{1}{2\\pi R_iC}",
        },
      ],
      stop: {
        question:
          "A high pass filter has $R_i$ = 1 kΩ, $R_f$ = 8 kΩ and $C$ = 1 µF. What are its top gain and cut-off?",
        choices: [
          "8 and 159 Hz",
          "8 and 20 Hz",
          "8 and 1000 Hz",
          "0.125 and 159 Hz",
        ],
        answer: 0,
        because:
          "The gain is $\\frac{8}{1}$. $f_c = \\frac{1}{2\\pi \\times 10^3 \\times 10^{-6}} = 159$ Hz. The value 1000 is in radians per second.",
      },
    },
    {
      id: "type",
      title: "Which type is it?",
      lines: [
        {
          say: "Often the exam gives a circuit you have never seen. Find its transfer function. Then try two frequencies: zero, and infinity.",
          cue: "type",
        },
        {
          say: "Does only the slow end pass? Low pass. Only the fast end? High pass.",
          cue: "type:2",
        },
        {
          say: "You may also have to find the condition for a high pass. Then make the value at zero vanish, and solve that for the resistors.",
          cue: "type:2",
        },
        {
          say: "To design from a given function, make the constant below equal to one. Then compare it with the formula, piece by piece.",
          cue: "type",
          formula: "\\dfrac{30s}{5 + s} = \\dfrac{6s}{1 + 0.2s}",
        },
        {
          say: "Here R i times C is zero point two seconds, and R f times C is six seconds. Choose the capacitor, and both resistors follow.",
          text: "Here $R_iC$ is 0.2 s, and $R_fC$ is 6 s. Choose the capacitor, and both resistors follow.",
          cue: "high:cap,in,back",
          formula: "K = \\dfrac{R_f}{R_i} = \\dfrac{6}{0.2} = 30",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Define the filter, its pass band, and its cut-off, with the small graph.",
          cue: "write:1",
        },
        {
          say: "Draw the circuit, write both impedances, and divide them.",
          cue: "write:2",
        },
        {
          say: "Say the type with the values at zero and at infinity.",
          cue: "write:3",
        },
        {
          say: "For a design, choose the capacitor. Its resistor comes from the cut-off, and the other one from the gain.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const rf = rand.of([10, 22, 47]);
    const c1 = rand.of([10, 22, 100]);
    const f1 = 1e6 / (2 * Math.PI * rf * c1);
    const k = rand.of([4, 6, 8, 12]);
    const fc = rand.of([200, 500, 800, 3000]);
    const ri = 1e6 / (2 * Math.PI * fc * 10);
    const [b, a, n] = rand.of([
      [60, 4, 2],
      [90, 5, 3],
      [80, 2, 8],
      [120, 10, 4],
    ]);
    return [
      number(
        `An active low pass filter has $R_f$ = ${rf} kΩ and $C$ = ${c1} nF in its feedback. What is its cut-off frequency, in Hz?`,
        f1,
        "Hz",
        `$f_c = \\frac{1}{2\\pi R_fC} = \\frac{1}{2\\pi \\times ${rf} \\times 10^3 \\times ${c1} \\times 10^{-9}} = ${Number(f1.toPrecision(4))}$ Hz.`,
      ),
      number(
        `You design a high pass filter with a cut-off of ${fc} Hz and choose $C$ = 10 nF. Which $R_i$ do you need, in kΩ?`,
        ri,
        "kΩ",
        `$R_i = \\frac{1}{2\\pi f_cC} = \\frac{1}{2\\pi \\times ${fc} \\times 10^{-8}} = ${Number(ri.toPrecision(4))}$ kΩ.`,
      ),
      number(
        `A high pass filter has $R_i$ = ${Number(ri.toPrecision(4))} kΩ and has to amplify fast signals ${k} times. Which $R_f$ do you need, in kΩ?`,
        k * ri,
        "kΩ",
        `$R_f = K R_i = ${k} \\times ${Number(ri.toPrecision(4))} = ${Number((k * ri).toPrecision(4))}$ kΩ.`,
      ),
      choice(
        rand,
        "A circuit has $H(s) = \\frac{(R_a - R_b) + sR_aR_bC}{R_a(1 + sR_bC)}$. When is it a high pass filter?",
        ["$R_a = R_b$", "$R_a = 2R_b$", "$R_b = 2R_a$", "$R_a > R_b$"],
        "At $s = 0$ the gain is $\\frac{R_a - R_b}{R_a}$. It is zero only if both are equal. For fast signals the gain is 1, so these pass.",
      ),
      number(
        `A high pass filter has $H(s) = \\frac{${b}s}{${a} + ${n}s}$. How big is its gain for very fast signals?`,
        b / n,
        "",
        `For a very big $s$ the ${a} does not count: $\\frac{${b}s}{${n}s} = ${b / n}$. The cut-off is $\\frac{${a}}{${n}} = ${Number((a / n).toFixed(2))}$ rad/s.`,
      ),
      sort(
        rand,
        "Which type is each transfer function?",
        {
          "Low pass": ["$\\frac{9}{3 + s}$", "$\\frac{4}{s + 0.5}$"],
          "High pass": ["$\\frac{5s}{2 + s}$", "$\\frac{s}{s + 40}$"],
          "Band pass": ["$\\frac{7s}{s^2 + 3s + 1}$"],
        },
        "Set $s$ to zero, and then very big. A low pass keeps only the first value, a high pass only the second, and a band pass neither.",
      ),
      choice(
        rand,
        "Why does an active filter keep its cut-off when you connect the next circuit?",
        [
          "The output of the op-amp has a very small resistance",
          "The capacitor holds its charge",
          "It has a gain above 1",
          "The op-amp has its own supply",
        ],
        "A load on a passive filter lies beside its resistor or capacitor, and changes the divider. The op-amp stands between them.",
      ),
      order(
        rand,
        "Put the steps of a high pass design in order.",
        [
          "Choose a common value for $C$",
          "Find $R_i$ from the cut-off frequency",
          "Find $R_f$ from the gain",
          "Draw the circuit with its values",
          "Check $H$ at $s = 0$ and $s = \\infty$",
        ],
        "$C$ comes first, because there are few values to buy. $R_i$ fixes the cut-off, and only then $R_f$ can fix the gain.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [p, q, r] = rand.of([
        [40, 2, 4],
        [90, 3, 6],
        [60, 5, 2],
      ]);
      // (p s) / (q + r s) = (p/q) s / (1 + (r/q) s)
      const tf = p / q;
      const ti = r / q;
      const ri = ti * 100;
      const rf = tf * 100;
      const say = (kilo: number) =>
        kilo >= 1000 ? `${Number((kilo / 1000).toFixed(2))} MΩ` : `${kilo} kΩ`;
      return {
        ask: `An active filter needs the transfer function $H(s) = \\frac{${p}s}{${q} + ${r}s}$ (its sign does not matter). Say which type it is, and design its circuit with $C$ = 10 µF.`,
        guide: [
          [
            1,
            `$H(0) = 0$ and $H(\\infty) = \\frac{${p}}{${r}} = ${p / r}$, so it is a high pass filter`,
          ],
          [
            1,
            `Divide by ${q}: $H = \\frac{${tf}s}{1 + ${ti}s}$. The circuit gives $\\frac{sR_fC}{1 + sR_iC}$`,
          ],
          [1, `$R_i = \\frac{${ti}}{10^{-5}}$ = ${say(ri)}`],
          [1, `$R_f = \\frac{${tf}}{10^{-5}}$ = ${say(rf)}`],
          [1, "The circuit with its values"],
        ],
        figure: { label: "The high pass filter.", draw: highPass },
      };
    },
    () => ({
      ask: "Define filter, pass band and cut-off frequency. Derive the transfer function of an active low pass filter with $R_f$ and $C$ in its feedback, and show where its cut-off lies.",
      guide: [
        [
          1,
          "A filter passes a wanted range of frequencies and weakens the rest. At the cut-off the gain is 0.707 of its top",
        ],
        [1, "$Z_f = \\frac{R_f}{1 + sR_fC}$, and $H = -\\frac{Z_f}{R_i}$"],
        [
          1,
          "$\\left|H\\right| = \\frac{R_f/R_i}{\\sqrt{1 + (\\omega R_fC)^2}}$. This is $\\frac{R_f}{R_i}$ at zero, and 0 at infinity",
        ],
        [
          1,
          "Set it to $\\frac{1}{\\sqrt 2}$ of the top: $\\omega_c R_fC = 1$, so $f_c = \\frac{1}{2\\pi R_fC}$",
        ],
      ],
      figure: { label: "The low pass filter.", draw: lowPass },
    }),
  ],
  past: {
    test: [
      "822e9d4a-4a99-4b41-aa81-9d55e3b1e5be",
      "b3865397-8e33-487c-9ef7-cd6bf8f212e3",
      "45472a70-a540-4027-b4aa-753955c018c2",
      "617c9a15-c08f-4313-8d50-5d3a785e927a",
    ],
    final: [
      "c019aa95-ed11-401a-aabc-dd93bc224028",
      "29bd7b98-b106-4799-9fb2-b87941db7a97",
      "75a0841e-faf5-44ad-97d6-a3f91f0c2d2e",
      "6abb5c69-53b3-4501-9528-98cb140a5184",
      "2af0f30d-2ac1-48c2-9cef-7ae33ca7aff4",
      "15fd2c06-0c44-49f3-81be-6b071d949717",
    ],
  },
};
export default lesson;
