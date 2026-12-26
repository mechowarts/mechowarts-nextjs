import {
  arrow,
  box,
  dot,
  graph,
  line,
  path,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { condenser, type Frame } from "./parts";

const P = Math.PI;
const message = (t: number) => Math.cos((2 * P * t) / 5);
const carrier = (t: number) => Math.cos(2 * P * 1.4 * t);

/** A fast wave in two halves, so that it stays smooth. */
const fast = (frame: Frame, f: (t: number) => number, part: string) =>
  graph({
    ...frame,
    curves: [
      { f, to: 5, part, tone: "action" },
      { f, from: 5, part, tone: "action" },
    ],
  });
const row = (top: number): Frame => ({
  at: [180, top, 440, 90],
  x: [0, 10],
  y: [-1, 1],
});
const wide: Frame = {
  at: [50, 60, 580, 290],
  x: [0, 10],
  y: [-2.3, 2.3],
  xName: "t",
};
const edges = (mu: number) =>
  graph({
    ...wide,
    xName: undefined,
    curves: [1, -1].map((side) => ({
      f: (t) => side * (1 + mu * message(t)),
      dashed: true,
      part: "edge",
    })),
  });
const band = (x: number, name: string) => [
  path(`M${x} 300L${x + 20} 170H${x + 110}L${x + 130} 300z`, { part: name }),
  text(x + 65, 240, name, { part: name }),
];
const switchArm = (x: number, y: number, to: number) => [
  dot(x, y, { part: "switch", tone: "action" }),
  line(x, y, x + to, y - 96, { part: "switch", tone: "action" }),
];

const lesson: Lesson = {
  id: "modulation-multiplexing",
  course: "EEE 2297",
  title: "Modulation and multiplexing: AM, FM, TDM and FDM",
  topics: [
    "Amplitude modulation and demodulation",
    "Time-division and frequency-division multiplexing",
  ],
  asked:
    "In seven of the nine finals, for 3 or 4 marks a part, but in no class test so far. Define, draw and explain: why modulation, how AM or FM works, and TDM against FDM.",
  recap: "write",
  stages: {
    antenna: {
      label:
        "Two antennas on the ground. The one for three kilohertz would be 25 kilometres high. The one for one megahertz is 75 metres high.",
      draw: [
        line(40, 370, 640, 370),
        path("M200 370V40M180 40H220", { part: "voice" }),
        text(230, 170, "25 km", { part: "voice", at: "start" }),
        text(230, 210, "for 3 kHz", { part: "voice", at: "start" }),
        path("M480 370V330M465 330H495", { part: "carrier", tone: "action" }),
        text(480, 295, "75 m", { part: "carrier", tone: "action" }),
        text(480, 255, "for 1 MHz", { part: "carrier", tone: "action" }),
      ],
    },
    ride: {
      label:
        "Three waves below each other: the slow message, the fast carrier, and the AM wave, whose height follows the message.",
      draw: [
        graph({
          ...row(40),
          curves: [{ f: message, part: "message", tone: "action" }],
        }),
        text(160, 85, "message", { part: "message", at: "end" }),
        fast(row(170), carrier, "carrier"),
        text(160, 215, "carrier", { part: "carrier", at: "end" }),
        fast(
          { ...row(300), y: [-1.7, 1.7] },
          (t) => (1 + 0.6 * message(t)) * carrier(t),
          "both",
        ),
        text(160, 345, "AM", { part: "both", at: "end" }),
      ],
    },
    wave: {
      label:
        "An AM wave. A dashed line through its peaks has the shape of the message.",
      draw: [
        fast(wide, (t) => (1 + 0.6 * message(t)) * carrier(t), "wave"),
        edges(0.6),
        text(345, 60, "envelope", { part: "edge" }),
      ],
    },
    over: {
      label:
        "An AM wave with too much message. Its two dashed edges cross in the middle, so the peaks no longer show the message.",
      draw: [
        fast(
          { ...wide, y: [-2.7, 2.7] },
          (t) => (1 + 1.6 * message(t)) * carrier(t),
          "wave",
        ),
        graph({
          ...wide,
          y: [-2.7, 2.7],
          xName: undefined,
          curves: [1, -1].map((side) => ({
            f: (t) => side * (1 + 1.6 * message(t)),
            dashed: true,
            part: "edge",
          })),
        }),
        text(195, 90, "μ over 1", { part: "edge" }),
      ],
    },
    spectrum: {
      label:
        "Three lines over frequency. The high one in the middle is the carrier. The two small ones beside it are the sidebands.",
      draw: [
        arrow(50, 320, 640, 320),
        text(640, 290, "f", { at: "end" }),
        arrow(340, 320, 340, 90, { part: "carrier" }),
        text(360, 100, "A_c", { part: "carrier", at: "start" }),
        text(340, 350, "f_c", { part: "carrier" }),
        arrow(200, 320, 200, 230, { part: "sides", tone: "action" }),
        arrow(480, 320, 480, 230, { part: "sides", tone: "action" }),
        text(500, 215, "μA_c/2", { part: "sides", at: "start" }),
        text(200, 350, "f_c − f_m", { part: "sides" }),
        text(480, 350, "f_c + f_m", { part: "sides" }),
      ],
    },
    detector: {
      label:
        "The AM wave goes through a diode to a capacitor and a resistor side by side. The voltage across them is the message.",
      draw: [
        source(80, 100, 220, "AM", { down: true, part: "in" }),
        path("M80 100H200M250 100H340", { part: "diode" }),
        path("M200 78L246 100L200 122z", { part: "diode", fill: true }),
        path("M250 76v48", { part: "diode" }),
        condenser(340, 100, 220, "C", { part: "hold" }),
        line(340, 100, 470, 100, { part: "empty" }),
        resistor(470, 100, 220, "R", { part: "empty", down: true }),
        line(470, 100, 600, 100, { part: "out", tone: "action" }),
        dot(600, 100, { part: "out", tone: "action" }),
        text(555, 65, "message", { part: "out", tone: "action" }),
        line(80, 320, 600, 320),
        dot(600, 320),
      ],
    },
    fm: {
      label:
        "Above the message, below the FM wave. Where the message is high, the cycles are close together. The height never changes.",
      draw: [
        graph({
          ...row(60),
          at: [60, 60, 560, 110],
          curves: [{ f: message, part: "message" }],
        }),
        fast(
          { ...row(230), at: [60, 230, 560, 130] },
          (t) => Math.cos(2 * P * 1.4 * t + 3 * Math.sin((2 * P * t) / 5)),
          "wave",
        ),
        text(200, 35, "message", { part: "message" }),
        text(345, 205, "FM", { part: "wave", tone: "action" }),
      ],
    },
    tdm: {
      label:
        "Three signals end at a switch that turns. One line runs to a second switch, which gives each sample to its own receiver. On the line there are samples of one, two, three, and one again.",
      draw: [
        [1, 2, 3].map((n) => {
          const y = 14 + n * 98;
          return [
            text(30, y, `m_${n}`, { part: "in" }),
            line(60, y, 140, y, { part: "in" }),
            dot(140, y, { part: "in" }),
            dot(540, y, { part: "out" }),
            line(540, y, 620, y, { part: "out" }),
            text(650, y, `m_${n}`, { part: "out" }),
          ];
        }),
        switchArm(215, 210, -68),
        switchArm(465, 210, 68),
        line(215, 210, 465, 210, { part: "line" }),
        ["1", "2", "3", "1"].map((name, i) =>
          box(252 + i * 44, 140, 44, 50, name, { part: "line" }),
        ),
      ],
    },
    fdm: {
      label:
        "Three bands beside each other on the frequency axis, with gaps between them. A dashed frame around the second one is the filter that picks it out.",
      draw: [
        arrow(40, 300, 640, 300),
        text(640, 332, "f", { at: "end" }),
        band(70, "1"),
        band(250, "2"),
        band(430, "3"),
        arrow(225, 370, 225, 312, { part: "guard" }),
        text(240, 365, "guard band", { part: "guard", at: "start" }),
        path("M238 300V130H392V300", {
          part: "filter",
          dashed: true,
          tone: "action",
        }),
        text(315, 100, "filter", { part: "filter", tone: "action" }),
      ],
    },
    compare: {
      head: ["", "TDM", "FDM"],
      rows: [
        ["Own", "time slot", "band"],
        ["Shared", "the band", "the time"],
        ["Between", "guard time", "guard band"],
        ["Needs", "switches in step", "carriers, filters"],
        ["Mostly", "digital", "analog"],
      ],
    },
    write: {
      steps: [
        "The message changes one property of a fast carrier",
        "Why: antenna $\\lambda/4$, many signals, range",
        "$s = A_c(1 + \\mu\\cos\\omega_mt)\\cos\\omega_ct$",
        "$f_c \\pm f_m$, bandwidth $2f_m$, $\\;\\mu \\le 1$",
        "Demerits: power in the carrier, noise",
      ],
    },
  },
  scenes: [
    {
      id: "why",
      title: "Why a carrier",
      lines: [
        {
          say: "An antenna has to be about a quarter of a wavelength long. For a sound of three kilo hertz, that would be twenty five kilometres.",
          cue: "antenna:voice",
          formula: "\\dfrac{\\lambda}{4} = \\dfrac{c}{4f}",
        },
        {
          say: "For a wave of one mega hertz it is only seventy five metres. That can be built.",
          cue: "antenna:carrier",
        },
        {
          say: "So let the message ride on a fast wave, the carrier. One property of the carrier changes in step with the message. That is modulation.",
          formula: "",
          cue: "ride:message,carrier",
        },
        {
          say: "Each station takes another carrier. So they don't mix, and they reach further.",
          cue: "fdm:1,2,3",
        },
      ],
      stop: {
        question: "How long is a quarter wave antenna for a carrier of 10 MHz?",
        choices: ["30 m", "75 m", "7.5 m", "750 m"],
        answer: 2,
        because:
          "$\\lambda = \\dfrac{3 \\times 10^8}{10^7} = 30$ m, and a quarter of it is 7.5 m. 30 m is the whole wavelength.",
      },
    },
    {
      id: "am",
      title: "Amplitude modulation",
      lines: [
        {
          say: "In AM the height of the carrier follows the message. Its frequency stays the same.",
          cue: "ride:message,carrier,both",
        },
        {
          say: "The line along the peaks is called the envelope. It has the shape of the message.",
          cue: "wave:edge,wave",
          formula: "s(t) = A_c(1 + \\mu\\cos\\omega_mt)\\cos\\omega_ct",
        },
        {
          say: "Mu is the modulation index. It compares the message with the carrier.",
          cue: "wave:edge",
          formula:
            "\\mu = \\dfrac{A_m}{A_c} = \\dfrac{A_{max} - A_{min}}{A_{max} + A_{min}}",
        },
        {
          say: "It must not go over one. Then the two edges cross, and the message comes back wrong.",
          cue: "over:edge,wave",
          formula: "\\mu \\le 1",
        },
        {
          say: "In frequency there are three lines: the carrier, and a sideband on each side. So AM needs twice the bandwidth of the message.",
          cue: "spectrum:sides,carrier",
          formula: "B = 2f_m",
        },
        {
          say: "The message is only in the sidebands. Even with mu at one, they hold only a third of the power. The rest is wasted in the carrier.",
          cue: "spectrum:carrier",
          formula: "\\dfrac{P_{sides}}{P} = \\dfrac{\\mu^2}{2 + \\mu^2}",
        },
      ],
      stop: {
        question:
          "A message with frequencies up to 4 kHz modulates a carrier of 800 kHz in AM. How much bandwidth does it need?",
        choices: ["8 kHz", "4 kHz", "800 kHz", "804 kHz"],
        answer: 0,
        because:
          "The sidebands run from 796 to 804 kHz. That is $2 \\times 4 = 8$ kHz, wherever the carrier is.",
      },
    },
    {
      id: "back",
      title: "Get the message back",
      lines: [
        {
          say: "Demodulation is easy for AM. A diode lets only the upper half through.",
          cue: "detector:in,diode",
        },
        {
          say: "The capacitor holds each peak, and the resistor empties it slowly. So the output follows the envelope.",
          cue: "detector:hold,empty,out",
          formula: "\\dfrac{1}{f_c} \\ll RC \\ll \\dfrac{1}{f_m}",
        },
        {
          say: "FM radio changes the frequency instead, and keeps the height. Noise mostly changes the height, so FM sounds cleaner.",
          cue: "fm:message,wave",
          formula: "f = f_c + k_f\\,m(t)",
        },
        {
          say: "The receiver first cuts all cycles to the same height, so most of the noise is gone. Then it turns the frequency back into a voltage.",
          cue: "fm:wave",
          formula: "s(t) = A_c\\cos(\\omega_ct + \\beta\\sin\\omega_mt)",
        },
        {
          say: "The price is bandwidth. An FM radio station takes about two hundred kilo hertz, an AM station only about ten.",
          cue: "fm:message,wave",
        },
      ],
    },
    {
      id: "many",
      title: "Many signals on one line",
      lines: [
        {
          say: "Multiplexing means that several signals share one line. In time division, a fast switch takes a sample of each in turn.",
          cue: "tdm:in,switch,line",
        },
        {
          say: "The switch at the other end has to turn in step. And each signal needs enough samples.",
          cue: "tdm:switch,out",
          formula: "f_s \\ge 2f_m",
        },
        {
          say: "In frequency division, all of them send at the same time. Each one has its own carrier, and so its own band.",
          formula: "",
          cue: "fdm:1,2,3",
        },
        {
          say: "Guard bands keep them apart, and a band pass filter picks one out.",
          cue: "fdm:guard,filter,2",
        },
      ],
      stop: {
        question: "Which one needs both ends to run in step?",
        choices: [
          "FDM, because all signals run at once",
          "TDM, because each sample has its own time",
          "Both, because they share one line",
          "Neither, a filter does it",
        ],
        answer: 1,
        because:
          "If the second switch is late, the samples of one signal end up at another receiver. In FDM the filter only has to know the band.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Define modulation in one sentence, then give three reasons with the antenna first.",
          cue: "write:2",
        },
        {
          say: "For AM draw all three waves, and write this equation.",
          cue: "write:3",
        },
        {
          say: "Then the spectrum with its sidebands. The demerits are wasted power, wasted bandwidth, and noise.",
          cue: "write:5",
        },
        {
          say: "For TDM and FDM, draw both, and compare them in a table.",
          cue: "compare",
        },
      ],
    },
  ],
  practice: (rand) => {
    const mega = rand.of([3, 5, 15, 100]);
    const [most, least] = rand.of([
      [9, 3],
      [8, 2],
      [14, 6],
      [12, 4],
    ]);
    const mu = (most - least) / (most + least);
    const kilo = rand.of([3, 4, 5]);
    const count = rand.of([4, 8, 10]);
    return [
      number(
        `How long is an antenna of a quarter wavelength for ${mega} MHz, in metres? Take $c = 3 \\times 10^8$ m/s.`,
        75 / mega,
        "m",
        `$\\lambda = c/f = ${Number((300 / mega).toFixed(2))}$ m. A quarter of that is $${Number((75 / mega).toFixed(2))}$ m.`,
      ),
      number(
        `The envelope of an AM wave goes from ${least} V to ${most} V. How big is $\\mu$?`,
        mu,
        "",
        `$\\mu = \\dfrac{${most} - ${least}}{${most} + ${least}} = ${mu}$. The carrier is in the middle, at ${(most + least) / 2} V.`,
      ),
      number(
        `A carrier of 900 kHz is modulated in AM with a tone of ${kilo} kHz. Where is the upper sideband, in kHz?`,
        900 + kilo,
        "kHz",
        `The sidebands are at $f_c \\pm f_m$, so at ${900 - kilo} and ${900 + kilo} kHz.`,
        0.05,
      ),
      number(
        `${count} signals go over one line with TDM. Each holds frequencies up to ${kilo} kHz. How many thousand samples per second does the line carry at least?`,
        2 * kilo * count,
        "thousand",
        `Each signal needs $2 \\times ${kilo} = ${2 * kilo}$ thousand samples per second. With ${count} signals that is ${2 * kilo * count} thousand.`,
      ),
      sort(
        rand,
        "TDM or FDM?",
        {
          TDM: ["A switch takes samples in turn", "Both ends run in step"],
          FDM: [
            "Each signal has its own carrier",
            "Guard bands lie between the signals",
          ],
        },
        "TDM separates signals by time, so it needs a clock. FDM separates them by frequency, so it needs carriers and filters.",
      ),
      choice(
        rand,
        "What happens in AM when $\\mu$ is bigger than 1?",
        [
          "The envelope no longer has the shape of the message",
          "The carrier changes its frequency",
          "The bandwidth gets smaller",
          "The carrier disappears",
        ],
        "The factor $1 + \\mu\\cos\\omega_mt$ becomes negative for a while. The diode only sees its size, so the message is distorted.",
      ),
      order(
        rand,
        "How does a signal travel with TDM?",
        [
          "A low pass filter limits its band",
          "The first switch takes a sample of it",
          "The sample travels in its time slot",
          "The second switch gives it to the right receiver",
          "A low pass filter makes a smooth signal again",
        ],
        "The first filter makes sure that $f_s \\ge 2f_m$ is enough. The last one fills the gaps between the samples.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [am, ac] = rand.of([
        [4, 8],
        [6, 10],
        [4, 10],
      ]);
      const kilo = rand.of([2, 3, 5]);
      const mu = am / ac;
      return {
        ask: `What is modulation? A message of ${am} V and ${kilo} kHz modulates a carrier of ${ac} V and 1 MHz in AM. Write the equation of the AM wave, draw its spectrum with all values, and find the bandwidth.`,
        guide: [
          [
            1,
            "A property of a fast carrier (amplitude, frequency or phase) changes in step with the message",
          ],
          [
            1,
            `$\\mu = ${am}/${ac} = ${mu}$, so $s(t) = ${ac}(1 + ${mu}\\cos\\omega_mt)\\cos\\omega_ct$ V, with $\\omega_m = 2\\pi \\cdot ${kilo}000$ and $\\omega_c = 2\\pi \\cdot 10^6$`,
          ],
          [
            1,
            `Spectrum: ${ac} V at 1000 kHz, and $\\mu A_c/2 = ${am / 2}$ V at ${1000 - kilo} and ${1000 + kilo} kHz`,
          ],
          [1, `$B = 2f_m = ${2 * kilo}$ kHz`],
        ],
      };
    },
    (rand) => {
      const count = rand.of([3, 4, 5]);
      const kilo = rand.of([3, 4]);
      const width = count * 2 * kilo + (count - 1);
      return {
        ask: `${count} signals with frequencies up to ${kilo} kHz have to share one line. Show with a diagram how TDM does it, and how FDM does it. How many samples per second does TDM need? How much bandwidth does FDM need with AM and guard bands of 1 kHz?`,
        guide: [
          [
            1,
            "TDM: drawing with two switches that turn in step, and the time slots on the line",
          ],
          [
            1,
            "FDM: drawing of the bands with a carrier for each, guard bands, and band pass filters",
          ],
          [
            1,
            `TDM: $${count} \\times 2 \\times ${kilo}$ kHz $= ${count * 2 * kilo}\\,000$ samples per second`,
          ],
          [
            1,
            `FDM: $${count} \\times ${2 * kilo} + ${count - 1} \\times 1 = ${width}$ kHz`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [],
    final: [
      "f2e01f9a-2697-434e-945a-1a085fb5ae57",
      "129a51cc-ec77-45c9-969a-1cf88e00be99",
      "3f35d251-5825-4129-ab1c-dbd25a7d318a",
      "0c8a9a67-756b-4af5-b002-befea90175fb",
      "7782acf2-f10a-4b0c-8a9e-e34dfb4264e3",
      "c24b20fe-848f-45ea-88ad-0c90c721177d",
    ],
  },
};
export default lesson;
