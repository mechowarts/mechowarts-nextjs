import {
  arrow,
  box,
  capacitor,
  chain,
  circle,
  dot,
  ground,
  line,
  path,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { amp, bead, trace } from "./parts";

/** A cosine with `waves` waves between x = 60 and x = 640, around y. */
const wave =
  (waves: number, y: number, high: number) =>
  (x: number): [number, number] => [
    x,
    y - high * Math.cos((2 * Math.PI * waves * (x - 60)) / 580),
  ];

/** Dots on that wave at `count` equal distances. */
const samples = (
  waves: number,
  count: number,
  y: number,
  high: number,
  part: string,
): Draw =>
  Array.from({ length: count + 1 }, (_, i) => {
    const [x, at] = wave(waves, y, high)(60 + (580 * i) / count);
    return bead(x, at, { part, tone: "action" });
  });

/** The sample and hold circuit, with its switch closed or open. */
const hold = (closed: boolean): Draw => [
  text(36, 145, "v_i", { part: "in", tone: "action" }),
  line(62, 145, 110, 145, { part: "in" }),
  amp(200, 170, { plusUp: true, part: "in" }),
  path("M218 170V250H88V195H110", { part: "in" }),
  line(200, 170, 256, 170, { part: "in" }),
  circle(262, 170, 6, [], { part: "switch", tone: "action" }),
  circle(332, 170, 6, [], { part: "switch", tone: "action" }),
  path(closed ? "M268 170H326" : "M267 166L322 124", {
    part: "switch",
    tone: "action",
  }),
  text(296, closed ? 130 : 92, closed ? "closed" : "open", {
    part: "switch",
    tone: "action",
  }),
  line(338, 170, 450, 170, { part: "cap" }),
  dot(384, 170, { part: "cap" }),
  capacitor(384, 170, 120, "C", { down: true, other: true, part: "cap" }),
  ground(384, 290, { part: "cap" }),
  amp(540, 195, { plusUp: true, part: "out" }),
  path("M560 195V275H430V220H450", { part: "out" }),
  line(540, 195, 612, 195, { part: "out" }),
  text(642, 195, "v_o", { part: "out", tone: "action" }),
];

const lesson: Lesson = {
  id: "sampling",
  course: "MTE 2205",
  title: "Sampling, aliasing, sample and hold",
  topics: [
    "Sampling",
    "Sample and hold circuits",
    "digital signal processing",
    "Analog to digital signal conversion",
  ],
  asked:
    "Seven finals since 2015 ask it, for 2 to 5 marks: aliasing, the Nyquist rule, or the sample and hold circuit. Class tests of 2022 and 2023 had it as well.",
  recap: "write",
  stages: {
    dots: {
      label:
        "A slow wave with many dots on it. The dots are samples at equal distances, and they show the shape of the wave.",
      draw: [
        trace(wave(2, 170, 90), 60, 640, { part: "wave" }, 120),
        samples(2, 20, 170, 90, "dots"),
        arrow(60, 320, 640, 320, { part: "time" }),
        text(620, 352, "time", { part: "time" }),
        path("M263 300v24M292 300v24", { part: "gap" }),
        text(278, 354, "T_s", { part: "gap", tone: "action" }),
      ],
    },
    alias: {
      label:
        "A wave with five periods, but only six samples. The dots also fit a wave with one period, drawn as a dashed line.",
      draw: [
        trace(wave(5, 180, 110), 60, 640, { part: "wave" }, 200),
        trace(
          wave(1, 180, 110),
          60,
          640,
          { part: "false", dashed: true, tone: "action" },
          80,
        ),
        samples(5, 6, 180, 110, "dots"),
        text(200, 340, "real: 5 Hz", { part: "wave" }),
        text(500, 340, "seen: 1 Hz", { part: "false", tone: "action" }),
      ],
    },
    guard: {
      label:
        "A low pass filter stands in front of the sampling. It takes away everything above half the sampling rate.",
      draw: [
        chain(["low pass", "sampling", "ADC"], { y: 150 }),
        text(107, 240, "up to f_s/2", { part: "1", tone: "action" }),
        text(340, 240, "f_s", { part: "2", tone: "action" }),
      ],
    },
    follow: {
      label:
        "A sample and hold circuit with its switch closed. A follower drives the capacitor through the switch, a second follower reads it.",
      draw: hold(true),
    },
    keep: {
      label:
        "The same circuit with its switch open. The capacitor keeps its voltage, and the second follower reads it.",
      draw: hold(false),
    },
    steps: {
      label:
        "The input is a smooth wave. The output follows it for a short time, and then stays flat until the next sample.",
      draw: [
        trace(wave(1, 170, 100), 60, 640, { part: "in", dashed: true }, 80),
        path(
          Array.from({ length: 5 }, (_, i) => {
            const at = 60 + i * 116;
            const y = (x: number) => Math.round(wave(1, 170, 100)(x)[1]);
            const track = Array.from({ length: 6 }, (_, k) => {
              const x = at + k * 6;
              return `${i || k ? "L" : "M"}${x} ${y(x)}`;
            }).join("");
            return `${track}H${at + 116}`;
          }).join(""),
          { part: "out", tone: "action" },
        ),
        text(400, 90, "input", { part: "in" }),
        text(218, 60, "held", { part: "out", tone: "action" }),
        path("M60 310H90M90 310H176", { part: "times" }),
        path("M60 302v16M90 302v16M176 302v16", { part: "times" }),
        text(60, 344, "follow", { part: "times" }),
        text(170, 344, "hold", { part: "times", at: "start" }),
      ],
    },
    dsp: {
      label:
        "A digital signal processing system: low pass filter, sample and hold with ADC, processor, DAC and a second low pass filter.",
      draw: [
        box(80, 60, 160, 80, "low pass", { part: "first" }),
        arrow(20, 100, 76, 100, { part: "first" }),
        box(284, 60, 160, 80, "S/H, ADC", { part: "in" }),
        arrow(240, 100, 280, 100, { part: "in" }),
        box(488, 60, 170, 80, "processor", { part: "middle", tone: "action" }),
        arrow(444, 100, 484, 100, { part: "middle" }),
        arrow(573, 140, 573, 256, { part: "out" }),
        box(488, 260, 170, 80, "DAC", { part: "out" }),
        arrow(488, 300, 448, 300, { part: "last" }),
        box(284, 260, 160, 80, "low pass", { part: "last" }),
        arrow(284, 300, 224, 300, { part: "last" }),
      ],
    },
    write: {
      steps: [
        "Sampling: values at equal times",
        "Rule: $f_s > 2f_{max}$",
        "Aliasing: $f_a = |f - f_s|$",
        "Cure: faster, or low pass before",
        "Sample: closed. Hold: open",
        "The ADC needs a still input",
      ],
    },
  },
  scenes: [
    {
      id: "dots",
      title: "A film of a voltage",
      lines: [
        {
          say: "A film is only a row of pictures, but you see it move. In the same way, a computer takes a voltage as a row of single values.",
          cue: "dots:wave,dots",
        },
        {
          say: "These values are samples. The time between two of them is the sampling time, and its inverse is the sampling frequency.",
          cue: "dots:dots,gap,time",
          formula: "f_s = \\dfrac{1}{T_s}",
        },
        {
          say: "With many samples in every wave, the shape is clear. But each sample costs time and memory, so how few are enough?",
          cue: "dots:dots,wave",
        },
      ],
    },
    {
      id: "alias",
      title: "A wave that is not there",
      lines: [
        {
          say: "This wave swings five times in a second. We take only six samples.",
          cue: "alias:wave,dots",
        },
        {
          say: "The same dots also fit a slow wave, with one swing in a second. The computer sees only the dots, and believes the slow one.",
          cue: "alias:dots,false",
        },
        {
          say: "This is aliasing: a fast signal looks like a slow one. The false frequency is the distance to the sampling frequency, or to its nearest multiple.",
          cue: "alias:wave,dots,false",
          formula: "f_a = \\left|f - f_s\\right|",
        },
      ],
      stop: {
        question:
          "A tone of 700 Hz is sampled 1000 times in a second. Which tone do you hear?",
        choices: ["300 Hz", "700 Hz", "1700 Hz", "500 Hz"],
        answer: 0,
        because:
          "1000 is less than $2 \\times 700$, so there is aliasing: $\\left|700 - 1000\\right| = 300$ Hz.",
      },
    },
    {
      id: "rule",
      title: "How fast is enough",
      lines: [
        {
          say: "Each wave has a hill and a valley, and we have to catch both. So take more than two samples for each wave of the fastest part.",
          cue: "alias:wave,dots",
          formula: "f_s > 2f_{max}",
        },
        {
          say: "This is the Nyquist rule. In practice one takes five to ten times the highest frequency.",
          cue: "dots:wave,dots,gap",
        },
        {
          say: "Noise can be faster than you think. So a low pass filter in front takes away everything above half the sampling frequency.",
          cue: "guard:1,2",
        },
        {
          say: "It must stand before the sampling. Afterwards the false wave looks real, and no program can find it.",
          cue: "guard:1",
        },
      ],
    },
    {
      id: "hold",
      title: "Hold it still",
      lines: [
        {
          say: "The ADC needs some time for each number. If the voltage moves meanwhile, the number is wrong. So we freeze it first.",
          cue: "steps:in,out",
        },
        {
          say: "While the switch is closed, the first op-amp charges the capacitor quickly to the input voltage. This is the sample.",
          cue: "follow:in,switch,cap",
        },
        {
          say: "Then the switch opens. The second op-amp takes almost no current, so the capacitor keeps its voltage. This is the hold.",
          cue: "keep:switch,cap,out",
        },
        {
          say: "Opening the switch takes a short moment, the aperture time. The input still moves in it, so it has to be tiny.",
          cue: "steps:out,times",
        },
      ],
      stop: {
        question: "Why is there an op-amp behind the capacitor?",
        choices: [
          "The capacitor would lose its charge into the ADC",
          "It amplifies the sample",
          "It opens the switch",
          "It removes frequencies above half the sampling rate",
        ],
        answer: 0,
        because:
          "A follower takes almost no current and has a gain of 1. Without it the voltage would fall during the hold.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Say the rule, and give an example with numbers.",
          cue: "write:2",
        },
        {
          say: "For aliasing, draw the fast wave, the few dots and the slow wave. Then name both cures.",
          cue: "write:4",
        },
        {
          say: "For sample and hold, draw follower, switch, capacitor and follower. Explain both states, and why the ADC needs them.",
          cue: "write:6",
        },
        {
          say: "The full system for digital signal processing has a filter at each end, and the processor in the middle.",
          cue: "dsp",
        },
      ],
    },
  ],
  practice: (rand) => {
    const fm = rand.of([2, 5, 12, 15]);
    const [f, fs] = rand.of([
      [60, 100],
      [130, 200],
      [90, 80],
      [45, 50],
    ]);
    const [a, b, c] = rand.of([
      [50, 120, 300],
      [20, 250, 90],
      [400, 150, 60],
    ]);
    const top = Math.max(a, b, c);
    const ts = rand.of([0.2, 0.25, 0.5]);
    const sec = rand.of([3, 5, 8]);
    const rate = rand.of([200, 500]);
    return [
      number(
        `The highest frequency of a signal is ${fm} kHz. What is the Nyquist rate, in kHz?`,
        2 * fm,
        "kHz",
        `Twice the highest frequency: $2 \\times ${fm} = ${2 * fm}$ kHz. In practice one samples faster than that.`,
      ),
      number(
        `A machine shakes with ${f} Hz. A logger takes ${fs} samples in a second. Which frequency does it show, in Hz?`,
        Math.abs(f - fs),
        "Hz",
        `${fs} is less than $2 \\times ${f}$, so the logger shows $\\left|${f} - ${fs}\\right| = ${Math.abs(f - fs)}$ Hz.`,
      ),
      number(
        `A signal is made of three sines, of ${a} Hz, ${b} Hz and ${c} Hz. Above which sampling frequency can you rebuild it, in Hz?`,
        2 * top,
        "Hz",
        `Only the fastest part counts: $2 \\times ${top} = ${2 * top}$ Hz.`,
      ),
      number(
        `A circuit takes one sample every ${ts} ms. Up to which frequency can the signal go without aliasing, in Hz?`,
        500 / ts,
        "Hz",
        `$f_s = \\frac{1}{T_s} = ${1000 / ts}$ Hz. Half of it is ${500 / ts} Hz.`,
      ),
      number(
        `A sensor is read ${rate} times in a second, for ${sec} s. How many samples are that?`,
        rate * sec,
        "",
        `$${rate} \\times ${sec} = ${rate * sec}$ samples.`,
        0.1,
      ),
      choice(
        rand,
        "Aliasing has already happened, and the samples are stored. What can a program do about it?",
        [
          "Nothing, the false wave looks like a real one",
          "Filter out everything above half the sampling rate",
          "Multiply the samples by two",
          "Add samples between the stored ones",
        ],
        "The false wave lies in the allowed range. It fits the same samples as a real one, so the filter has to come before the sampling.",
      ),
      sort(
        rand,
        "Which state of the circuit is it?",
        {
          Sample: [
            "The switch is closed",
            "The output follows the input",
            "The capacitor is charged",
          ],
          Hold: ["The switch is open", "The ADC converts"],
        },
        "In the sample state the capacitor follows. In the hold state it is alone, so the ADC sees a still voltage.",
      ),
      order(
        rand,
        "A sound goes through a digital system. Put the parts in order.",
        [
          "Low pass filter against aliasing",
          "Sample and hold",
          "ADC",
          "Processor",
          "DAC",
          "Low pass filter that smooths the steps",
        ],
        "The first filter keeps fast noise out of the samples. The last one turns the stairs of the DAC into a smooth wave.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [f, fs] = rand.of([
        [80, 120],
        [350, 500],
        [26, 40],
      ]);
      return {
        ask: `A shaft vibrates at ${f} Hz, and a computer takes ${fs} samples per second. Which vibration does the screen show, and why? Name two ways to get the right picture.`,
        guide: [
          [
            1,
            `The rule asks for more than $2 \\times ${f} = ${2 * f}$ samples per second. ${fs} is too few`,
          ],
          [
            1,
            `So there is aliasing. The screen shows $\\left|${f} - ${fs}\\right| = ${Math.abs(f - fs)}$ Hz`,
          ],
          [
            1,
            "A drawing: the fast wave, the few samples and the slow wave through them",
          ],
          [
            1,
            `Sample faster, above ${2 * f} Hz. Against faster noise, put a low pass filter with its cut-off at $\\frac{f_s}{2}$ before the sampling`,
          ],
        ],
      };
    },
    () => ({
      ask: "Draw a sample and hold circuit with two op-amps. Explain both of its states, and say what would go wrong in an ADC without it.",
      guide: [
        [
          1,
          "Follower, electronic switch (a MOSFET), capacitor to ground, second follower",
        ],
        [
          1,
          "Sample: the switch is closed, and the capacitor takes the voltage of the input",
        ],
        [
          1,
          "Hold: the switch is open. The second follower takes almost no current, so the voltage stays",
        ],
        [
          1,
          "The ADC needs time. If its input moves meanwhile, some bits belong to the old value and some to the new one",
        ],
      ],
      figure: {
        label: "Sample and hold in its sample state.",
        draw: hold(true),
      },
    }),
  ],
  past: {
    test: [
      "c4646212-76f0-4367-bfd3-f7eba611b5c1",
      "ad3fced9-b8a7-4bc6-9174-b70f96360f00",
      "7d1f0bfc-710c-47ee-bc82-7c8be3bbcb7f",
    ],
    final: [
      "0f664ade-9932-4091-8b84-c40e2e746681",
      "f1b67977-f9f8-4428-b427-11a664546dca",
      "424c5c43-f8c1-489c-9926-d09f4d0b0a82",
      "9f23d73b-f613-4cbb-b373-df2bf3584395",
      "dbeba481-dcba-4e09-892a-58a5f82759d2",
      "fe33c3b4-6c50-4435-9eba-67307330a7d5",
    ],
  },
};
export default lesson;
