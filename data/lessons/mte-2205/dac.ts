import {
  arrow,
  dot,
  graph,
  ground,
  line,
  opAmp,
  path,
  placeIn,
  resistor,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

/** Three bits through 2R, 4R and 8R into one adding op-amp. */
const weighted: Draw = [
  ["B_1", "B_2", "B_3"].map((bit, i) => [
    text(46, 90 + i * 90, bit, { part: `bits b${i + 1}`, tone: "action" }),
    resistor(76, 90 + i * 90, 214, `${2 ** (i + 1)}R`, {
      part: `legs b${i + 1}`,
    }),
  ]),
  path("M290 90V270", { part: "sum" }),
  dot(290, 180, { part: "sum" }),
  line(290, 180, 390, 180, { part: "sum" }),
  opAmp(520, 220, { part: "sum" }),
  path("M390 260H366V280", { part: "sum" }),
  ground(366, 280, { part: "sum" }),
  dot(346, 180, { part: "back" }),
  path("M346 180V60M566 60V220", { part: "back" }),
  resistor(346, 60, 220, "R_f = R", { part: "back" }),
  dot(566, 220, { part: "back" }),
  line(520, 220, 620, 220, { part: "sum" }),
  text(646, 220, "v_o", { part: "sum", tone: "action" }),
  text(160, 346, "1 is V_{ref}, 0 is ground", { part: "bits" }),
];

/** The R-2R ladder with three bits. The biggest bit sits at the op-amp. */
const ladder: Draw = [
  resistor(40, 130, 120, "2R", { down: true, part: "rail end" }),
  ground(40, 250, { part: "rail end" }),
  line(40, 130, 130, 130, { part: "rail end" }),
  resistor(130, 130, 120, "R", { part: "rail end" }),
  resistor(250, 130, 120, "R", { part: "rail" }),
  [130, 250, 370].map((x, i) => [
    resistor(x, 130, 120, "2R", {
      down: true,
      part: i ? `legs b${i}` : "legs end b0",
    }),
    dot(x, 130, { part: "rail" }),
    text(x, 278, `B_${i}`, { part: `legs b${i}`, tone: "action" }),
    text(x, 334, `1/${8 / 2 ** i}`, { part: `share b${i}` }),
  ]),
  text(500, 334, "of V_{ref}", { part: "share" }),
  line(370, 130, 470, 130, { part: "sum" }),
  opAmp(600, 170, { part: "sum" }),
  path("M470 210H452V230", { part: "sum" }),
  ground(452, 230, { part: "sum" }),
  dot(430, 130, { part: "sum" }),
  path("M430 130V36M625 36V170", { part: "sum" }),
  resistor(430, 36, 195, "R_f = R", { part: "sum" }),
  dot(625, 170, { part: "sum" }),
  line(600, 170, 660, 170, { part: "sum" }),
  text(648, 208, "v_o", { part: "sum", tone: "action" }),
];

const stairs = {
  at: [100, 40, 500, 300] as [number, number, number, number],
  x: [0, 8] as [number, number],
  y: [0, 8] as [number, number],
};
const place = placeIn(stairs);

const lesson: Lesson = {
  id: "dac",
  course: "MTE 2205",
  title: "From number to voltage: the DAC",
  topics: ["A/D and D/A converters"],
  asked:
    "Every final since 2018 has a DAC question, for 2 to 5 marks. Class tests of 2021, 2022 and 2023 gave 6 to 8 marks for one circuit: weighted resistors or the ladder.",
  recap: "write",
  stages: {
    stairs: {
      label:
        "The output of a 3 bit DAC over its codes. It climbs in equal steps, from 0 volts at 000 to 7 volts at 111.",
      draw: [
        graph({
          ...stairs,
          xName: "",
          yName: "volts",
          yMarks: [2, 4, 6, 8],
        }),
        path(
          Array.from({ length: 8 }, (_, i) => {
            const [x, y] = place(i, i);
            return `${i ? `V${y}` : `M${x} ${y}`}H${place(i + 1, i)[0]}`;
          }).join(""),
          { part: "steps", tone: "action" },
        ),
        ["000", "010", "100", "110"].map((code, i) =>
          text(place(i * 2 + 0.5, 0)[0], 370, code, {
            part: "codes",
            small: true,
          }),
        ),
        path("M100 40H600", { part: "ref", dashed: true, tone: "soft" }),
        text(420, 66, "V_{ref}", { part: "ref" }),
        path("M334 190V152M322 190h24M322 152h24", { part: "one" }),
        text(310, 160, "1 step", { part: "one", at: "end" }),
        text(470, 250, "3 bits, 8 codes", { part: "codes" }),
      ],
    },
    weighted: {
      label:
        "A DAC with weighted resistors. Three bits go through 2 R, 4 R and 8 R to the minus input of an op-amp with the feedback R.",
      draw: weighted,
    },
    twelve: {
      label:
        "With 12 bits the first resistor is 2 R and the last one is 4096 R.",
      draw: [
        text(110, 60, "B_1", { part: "first", tone: "action" }),
        resistor(140, 60, 240, "", { part: "first" }),
        text(490, 60, "20 kΩ", { part: "first" }),
        text(110, 130, "B_2", { part: "first", tone: "action" }),
        resistor(140, 130, 240, "", { part: "first" }),
        text(490, 130, "40 kΩ", { part: "first" }),
        path("M260 180v4m0 24v4m0 24v4", { part: "first" }),
        text(110, 290, "B_{12}", { part: "last", tone: "action" }),
        resistor(140, 290, 240, "", { part: "last" }),
        text(490, 290, "40.96 MΩ", { part: "last" }),
        text(340, 370, "2048 times bigger", { part: "last" }),
      ],
    },
    ladder: {
      label:
        "The R 2R ladder. Resistors R lie in a row, and from each point a resistor 2 R goes down to a bit. The biggest bit sits next to the op-amp.",
      draw: ladder,
    },
    look: {
      label:
        "Looking to the left from a point of the ladder, 2 R beside 2 R makes R. With the next R in the row this is 2 R again.",
      draw: [
        resistor(90, 90, 130, "2R", { down: true, part: "two" }),
        ground(90, 220, { part: "two" }),
        line(90, 90, 200, 90, { part: "two" }),
        resistor(200, 90, 130, "2R", { down: true, part: "two" }),
        ground(200, 220, { part: "two" }),
        dot(200, 90, { part: "two" }),
        resistor(200, 90, 130, "R", { part: "row" }),
        dot(330, 90, { part: "row" }),
        arrow(400, 140, 460, 140, { part: "same" }),
        resistor(560, 90, 130, "2R", {
          down: true,
          part: "same",
          tone: "action",
        }),
        ground(560, 220, { part: "same", tone: "action" }),
        line(500, 90, 560, 90, { part: "same", tone: "action" }),
        dot(500, 90, { part: "same", tone: "action" }),
        text(145, 300, "together R", { part: "two" }),
        text(290, 350, "with the next one 2R", { part: "row" }),
      ],
    },
    specs: {
      head: ["Look at", "It tells"],
      rows: [
        ["Resolution", "size of one step"],
        ["$V_{ref}$", "top of the output"],
        ["Linearity", "all steps equal?"],
        ["Speed", "values per second"],
        ["Settling time", "until it rests"],
        ["Errors", "offset and gain"],
      ],
    },
    write: {
      steps: [
        "Weighted: $2R, 4R, 8R$, one per bit",
        "Ladder: only $R$ and $2R$",
        "$v_o = -V_{ref}\\left(\\frac{B_1}{2} + \\frac{B_2}{4} + \\dots\\right)$",
        "Step $= V_{ref}/2^n$",
        "$2^n$ codes, $2^n - 1$ steps",
        "Resolution $= 100\\%/(2^n - 1)$",
      ],
    },
  },
  scenes: [
    {
      id: "stairs",
      title: "Every bit has a weight",
      lines: [
        {
          say: "A computer knows only numbers, but a loudspeaker needs a voltage. The DAC is a digital to analog converter, and stands between them.",
          cue: "stairs:steps,codes",
        },
        {
          say: "Its output climbs like stairs, one step for each code. The height of a step is the resolution.",
          cue: "stairs:steps,one",
        },
        {
          say: "Three bits give eight codes. So one step is an eighth of the reference voltage, and the top lies one step below it.",
          cue: "stairs:codes,ref,one",
          formula: "\\text{step} = \\dfrac{V_{ref}}{2^n}",
        },
        {
          say: "The first bit is worth half of the reference, the next one a quarter, then an eighth. The circuit only has to add them.",
          cue: "stairs:steps,ref",
        },
      ],
      stop: {
        question: "A 5 bit DAC has a reference of 16 V. How big is one step?",
        choices: ["0.5 V", "3.2 V", "0.516 V", "1 V"],
        answer: 0,
        because:
          "$2^5 = 32$, and $\\frac{16}{32} = 0.5$ V. Dividing by the 5 bits gives 3.2, but the codes count, not the bits.",
      },
    },
    {
      id: "weighted",
      title: "Resistors as weights",
      lines: [
        {
          say: "Each bit switches its resistor to the reference or to ground. A bigger resistor lets less current through, so its bit counts less.",
          cue: "weighted:bits,legs",
        },
        {
          say: "The currents meet at the minus input. The op-amp turns their sum into a voltage, with a minus sign.",
          cue: "weighted:sum,back",
          formula:
            "v_o = -V_{ref}\\left(\\dfrac{B_1}{2} + \\dfrac{B_2}{4} + \\dfrac{B_3}{8}\\right)",
        },
        {
          say: "With twelve bits the trouble starts. If the first resistor is twenty kilo ohms, the last one has to be over forty mega ohms.",
          cue: "twelve:first,last",
        },
        {
          say: "Nobody can make such different resistors exact enough. A small error in the first one is bigger than the whole last bit.",
          cue: "twelve:last",
        },
      ],
      stop: {
        question:
          "A weighted DAC has 8 bits, and its smallest resistor is 10 kΩ. How big is the largest?",
        choices: ["1.28 MΩ", "2.56 MΩ", "80 kΩ", "640 kΩ"],
        answer: 0,
        because:
          "It doubles seven times on the way from the first to the eighth bit: $10 \\times 2^7 = 1280$ kΩ.",
      },
    },
    {
      id: "ladder",
      title: "Only two resistors",
      lines: [
        {
          say: "The ladder needs only two values, R and two R. The biggest bit sits next to the op-amp.",
          cue: "ladder:rail,legs,sum",
        },
        {
          say: "Why does it work? At the far end, two R beside two R make R. Add the next R in the row, and you have two R again.",
          cue: "look:two,row,same",
        },
        {
          say: "So each point has two R on the left and two R below. They divide the voltage into halves. A bit that is one point further away counts half as much.",
          cue: "ladder:share,legs,rail",
          formula:
            "v_o = -V_{ref}\\left(\\dfrac{B_2}{2} + \\dfrac{B_1}{4} + \\dfrac{B_0}{8}\\right)",
        },
        {
          say: "For one zero one and eight volts, take a half and an eighth. The output is minus five volts.",
          text: "For 101 and 8 V, take a half and an eighth. The output is $-5$ V.",
          cue: "ladder:b2,b0,sum",
          formula:
            "v_o = -8\\left(\\dfrac12 + \\dfrac18\\right) = -5\\text{ V}",
        },
      ],
    },
    {
      id: "specs",
      title: "Choosing one",
      lines: [
        {
          say: "To choose a DAC, start with the resolution. In percent, it is one step compared with the highest output. The reference fixes the top.",
          cue: "specs:2",
          formula: "\\text{resolution} = \\dfrac{100\\%}{2^n - 1}",
        },
        {
          say: "Then look at how equal its steps are, and how many values it takes in a second.",
          cue: "specs:4",
        },
        {
          say: "The settling time says how long the output still moves after a new code. At last come the errors of offset and gain.",
          cue: "specs:6",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Define the DAC, and draw the circuit with one leg for each bit. Mark which bit is the biggest.",
          cue: "write:2",
        },
        {
          say: "Add the weights of the bits that are one. Multiply by the reference, and keep the minus sign.",
          cue: "write:3",
        },
        {
          say: "If the feedback resistor is not R, multiply once more, by R f over R.",
          text: "If the feedback resistor is not $R$, multiply once more, by $R_f/R$.",
          cue: "write:3",
        },
        {
          say: "Keep codes and steps apart. There is always one step less than codes, because the first code is zero.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const vref = rand.of([4, 8, 12]);
    const bits = rand.of(["1010", "0110", "1101", "0111"]);
    const d = parseInt(bits, 2);
    const n = rand.of([6, 8, 10]);
    const v = rand.of([5, 10]);
    const step = (1000 * v) / 2 ** n;
    const w = rand.of(["110", "011", "101"]);
    const wv = rand.of([6, 10, 14]);
    const wd = parseInt(w, 2);
    const m = rand.of([6, 9, 10]);
    const f = rand.of([4, 5, 6]);
    const parts = [...bits]
      .map((bit, i) => (bit === "1" ? `\\frac{1}{${2 ** (i + 1)}}` : ""))
      .filter(Boolean)
      .join(" + ");
    return [
      number(
        `An R-2R ladder DAC with 4 bits has $V_{ref}$ = ${vref} V and $R_f = R$. The code is ${bits}. What is $v_o$, in volts, with its sign?`,
        (-vref * d) / 16,
        "V",
        `$v_o = -${vref}\\left(${parts}\\right) = -${vref} \\times \\frac{${d}}{16} = ${(-vref * d) / 16}$ V.`,
      ),
      number(
        `An R-2R ladder DAC with 4 bits has $V_{ref}$ = ${vref} V and $R_f = 2R$. What is $v_o$ for the code ${bits}, in volts, with its sign?`,
        (-vref * d) / 8,
        "V",
        `With $R_f = R$ it is $${(-vref * d) / 16}$ V. Here the gain is twice as big: $2 \\times ${(-vref * d) / 16} = ${(-vref * d) / 8}$ V.`,
      ),
      number(
        `A weighted DAC has the resistors $2R$, $4R$ and $8R$, $R_f = R$ and $V_{ref}$ = ${wv} V. Its code is $B_1B_2B_3$ = ${w}, and $B_1$ is the biggest bit. What is the size of its output, in volts?`,
        (wv * wd) / 8,
        "V",
        `$${wv} \\times \\frac{${wd}}{8} = ${(wv * wd) / 8}$ V.`,
      ),
      number(
        `A DAC with ${n} bits has a reference of ${v} V. How big is one step, in mV?`,
        step,
        "mV",
        `$\\frac{${v}}{2^{${n}}} = \\frac{${v * 1000}\\text{ mV}}{${2 ** n}} = ${Number(step.toPrecision(4))}$ mV.`,
      ),
      number(
        `How many steps are there between the lowest and the highest output of a DAC with ${f} bits?`,
        2 ** f - 1,
        "",
        `It has $2^{${f}} = ${2 ** f}$ codes, and one step less than codes: ${2 ** f - 1}.`,
        0.1,
      ),
      number(
        `A weighted DAC has ${m} bits. How many times bigger is its largest resistor than its smallest?`,
        2 ** (m - 1),
        "",
        `It doubles from bit to bit, ${m - 1} times: $2^{${m - 1}} = ${2 ** (m - 1)}$.`,
        0.1,
      ),
      choice(
        rand,
        "Why does a ladder work better than weighted resistors with many bits?",
        [
          "It needs only two values, and these can match well",
          "It needs fewer resistors",
          "It needs no op-amp",
          "It has no settling time",
        ],
        "The ladder even needs more resistors, two for each bit. But $R$ and $2R$ are easy to make in the same way.",
      ),
      sort(
        rand,
        "Which specification answers the question?",
        {
          Resolution: ["What is the smallest change of the output?"],
          "Settling time": ["How long do I wait after a new code?"],
          Linearity: ["Are all steps of the same height?"],
          "Offset error": ["Is the output really 0 V for the code 0?"],
        },
        "Resolution is about one step, linearity about all steps together, and offset about the start.",
      ),
      order(
        rand,
        "The bits of a 4 bit DAC with $V_{ref}$ = 16 V are switched on alone. Order the outputs from small to big.",
        ["0001: 1 V", "0010: 2 V", "0100: 4 V", "1000: 8 V"],
        "Each bit is worth twice as much as the one to its right. The first bit gives half of the reference.",
      ),
    ];
  },
  written: [
    (rand) => {
      const v = rand.of([6, 10, 15]);
      const code = rand.of(["1001", "1100", "0101"]);
      const d = parseInt(code, 2);
      const on = [...code]
        .map((bit, i) => (bit === "1" ? `\\frac{1}{${2 ** (i + 1)}}` : ""))
        .filter(Boolean)
        .join(" + ");
      return {
        ask: `Draw an R-2R ladder DAC for 4 bits with $R_f = R$ and a reference of ${v} V. Work out its output for ${code}, and say how high its largest output is.`,
        guide: [
          [
            2,
            "The ladder: $R$ in a row, $2R$ at each bit and at the end, the biggest bit at the op-amp, $R_f = R$",
          ],
          [
            1,
            "At each point $2R$ on the left meets $2R$ below, so the voltage halves. The weights are $\\frac12$, $\\frac14$, $\\frac18$, $\\frac1{16}$",
          ],
          [
            1,
            `$v_o = -${v}\\left(${on}\\right) = ${Number(((-v * d) / 16).toFixed(4))}$ V`,
          ],
          [
            1,
            `Largest: $-${v} \\times \\frac{15}{16} = ${Number(((-v * 15) / 16).toFixed(4))}$ V, one step below ${v} V in size`,
          ],
        ],
        figure: { label: "The ladder with three bits.", draw: ladder },
      };
    },
    () => ({
      ask: "Draw a DAC with weighted resistors for 3 bits and derive its output. Why is this circuit not used for many bits, and what is used instead?",
      guide: [
        [1, "Legs $2R$, $4R$, $8R$, an op-amp with $R_f = R$"],
        [
          1,
          "The minus input is a virtual ground: $i = \\frac{V_{ref}}{2R}B_1 + \\frac{V_{ref}}{4R}B_2 + \\frac{V_{ref}}{8R}B_3$",
        ],
        [
          1,
          "$v_o = -iR_f = -V_{ref}\\left(\\frac{B_1}{2} + \\frac{B_2}{4} + \\frac{B_3}{8}\\right)$",
        ],
        [
          1,
          "For $n$ bits the resistors differ by $2^{n-1}$, too much to make them exact. The ladder needs only $R$ and $2R$",
        ],
      ],
      figure: { label: "Weighted resistors.", draw: weighted },
    }),
  ],
  past: {
    test: [
      "83e986a9-8a5c-4693-9468-53ed824e79fd",
      "dc879804-e965-4d98-b9cf-a31af08caa45",
      "68cbc90d-ebab-45a8-a043-2b9f55b8face",
      "0bad441a-9ff7-48c6-b62a-dd8787421a6d",
    ],
    final: [
      "321ca7d1-6c45-4269-995e-763851a9c8bb",
      "89ac9c20-11b4-4c0b-8088-75720c8a067c",
      "6dff6c9d-48b1-416c-b988-b1bac1932bed",
      "98d0d515-a7d1-4bd1-9feb-e8a5040d6703",
      "c39f3e9e-42c7-4927-aaed-1e52c434527e",
      "b86ef5c9-3e8c-43cf-ac57-5d2c254276fe",
    ],
  },
};
export default lesson;
