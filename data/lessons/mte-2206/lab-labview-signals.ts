import {
  arrow,
  chain,
  dot,
  graph,
  path,
  placeIn,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { lamp } from "./parts";

const wave = (f: number) => (t: number) => Math.sin(2 * Math.PI * f * t);
/** Something that looks like noise, but is the same each time. */
const hiss = (t: number) =>
  0.22 * Math.sin(151 * t + 1) +
  0.2 * Math.sin(233 * t) +
  0.16 * Math.sin(389 * t + 2);

const gains = {
  at: [100, 60, 500, 260] as [number, number, number, number],
  x: [0, 60] as [number, number],
  y: [0, 1.15] as [number, number],
};
const low = (f: number) => 1 / Math.sqrt(1 + (f / 20) ** 6);
const high = (f: number) => 1 / Math.sqrt(1 + (20 / f) ** 6);

/** A line of the spectrum at a frequency. */
const tone = (f: number, name: string, h: number, part: string) => [
  arrow(80 + 36 * f, 320, 80 + 36 * f, 320 - h, {
    part,
    ...(part === "new" ? { tone: "action" as const } : {}),
  }),
  text(80 + 36 * f, 350, name, { part, small: true }),
];

const lesson: Lesson = {
  id: "lab-labview-signals",
  course: "MTE 2206",
  title: "LabVIEW: water tank level, signals and noise filters",
  topics: [
    "Water tank level indication",
    "Signal operations and filtering in LabVIEW",
  ],
  asked:
    "Two series did this as the second LabVIEW class. The lab quiz asks for the limits of the tank, what each filter lets pass, and which filter removes noise.",
  recap: "board",
  stages: {
    tank: {
      label:
        "A tank with two marks, at 40 and at 90. Three lamps beside it say low, good and overflow. The water is between the marks, and good is on.",
      draw: [
        path("M60 40V370H300V40", { part: "tank" }),
        path("M66 206H294V364H66z", {
          part: "water",
          tone: "soft",
          fill: true,
        }),
        path("M66 200q29 -14 58 0t58 0t58 0t56 0", {
          part: "water",
          tone: "action",
        }),
        path("M300 70h26M300 235h26", { part: "limits" }),
        text(336, 70, "90", { part: "limits", at: "start" }),
        text(336, 235, "40", { part: "limits", at: "start" }),
        lamp(460, 70, false, { part: "over" }),
        text(490, 70, "overflow", { part: "over", at: "start" }),
        lamp(460, 155, true, { part: "good" }),
        text(490, 155, "good", { part: "good", at: "start" }),
        lamp(460, 300, false, { part: "low" }),
        text(490, 300, "low", { part: "low", at: "start" }),
      ],
    },
    logic: {
      head: ["Lamp", "Test"],
      rows: [
        ["Low", "$L < 40$"],
        ["Good", "$L \\ge 40$ AND $L \\le 90$"],
        ["Overflow", "$L > 90$"],
      ],
    },
    waves: {
      label:
        "The slow wave and the fast wave, added in one curve and multiplied in the other.",
      draw: [
        graph({
          at: [50, 60, 580, 130],
          x: [0, 1],
          y: [-1.6, 1.6],
          curves: [
            {
              f: (t) => 0.8 * wave(2)(t) + 0.5 * wave(12)(t),
              part: "add",
              tone: "action",
            },
          ],
        }),
        text(340, 25, "added", { part: "add" }),
        graph({
          at: [50, 270, 580, 130],
          x: [0, 1],
          y: [-1.2, 1.2],
          xName: "",
          curves: [
            {
              f: (t) => wave(2)(t) * wave(12)(t),
              part: "times",
              tone: "action",
            },
          ],
        }),
        text(340, 235, "multiplied", { part: "times" }),
      ],
    },
    tones: {
      label:
        "Lines on a frequency axis. The two waves are at 2 and 12 hertz. Their product has lines at 10 and 14 hertz.",
      draw: [
        arrow(60, 320, 660, 320),
        text(640, 290, "Hz", { small: true }),
        tone(2, "2", 180, "old"),
        tone(12, "12", 180, "old"),
        tone(10, "10", 110, "new"),
        tone(14, "14", 110, "new"),
        text(152, 110, "added: stay", { part: "old" }),
        text(500, 60, "multiplied:", { part: "new", tone: "action" }),
        text(500, 95, "two new ones", { part: "new", tone: "action" }),
      ],
    },
    gain: {
      label:
        "Two curves of gain against frequency. The low pass is one at first, and falls after the cutoff. The high pass does the opposite. They cross at the cutoff, at 0.707.",
      draw: [
        graph({
          ...gains,
          xName: "Hz",
          yName: "gain",
          xMarks: [[20, "cutoff"]],
          yMarks: [1, [0.707, "0.707"]],
          curves: [
            { f: low, part: "low", tone: "action" },
            { f: high, from: 0.5, part: "high", dashed: true },
          ],
        }),
        dot(...placeIn(gains)(20, 0.707), { part: "cut" }),
        text(172, 152, "low pass", { part: "low", tone: "action" }),
        text(520, 130, "high pass", { part: "high" }),
      ],
    },
    chain: {
      label: "The noisy wave goes into a low pass filter, and then to a graph.",
      draw: [
        chain([["wave", "+ noise"], ["low", "pass"], "graph"], {
          y: 60,
          h: 90,
        }),
        graph({
          at: [40, 150, 270, 220],
          x: [0, 1],
          y: [-1.7, 1.7],
          curves: [{ f: (t) => wave(2)(t) + hiss(t), part: "1" }],
        }),
        graph({
          at: [380, 150, 270, 220],
          x: [0, 1],
          y: [-1.7, 1.7],
          curves: [
            {
              f: (t) => 0.97 * wave(2)(t - 0.03) + 0.05 * hiss(t),
              part: "3",
              tone: "action",
            },
          ],
        }),
      ],
    },
    steps: {
      steps: [
        "Tank with a scale from 0 to 100, and three LEDs",
        "Compare with 40 and 90, join two tests with AND",
        "Two Simulate Signal blocks into an add and a multiply",
        "Filter block: type, cutoff and order",
        "A waveform graph before and behind the filter",
      ],
    },
    board: {
      points: [
        "Tank: below 40 low, above 90 overflow, else good",
        "Adding keeps the frequencies",
        "Multiplying makes $f_1 \\pm f_2$ instead",
        "Low pass against noise. High pass against drift",
        "Cutoff just above the signal",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "The water tank",
      lines: [
        {
          say: "A tank should tell you by itself when it is nearly empty, and before it runs over.",
          cue: "tank:tank,water",
        },
        {
          say: "So the program compares the level with two limits. Earlier classes used forty and ninety, on a scale up to a hundred.",
          cue: "tank:limits,water",
        },
        {
          say: "Below forty the lamp for low is on. Above ninety it is the overflow. In between, the level is good.",
          cue: "tank:low,good,over",
        },
        {
          say: "Good needs two tests at once, joined with AND. The level is not below forty, and not above ninety.",
          cue: "logic:2",
        },
      ],
      stop: {
        question:
          "A student wires: low if $L < 40$, good if $L > 40$ and $L < 90$, overflow if $L > 90$. What is wrong?",
        choices: [
          "At exactly 40 no lamp is on",
          "At 60 two lamps are on",
          "The lamps for low and overflow are swapped",
          "AND should be OR",
        ],
        answer: 0,
        because:
          "40 is not below 40 and not above 40. The same happens at 90. One of the tests has to include the limit itself.",
      },
    },
    {
      id: "signals",
      title: "Adding and multiplying",
      lines: [
        {
          say: "Now two waves, a slow one and a fast one. Added, the fast wave simply rides on the slow one.",
          cue: "waves:add",
        },
        {
          say: "Multiplied, the slow wave sets how big the fast one is. Radio does this, and calls it modulation.",
          cue: "waves:times",
        },
        {
          say: "Adding keeps both frequencies. You could take them apart again with a filter.",
          cue: "tones:old",
        },
        {
          say: "Multiplying makes two new ones instead, the difference and the sum. Two and twelve hertz become ten and fourteen.",
          cue: "tones:new",
          formula: "f_1 - f_2 \\qquad f_1 + f_2",
        },
      ],
    },
    {
      id: "filters",
      title: "Filters",
      lines: [
        {
          say: "A low pass filter lets slow waves through, and holds back fast ones. A high pass does the opposite.",
          cue: "gain:low,high",
        },
        {
          say: "Where does one end and the other begin? At the cutoff. There, about seventy percent of the wave is left.",
          cue: "gain:cut,low,high",
          formula: "\\text{gain at } f_c = \\dfrac{1}{\\sqrt{2}} = 0.707",
        },
        {
          say: "Noise is mostly fast. So put a low pass behind the noisy signal, with its cutoff just above the signal.",
          cue: "chain:1,2",
        },
        {
          say: "The wave comes back almost clean, only a little late. Every filter of this kind needs some time.",
          cue: "chain:3",
        },
      ],
    },
    {
      id: "screen",
      title: "On the screen",
      lines: [
        {
          say: "For the tank, take one numeric tank and three LEDs. Four comparisons and one AND do the rest.",
          cue: "steps:2",
        },
        {
          say: "For the signals, place two Simulate Signal blocks, and give each its own frequency.",
          cue: "steps:3",
        },
        {
          say: "In the filter block, choose the type, the cutoff and the order. The formula is for a Butterworth filter of order n.",
          text: "In the filter block, choose the type, the cutoff and the order. The formula is for a Butterworth filter of order $n$.",
          cue: "steps:4",
          formula: "\\text{gain} = \\dfrac{1}{\\sqrt{1 + (f/f_c)^{2n}}}",
        },
        {
          say: "Put one graph before the filter and one behind it. Then you can show what the filter did.",
          cue: "steps:5",
        },
      ],
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "If the cutoff is below your signal, the filter takes the signal away too. The graph is almost flat.",
          cue: "gain:low,cut",
        },
        {
          say: "If it is far above, the noise comes through. So look at the frequency of your signal first.",
          cue: "chain:1,2",
        },
      ],
      stop: {
        question:
          "A 5 Hz signal has noise, most of it above 50 Hz. Which filter do you take?",
        choices: [
          "Low pass with a cutoff at 2 Hz",
          "High pass with a cutoff at 10 Hz",
          "High pass with a cutoff at 50 Hz",
          "Low pass with a cutoff at 10 Hz",
        ],
        answer: 3,
        because:
          "It has to let 5 Hz pass and stop 50 Hz. At 2 Hz the low pass would also take the signal, and a high pass keeps just the noise.",
      },
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Name the limits of the tank, and say what happens exactly at the limit.",
          cue: "board:1",
        },
        {
          say: "Say what adding and multiplying do to the frequencies.",
          cue: "board:3",
        },
        {
          say: "And say which filter you took, and why its cutoff is where it is.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const f1 = rand.of([50, 60, 80]);
    const f2 = rand.of([5, 10, 15]);
    const n = rand.of([1, 2]);
    const gain = 1 / Math.sqrt(1 + 2 ** (2 * n));
    const level = rand.of([25, 40, 90, 95]);
    const right = level < 40 ? "Low" : level > 90 ? "Overflow" : "Good";
    return [
      choice(
        rand,
        `Low is on below 40, overflow above 90, and good in between with both limits. The level is ${level}. Which lamp is on?`,
        [
          right,
          ...["Low", "Good", "Overflow", "None of them"].filter(
            (one) => one !== right,
          ),
        ],
        "Go through the three tests one by one. The limits themselves belong to good, so 40 and 90 still count as good.",
      ),
      number(
        `Two sine waves of ${f1} Hz and ${f2} Hz are multiplied. What is the higher frequency in the product?`,
        f1 + f2,
        "Hz",
        `The product holds the difference, ${f1 - f2} Hz, and the sum, ${f1 + f2} Hz.`,
        0.5,
      ),
      number(
        `A Butterworth low pass of order ${n} has its cutoff at 20 Hz. What is its gain at 40 Hz?`,
        gain,
        "",
        `$f/f_c = 2$, so the gain is $1/\\sqrt{1 + 2^{${2 * n}}} = 1/\\sqrt{${1 + 2 ** (2 * n)}} = ${gain.toFixed(3)}$.`,
      ),
      sort(
        rand,
        "Which filter do you need?",
        {
          "Low pass": [
            "Remove hiss from a slow temperature signal",
            "Smooth the sharp edges of a square wave",
          ],
          "High pass": [
            "Remove a slow drift from a vibration signal",
            "Keep only the sharp edges of a square wave",
          ],
        },
        "Ask what you want to keep. Slow things pass a low pass, fast things pass a high pass.",
      ),
      order(
        rand,
        "Build the noise filter in LabVIEW. Put the steps in order.",
        [
          "Simulate a sine wave with noise",
          "Wire it to a filter block",
          "Choose low pass, and set the cutoff",
          "Wire input and output to graphs",
          "Run it, and compare the graphs",
        ],
        "You can only choose a cutoff when you know the frequency of the signal. So the signal comes first.",
      ),
      choice(
        rand,
        "A 10 Hz wave goes through a low pass with its cutoff at 8 Hz. It looks clean, but much smaller than before. What do you change?",
        [
          "Move the cutoff up, to about 15 Hz",
          "Move the cutoff down, to about 4 Hz",
          "Take a higher order",
          "Change it to a high pass",
        ],
        "The cutoff lies below the signal, so the filter takes the signal away too. A higher order would even take more of it.",
      ),
    ];
  },
  viva: [
    {
      ask: "How does your tank indicator decide which lamp is on?",
      say: "It compares the level with two limits, 40 and 90. Below is low, above is overflow, and between them it is good.",
    },
    {
      ask: "Why do you need an AND for the good level?",
      say: "Two things have to be true at the same time: the level is at least 40, and it is at most 90.",
    },
    {
      ask: "What happens to the frequencies when you add two signals?",
      say: "They stay as they are. The sum holds the same two frequencies.",
    },
    {
      ask: "And when you multiply them?",
      say: "The product holds two new frequencies, the difference and the sum of the first two.",
    },
    {
      ask: "What does a low pass filter do?",
      say: "It lets frequencies below its cutoff pass, and makes those above it smaller.",
    },
    {
      ask: "What is the cutoff frequency?",
      say: "The frequency where the gain has fallen to 0.707. That is half of the power, or minus 3 decibels.",
    },
    {
      ask: "Which filter removes noise, and why?",
      say: "Mostly a low pass, because the signal is slow and most of the noise is fast.",
    },
    {
      ask: "Why is some noise still there behind the filter?",
      say: "Noise has all frequencies. The part below the cutoff passes together with the signal.",
    },
    {
      ask: "What does a higher order of the filter change?",
      say: "The gain falls more steeply behind the cutoff. The price is a longer delay.",
    },
    {
      ask: "Which blocks did you use for the filter part?",
      say: "Simulate Signal for the sine wave with noise, the Filter block, and waveform graphs to compare before and after.",
    },
    {
      ask: "What would you replace to use a real tank?",
      say: "The tank control on the screen. A level sensor and a data acquisition device would give the level instead.",
    },
  ],
};
export default lesson;
