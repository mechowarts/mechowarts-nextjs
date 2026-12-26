import {
  arrow,
  box,
  dot,
  ground,
  line,
  opAmp,
  path,
  resistor,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { amp, flow, trace } from "./parts";

/** The three op-amps. R_4 alone sits between the first two. */
const three: Draw = [
  // The two at the input.
  amp(230, 80, { plusUp: true, part: "first one" }),
  amp(230, 340, { part: "first two" }),
  line(50, 55, 140, 55, { part: "one" }),
  text(28, 55, "v_1", { part: "one", tone: "action" }),
  line(50, 365, 140, 365, { part: "two" }),
  text(28, 365, "v_2", { part: "two", tone: "action" }),
  path("M290 165H110V105H140", { part: "first back" }),
  path("M290 255H110V315H140", { part: "first back" }),
  // The chain between their outputs.
  resistor(290, 80, 85, "R_3", { down: true, part: "chain" }),
  resistor(290, 165, 90, "R_4", { down: true, part: "chain four" }),
  resistor(290, 255, 85, "R_3", { down: true, part: "chain" }),
  dot(290, 80, { part: "chain" }),
  dot(290, 165, { part: "chain back" }),
  dot(290, 255, { part: "chain back" }),
  dot(290, 340, { part: "chain" }),
  line(230, 80, 290, 80, { part: "first" }),
  line(230, 340, 290, 340, { part: "first" }),
  // The difference amplifier.
  resistor(290, 80, 160, "R_1", { part: "last" }),
  resistor(450, 80, 180, "R_2", { part: "last" }),
  resistor(290, 340, 160, "R_1", { other: true, part: "last" }),
  resistor(450, 340, 150, "R_2", { other: true, part: "last" }),
  ground(600, 340, { part: "last" }),
  dot(450, 80, { part: "last" }),
  dot(450, 340, { part: "last" }),
  path("M450 80V185H490M450 340V235H490", { part: "last" }),
  amp(580, 210, { part: "last" }),
  path("M630 80V210", { part: "last" }),
  dot(630, 210, { part: "last" }),
  line(580, 210, 655, 210, { part: "last" }),
  text(650, 246, "v_o", { part: "last", tone: "action" }),
  // The current through the chain.
  flow(266, 110, 266, 312, {
    part: "current",
    tone: "action",
    only: true,
  }),
  text(200, 210, "i", { part: "current", tone: "action", only: true }),
];

const lesson: Lesson = {
  id: "instrumentation-amplifier",
  course: "MTE 2205",
  title: "The instrumentation amplifier",
  topics: [
    "Instrumentation amplifier",
    "sensors for medical diagnosis and patient monitoring",
  ],
  asked:
    "Class tests of 2020, 2021, 2022 and 2023 had it, with up to 10 marks. Eight finals since 2015 ask it: what it does better, a design from a drawn circuit, or its use on the human body.",
  recap: "write",
  stages: {
    wires: {
      label:
        "Two wires come from a sensor. Both carry the same big noise. Between them there is only a very small difference.",
      draw: [
        trace(
          (x) => [x, 110 + 60 * Math.sin((x - 60) / 32)],
          60,
          470,
          { part: "noise" },
          80,
        ),
        trace(
          (x) => [x, 134 + 60 * Math.sin((x - 60) / 32)],
          60,
          470,
          { part: "noise", tone: "action" },
          80,
        ),
        text(500, 100, "wire 1", { part: "noise", at: "start" }),
        text(500, 140, "wire 2", {
          part: "noise",
          tone: "action",
          at: "start",
        }),
        text(260, 230, "same noise on both: 1 V", { part: "noise" }),
        arrow(262, 296, 262, 326, { part: "gap" }),
        path("M160 330H364M160 354H364", { part: "gap" }),
        arrow(262, 392, 262, 358, { part: "gap" }),
        text(384, 342, "difference: 10 mV", { part: "gap", at: "start" }),
      ],
    },
    single: {
      label:
        "A difference amplifier with one op-amp. Each input has a resistor R 1. One R 2 goes back from the output, the other one goes to ground.",
      draw: [
        opAmp(470, 200, { part: "amp" }),
        resistor(80, 160, 200, "R_1", { part: "in match" }),
        resistor(80, 240, 200, "R_1", { other: true, part: "in match" }),
        text(48, 160, "v_1", { part: "in", tone: "action" }),
        text(48, 240, "v_2", { part: "in", tone: "action" }),
        line(280, 160, 340, 160, { part: "amp" }),
        line(280, 240, 340, 240, { part: "amp" }),
        path("M300 160V60H320", { part: "back match" }),
        resistor(320, 60, 190, "R_2", { part: "back match" }),
        path("M510 60V200", { part: "back match" }),
        resistor(300, 240, 120, "R_2", { down: true, part: "back match" }),
        ground(300, 360, { part: "back match" }),
        dot(300, 160, { part: "amp" }),
        dot(300, 240, { part: "amp" }),
        dot(510, 200, { part: "amp" }),
        line(470, 200, 580, 200, { part: "amp" }),
        text(610, 200, "v_o", { part: "amp", tone: "action" }),
        flow(90, 116, 150, 116, {
          part: "load",
          tone: "action",
          only: true,
        }),
        text(120, 86, "current", { part: "load", tone: "action", only: true }),
      ],
    },
    three: {
      label:
        "The instrumentation amplifier. Two op-amps take the inputs at their plus pins. The chain R 3, R 4, R 3 joins their outputs. A third op-amp with R 1 and R 2 takes the difference.",
      draw: three,
    },
    chain: {
      label:
        "From the heart to the screen: electrodes, instrumentation amplifier, filter, isolation, ADC and screen. The isolation has no wire inside.",
      draw: [
        [
          ["electrodes", 20, 60, 180, "electrodes"],
          ["in-amp", 250, 60, 170, "inamp"],
          ["filter", 470, 60, 170, "filter"],
          ["isolation", 470, 260, 170, "iso"],
          ["ADC", 250, 260, 170, "rest"],
          ["screen", 20, 260, 180, "rest"],
        ].map(([name, x, y, w, part]) =>
          box(Number(x), Number(y), Number(w), 80, String(name), {
            part: String(part),
            tone: part === "iso" ? "action" : undefined,
          }),
        ),
        arrow(200, 100, 246, 100, { part: "inamp" }),
        arrow(420, 100, 466, 100, { part: "filter" }),
        arrow(555, 140, 555, 256, { part: "iso" }),
        arrow(470, 300, 424, 300, { part: "rest" }),
        arrow(250, 300, 204, 300, { part: "rest" }),
        text(110, 172, "1 mV", { part: "electrodes", tone: "action" }),
        text(335, 172, "1 V", { part: "inamp", tone: "action" }),
        text(555, 372, "only light", { part: "iso", tone: "action" }),
      ],
    },
    barrier: {
      label:
        "An isolation amplifier. On the side of the patient a lamp shines with the signal. On the other side a light sensor turns it back into a voltage. No wire crosses the gap.",
      draw: [
        box(20, 110, 150, 90, "in-amp", { part: "patient" }),
        arrow(170, 155, 206, 155, { part: "patient" }),
        path("M210 125V185L262 155ZM262 125V185M262 155H284V210", {
          part: "patient",
        }),
        ground(284, 210, { part: "patient" }),
        path("M340 50V330", { part: "gap", dashed: true }),
        flow(296, 135, 384, 135, {
          part: "light",
          tone: "action",
        }),
        flow(296, 165, 384, 165, {
          part: "light",
          tone: "action",
        }),
        path("M396 180H448L422 125ZM396 125H448M422 125V100H500M422 180V210", {
          part: "power",
        }),
        ground(422, 210, { part: "power" }),
        box(500, 60, 150, 90, "output", { part: "power" }),
        text(150, 262, "patient", { part: "patient" }),
        text(560, 262, "mains power", { part: "power" }),
        text(240, 20, "LED", { part: "patient", at: "end" }),
        line(236, 44, 236, 112, { part: "patient", tone: "soft" }),
        text(340, 362, "no wire", { part: "gap" }),
      ],
    },
    write: {
      steps: [
        "Two buffers, one difference amplifier",
        "$i = \\frac{v_1 - v_2}{R_4}$ flows in $R_3$, $R_4$, $R_3$",
        "Gain $= \\frac{R_2}{R_1}\\left(1 + \\frac{2R_3}{R_4}\\right)$",
        "High input resistance, high CMRR",
        "Design: share the gain between stages",
      ],
    },
  },
  scenes: [
    {
      id: "noise",
      title: "A small signal in big noise",
      lines: [
        {
          say: "A sensor sends its signal over two wires. Both wires catch the same noise from the mains, and it can be one volt.",
          cue: "wires:noise",
        },
        {
          say: "The signal is the difference between the wires, and it is only ten millivolts.",
          cue: "wires:gap",
        },
        {
          say: "So the amplifier has to enlarge the difference, and stay deaf to what both wires have in common.",
          cue: "wires:noise,gap",
        },
        {
          say: "The common mode rejection ratio tells how well it does this. It compares both gains, in decibels.",
          cue: "wires:noise,gap",
          formula: "\\text{CMRR} = 20\\log_{10}\\dfrac{A_d}{A_c}",
        },
      ],
      stop: {
        question:
          "An amplifier has $A_d = 100$ and $A_c = 0.01$. What is its CMRR?",
        choices: ["80 dB", "40 dB", "1 dB", "10 000 dB"],
        answer: 0,
        because:
          "$\\frac{100}{0.01} = 10^4$, and $20\\log_{10}10^4 = 80$ dB. Without the logarithm it would be the plain ratio, 10 000.",
      },
    },
    {
      id: "single",
      title: "One op-amp is not enough",
      lines: [
        {
          say: "One op-amp can take a difference too. But its resistors draw a current out of the sensor, and this changes the signal.",
          cue: "single:in,load",
        },
        {
          say: "It rejects the noise only if both pairs of resistors match exactly.",
          cue: "single:match",
        },
        {
          say: "And for another gain you have to change two resistors together, without losing the match.",
          cue: "single:back",
        },
      ],
    },
    {
      id: "three",
      title: "Two helpers in front",
      lines: [
        {
          say: "So we put two op-amps in front. Each wire goes straight to a plus input, and that takes almost no current.",
          cue: "three:first,one,two",
        },
        {
          say: "Feedback holds each minus input at the same voltage as its plus input. So the whole difference sits across R four.",
          cue: "three:back,four,one,two",
        },
        {
          say: "It drives a current through R four. The inputs take none, so the same current flows through both R threes.",
          cue: "three:chain,current",
          formula: "i = \\dfrac{v_1 - v_2}{R_4}",
        },
        {
          say: "The difference becomes bigger by this factor. The third op-amp multiplies it by R two over R one.",
          cue: "three:chain,last",
          formula:
            "v_o = \\dfrac{R_2}{R_1}\\left(1 + \\dfrac{2R_3}{R_4}\\right)(v_2 - v_1)",
        },
        {
          say: "Noise that is the same on both inputs puts no voltage across R four. So it is not enlarged, and the third op-amp takes it away.",
          cue: "three:four,last",
        },
      ],
      stop: {
        question:
          "$R_2 = R_1$ and $R_3$ = 10 kΩ. Which $R_4$ gives a gain of 21?",
        choices: ["1 kΩ", "2 kΩ", "0.5 kΩ", "210 kΩ"],
        answer: 0,
        because:
          "$1 + \\frac{20}{R_4} = 21$, so $R_4 = 1$ kΩ. One resistor sets the gain, and no match is lost.",
      },
    },
    {
      id: "body",
      title: "On the human body",
      lines: [
        {
          say: "The heart gives about one millivolt on the skin. Electrodes pick it up, and the instrumentation amplifier makes it a thousand times bigger.",
          cue: "chain:electrodes,inamp",
        },
        {
          say: "A filter takes away slow drift and fast noise. In the end an ADC and a screen show the curve.",
          cue: "chain:filter,rest",
        },
        {
          say: "But the screen hangs on the mains. A fault there must never reach the body, so an isolation amplifier stands between them.",
          cue: "chain:iso,electrodes",
        },
        {
          say: "Inside, a lamp shines as strongly as the signal. A light sensor on the other side reads it. No wire crosses the gap.",
          cue: "barrier:patient,light,gap,power",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Define it: an amplifier that enlarges a small difference, and rejects what both wires share. Then draw it. Two op-amps are buffers, and one takes the difference.",
          cue: "write:1",
        },
        {
          say: "Then the gain: the current in R four, the same current in both R threes, and the last stage.",
          cue: "write:3",
        },
        {
          say: "Give its strong points: a high input resistance, a high rejection of noise, and one resistor for the gain.",
          cue: "write:4",
        },
        {
          say: "For a design, divide the output by the voltage across R four. Share that gain between both stages, and choose tidy resistors.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const r3 = rand.of([10, 20, 25]);
    const r4 = rand.of([1, 2, 5]);
    const n = rand.of([1, 2, 4]);
    const mv = rand.of([2, 5, 8]);
    const first = 1 + (2 * r3) / r4;
    const back = rand.of([5, 11, 21, 41]);
    const [ad, ac, db] = rand.of([
      [100, 0.001, 100],
      [50, 0.005, 80],
      [1000, 0.001, 120],
      [20, 0.02, 60],
    ]);
    const n2 = rand.of([4, 5, 8]);
    const f2 = rand.of([3, 5, 11]);
    const volts = rand.of([0.5, 2]);
    return [
      number(
        `An instrumentation amplifier has $R_1$ = 10 kΩ, $R_2$ = ${10 * n} kΩ, $R_3$ = ${r3} kΩ and $R_4$ = ${r4} kΩ. What is the size of its gain?`,
        n * first,
        "",
        `$\\frac{R_2}{R_1}\\left(1 + \\frac{2R_3}{R_4}\\right) = ${n} \\times \\left(1 + \\frac{${2 * r3}}{${r4}}\\right) = ${n * first}$.`,
      ),
      number(
        `An instrumentation amplifier has a gain of ${n * first} and gets a difference of ${mv} mV. How big is its output, in mV?`,
        n * first * mv,
        "mV",
        `$${n * first} \\times ${mv} = ${n * first * mv}$ mV.`,
      ),
      number(
        `The first stage has $R_3$ = 10 kΩ, and has to amplify the difference ${back} times. Which $R_4$ does it need, in kΩ?`,
        20 / (back - 1),
        "kΩ",
        `$1 + \\frac{2 \\times 10}{R_4} = ${back}$, so $R_4 = \\frac{20}{${back - 1}} = ${20 / (back - 1)}$ kΩ.`,
      ),
      number(
        `The voltage across $R_4$ is ${volts} V, and the output has to be ${volts * n2 * f2} V. The last stage has $\\frac{R_2}{R_1} = ${n2}$. What is the ratio $\\frac{R_3}{R_4}$?`,
        (f2 - 1) / 2,
        "",
        `The whole gain is ${n2 * f2}. The first stage has to give $\\frac{${n2 * f2}}{${n2}} = ${f2}$, and $1 + 2\\frac{R_3}{R_4} = ${f2}$ gives ${(f2 - 1) / 2}.`,
      ),
      number(
        `An amplifier enlarges the difference ${ad} times, and noise that is common to both wires ${ac} times. What is its CMRR, in dB?`,
        db,
        "dB",
        `$20\\log_{10}\\frac{${ad}}{${ac}} = 20\\log_{10}${ad / ac} = ${db}$ dB.`,
      ),
      choice(
        rand,
        "Both inputs of an instrumentation amplifier rise by 0.5 V together. What happens to the current in $R_4$?",
        [
          "Nothing, there is no new voltage across it",
          "It grows by $\\frac{0.5}{R_4}$",
          "It doubles",
          "It grows by $\\frac{0.5}{R_4 + 2R_3}$",
        ],
        "Both ends of $R_4$ rise by 0.5 V too. The voltage across it is still $v_1 - v_2$, so the common part is not amplified.",
      ),
      sort(
        rand,
        "One op-amp with four resistors, or three op-amps?",
        {
          "One op-amp": [
            "Takes a current out of the sensor",
            "Needs two new resistors for another gain",
          ],
          "Three op-amps": [
            "Input resistance of a gigaohm",
            "One resistor sets the gain",
            "Enlarges only the difference in its first stage",
          ],
        },
        "The two op-amps in front bring all the advantages. The third one is the same difference amplifier as before.",
      ),
      order(
        rand,
        "Put the way of the signal from the heart to the screen in order.",
        [
          "Electrodes on the skin",
          "Instrumentation amplifier",
          "Filter",
          "Isolation",
          "ADC and screen",
        ],
        "First the difference is made bigger, then cleaned. The isolation keeps the mains side away from the body.",
      ),
    ];
  },
  written: [
    (rand) => {
      const v = rand.of([0.1, 0.2, 0.5]);
      const [n, f] = rand.of([
        [4, 5],
        [5, 9],
        [2, 11],
      ]);
      const vo = Number((v * n * f).toFixed(2));
      return {
        ask: `An instrumentation amplifier has $R_1$ = 2 kΩ. Between its inputs there are ${v} V, and the output has to reach ${vo} V. Find useful values for $R_2$, $R_3$ and $R_4$, and derive the formula that you use.`,
        guide: [
          [
            2,
            "$i = \\frac{v_1 - v_2}{R_4}$ through the chain, so the first stage gives $\\left(1 + \\frac{2R_3}{R_4}\\right)(v_1 - v_2)$. The last stage multiplies by $\\frac{R_2}{R_1}$",
          ],
          [
            1,
            `The voltage across $R_4$ is ${v} V. Gain $= \\frac{${vo}}{${v}} = ${n * f}$`,
          ],
          [
            1,
            `Share it, for example ${n} and ${f}: $R_2 = ${n} \\times 2 = ${2 * n}$ kΩ`,
          ],
          [
            1,
            `$1 + \\frac{2R_3}{R_4} = ${f}$, so $R_3 = ${(f - 1) / 2}R_4$. With $R_4$ = 1 kΩ, $R_3$ = ${(f - 1) / 2} kΩ`,
          ],
        ],
        figure: { label: "The instrumentation amplifier.", draw: three },
      };
    },
    () => ({
      ask: "Why is a difference amplifier with one op-amp a poor choice for a weak sensor? Show how an instrumentation amplifier solves each problem.",
      guide: [
        [
          1,
          "One op-amp: its input resistance is about $R_1$, so it takes a current from the sensor. The buffers take almost none",
        ],
        [
          1,
          "Its gain needs two equal changes. In the instrumentation amplifier $R_4$ alone sets the gain",
        ],
        [
          1,
          "Its CMRR hangs on four matched resistors. The first stage enlarges only the difference, so the CMRR grows by $1 + \\frac{2R_3}{R_4}$",
        ],
        [1, "The circuit with three op-amps and its gain"],
      ],
      figure: { label: "The instrumentation amplifier.", draw: three },
    }),
  ],
  past: {
    test: [
      "50d7bbfc-e938-48a0-bac0-d8e860d1cb2e",
      "5a11ec6d-2582-44a5-b20a-f28453cc2b60",
      "d79d12cb-d7ba-4629-8122-94adbf54b8f0",
    ],
    final: [
      "490045a9-5506-49e3-8fca-650e848c17cd",
      "25da5a25-1739-486c-9274-03a638ca40c9",
      "dae225da-cb78-49d2-bc34-660c84069a76",
      "5d2d8167-ce47-4b0d-ba5c-cf81eee2a5f8",
      "c31baab6-c628-40c7-9257-06a3b5a8db0f",
      "c7f21369-9b3c-4906-8b37-ae218d179929",
    ],
  },
};
export default lesson;
