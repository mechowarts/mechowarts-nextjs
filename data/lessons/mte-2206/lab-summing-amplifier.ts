import {
  arrow,
  box,
  circle,
  dot,
  graph,
  ground,
  line,
  opAmp,
  path,
  placeIn,
  resistor,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { pot, tidy } from "./parts";

const axes = {
  at: [60, 30, 560, 340] as [number, number, number, number],
  x: [-15, 15] as [number, number],
  y: [-13, 13] as [number, number],
};
const place = placeIn(axes);

const lesson: Lesson = {
  id: "lab-summing-amplifier",
  course: "MTE 2206",
  title: "Summing amplifier: adding voltages",
  topics: ["Characteristics of a summing amplifier"],
  asked:
    "The last two series did this in one lab class. The lab quiz asks for the formula, what saturation is, and why the error grows near it.",
  recap: "board",
  stages: {
    circuit: {
      label:
        "Three inputs, each with a resistor, meet at the minus input of an op-amp. A feedback resistor goes from the output back to it. An inverter follows.",
      draw: [
        text(24, 90, "A", { part: "inputs" }),
        text(24, 170, "B", { part: "inputs" }),
        text(24, 250, "C", { part: "inputs" }),
        resistor(45, 90, 130, "", { part: "inputs" }),
        resistor(45, 170, 130, "", { part: "inputs" }),
        resistor(45, 250, 130, "", { part: "inputs" }),
        text(110, 52, "R", { part: "inputs" }),
        path("M175 90V250", { part: "inputs point" }),
        line(175, 170, 260, 170, { part: "point" }),
        dot(225, 170, { part: "point", tone: "action" }),
        text(212, 208, "0 V", { part: "point", tone: "action" }),
        path("M225 170V60H250M400 60H430V210", { part: "back" }),
        resistor(250, 60, 150, "R_f", { part: "back" }),
        opAmp(390, 210, { part: "amp" }),
        path("M260 250H245V290", { part: "amp" }),
        ground(245, 290, { part: "amp" }),
        line(390, 210, 480, 210, { part: "amp out" }),
        box(480, 170, 90, 80, "× -1", { part: "invert" }),
        arrow(570, 210, 640, 210, { part: "invert out" }),
        text(615, 170, "V_O", { part: "invert out" }),
        path("M52 90H175V170H225V60H430V210", {
          part: "flow",
          only: true,
          moves: true,
        }),
      ],
    },
    rig: {
      label:
        "Three controls between minus 5 and plus 5 volts give the inputs A, B and C. The amplifier adds them, and a meter shows the output.",
      draw: [
        line(60, 60, 300, 60, { part: "supply" }),
        line(60, 330, 300, 330, { part: "supply" }),
        text(180, 30, "+5 V", { part: "supply" }),
        text(180, 362, "-5 V", { part: "supply" }),
        [60, 180, 300].map((x, i) => [
          pot(x, 60, 270, { part: "pots" }),
          text(x + 58, 165, "ABC"[i], { part: "pots", tone: "action" }),
        ]),
        box(450, 125, 110, 140, "add", { part: "add" }),
        [155, 195, 235].map((y, i) => [
          text(408, y, "ABC"[i], { part: "add", tone: "action" }),
          arrow(424, y, 446, y, { part: "add" }),
        ]),
        arrow(560, 195, 602, 195, { part: "meter" }),
        circle(640, 195, 34, "V", { part: "meter" }),
      ],
    },
    steps: {
      steps: [
        "Wire three controls to A, B and C, all in the middle",
        "Supply on: move each control, and watch the output",
        "Turn all up until the output stops rising",
        "Set A, B and C with the multimeter",
        "Read the output. Repeat for each row",
      ],
    },
    table: {
      head: ["A, B, C in V", "Sum", "Output"],
      rows: [
        ["+1, +2, +1", "+4 V", "+4.04 V"],
        ["-4, +3, +2", "+1 V", "+1.02 V"],
        ["-2, -3, -1", "-6 V", "-5.95 V"],
        ["+4, +5, +4", "+13 V", "+9.8 V"],
      ],
    },
    flat: {
      label:
        "The output follows the sum in a straight line, until it stays flat near plus or minus ten volts.",
      draw: [
        graph({
          ...axes,
          xName: "sum",
          yName: "output",
          yMarks: [
            [9.8, "9.8"],
            [-9.8, "-9.8"],
          ],
          curves: [
            { f: (x) => x, from: -9.8, to: 9.8, part: "line", tone: "action" },
            { f: () => 9.8, from: 9.8, part: "flat" },
            { f: () => -9.8, to: -9.8, part: "flat" },
            { f: (x) => x, from: 9.8, to: 12.6, part: "flat", dashed: true },
          ],
        }),
        [4, 1, -6].map((x) => dot(...place(x, x), { part: "line" })),
        dot(...place(13, 9.8), { part: "flat" }),
        text(545, 150, "saturated", { part: "flat" }),
      ],
    },
    board: {
      points: [
        "Op-amp: $-R_f(V_1/R_1 + V_2/R_2 + V_3/R_3)$",
        "After the inverter: $V_A + V_B + V_C$",
        "Minus input at 0 V: a virtual ground",
        "Above about 10 V it saturates",
        "Leave saturated rows out of the average",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "A sound mixer adds the voltages of many microphones into one. The circuit in it is a summing amplifier.",
          cue: "circuit:inputs,out",
        },
        {
          say: "Each input drives a current through its own resistor. All of them meet at the minus input of the op-amp.",
          cue: "circuit:inputs,flow",
        },
        {
          say: "The op-amp keeps this point at almost zero volts, though it isn't connected to ground. We call it a virtual ground.",
          cue: "circuit:point,amp",
        },
        {
          say: "No current goes into the op-amp. So the whole sum has to flow on through the feedback resistor, and it makes the output.",
          cue: "circuit:flow,back",
          formula:
            "V = -R_f\\left(\\dfrac{V_1}{R_1} + \\dfrac{V_2}{R_2} + \\dfrac{V_3}{R_3}\\right)",
        },
        {
          say: "On our trainer all resistors are equal, and an inverter turns the sign back. So the output is simply the sum.",
          cue: "circuit:invert,out",
          formula: "V_O = V_A + V_B + V_C",
        },
      ],
      stop: {
        question:
          "A = -2 V, B = 4.5 V and C = -1 V. What does the trainer give?",
        choices: ["-1.5 V", "7.5 V", "1.5 V", "5.5 V"],
        answer: 2,
        because:
          "Add them with their signs: $-2 + 4.5 - 1 = 1.5$ V. The inverter has already turned the sign of the op-amp back.",
      },
    },
    {
      id: "bench",
      title: "On the bench",
      lines: [
        {
          say: "Three controls make the three inputs. Each can go from minus five to plus five volts, and the middle is zero.",
          cue: "rig:supply,pots",
        },
        {
          say: "Wire them to the amplifier, and put the meter at the output.",
          cue: "steps:1",
        },
        {
          say: "Switch on, and move one control at a time. The output has to follow each of them.",
          cue: "steps:2",
        },
        {
          say: "Then turn all of them up. At some point the output stops rising. Write that voltage down.",
          cue: "steps:3",
        },
        {
          say: "Now take the rows of the table. Set the three inputs with the multimeter, and read the output.",
          cue: "steps:5",
        },
      ],
    },
    {
      id: "read",
      title: "Read and calculate",
      lines: [
        {
          say: "Add the inputs with their signs. That is the expected output. The reading should be very close.",
          cue: "table:3",
        },
        {
          say: "The error is the difference, divided by the expected value.",
          cue: "table:3",
          formula:
            "\\left|\\dfrac{V_{read} - V_{sum}}{V_{sum}}\\right| \\times 100\\%",
        },
        {
          say: "Look at the last row. Thirteen volts were expected, and only nine point eight came out. Is the circuit broken?",
          cue: "table:4",
        },
      ],
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "No. The op-amp runs on twelve volts, and its output can't quite reach that. It stays flat. This is saturation.",
          cue: "flat:flat",
        },
        {
          say: "Below that, the points lie on a straight line. So judge the amplifier only by the rows that aren't saturated.",
          cue: "flat:line",
        },
        {
          say: "Small errors come from the resistors, and from setting the inputs. After you set one, check the other two again.",
          cue: "rig:pots,supply,add",
        },
      ],
      stop: {
        question:
          "The inputs are 5 V, 4 V and 3 V. The meter shows 9.8 V. What do you write?",
        choices: [
          "The amplifier is saturated",
          "The gain has fallen to 0.82",
          "One of the resistors is wrong",
          "The meter shows too little",
        ],
        answer: 0,
        because:
          "12 V were expected, but the output can’t go higher than about 10 V. With smaller inputs the same circuit is right again.",
      },
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Draw the op-amp with three resistors at the minus input, and write both formulas.",
          cue: "board:2",
        },
        {
          say: "Explain the virtual ground, and why no current goes into the op-amp.",
          cue: "board:3",
        },
        {
          say: "Show the row where the output stopped near ten volts. That is saturation, and the supply sets it.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const a = rand.of([-3.5, -2.5, -1.5]);
    const b = rand.of([4, 4.5, 5]);
    const c = rand.of([-1, 1, 2]);
    const sum = a + b + c;
    const read = rand.of([5.85, 5.88, 6.12, 6.15]);
    const rf = rand.of([20, 30, 50]);
    const v1 = rand.of([0.5, 1]);
    const v2 = rand.of([0.4, 0.8]);
    return [
      number(
        `On the trainer, A is ${a} V, B is ${b} V and C is ${c} V. What should the output be?`,
        sum,
        "V",
        `$${a} + ${b} ${c < 0 ? "-" : "+"} ${Math.abs(c)} = ${tidy(sum)}$ V.`,
      ),
      number(
        `You expect 6 V and read ${read} V. How big is the error in percent? Leave out the sign.`,
        (Math.abs(read - 6) / 6) * 100,
        "%",
        `The gap is ${tidy(Math.abs(read - 6))} V. Divided by 6 V that is ${tidy((Math.abs(read - 6) / 6) * 100)}%.`,
        3,
      ),
      number(
        `An op-amp adds two inputs, without an inverter behind it. Both input resistors are 10 kΩ and $R_f$ is ${rf} kΩ. The inputs are ${v1} V and ${v2} V. What is the output? Mind the sign.`,
        (-rf / 10) * (v1 + v2),
        "V",
        `$-\\dfrac{${rf}}{10}(${v1} + ${v2}) = ${tidy((-rf / 10) * (v1 + v2))}$ V.`,
      ),
      order(
        rand,
        "Put the steps on the bench in order.",
        [
          "Wire the controls and put them in the middle",
          "Switch on, and test each input alone",
          "Turn all up, and note the saturation voltage",
          "Set the inputs of the first row",
          "Read the output, and take the next row",
        ],
        "You find the limit first. Then you know which rows of the table can be right at all.",
      ),
      choice(
        rand,
        "Which row will show the biggest error?",
        [
          "+4 V, +3 V, +5 V",
          "-4 V, +3 V, +5 V",
          "-4 V, -3 V, +5 V",
          "+4 V, -3 V, +5 V",
        ],
        "The first sums to 12 V, and the output stops near 10 V. The others stay well inside the limit.",
      ),
      choice(
        rand,
        "Output and sum agree in size, but the sign is always wrong. What is likely?",
        [
          "The output was taken before the inverter",
          "The op-amp is saturated",
          "The feedback resistor is too big",
          "One input is open",
        ],
        "The summing stage turns the sign. Only the inverter behind it turns the sign back.",
      ),
    ];
  },
  viva: [
    {
      ask: "What does a summing amplifier do?",
      say: "Its output is proportional to the sum of its input voltages, each with its sign.",
    },
    {
      ask: "Write the output of a summing amplifier with three inputs.",
      say: "$V = -R_f(V_1/R_1 + V_2/R_2 + V_3/R_3)$. With equal resistors it is minus the sum.",
    },
    {
      ask: "Why is there a minus sign, and why is it not on our trainer?",
      say: "The inputs go to the inverting input, so the output is upside down. The trainer has an inverter behind it that turns it back.",
    },
    {
      ask: "What is a virtual ground?",
      say: "The minus input stays at almost 0 volts because of the feedback, although it is not connected to ground.",
    },
    {
      ask: "Why don’t the inputs disturb each other?",
      say: "They meet at a point that is held at 0 volts. So the current of each input depends only on its own voltage and resistor.",
    },
    {
      ask: "What was the largest output, and why is there a limit?",
      say: "A little under 10 volts. The op-amp runs on plus and minus 12 volts, and the output can’t go beyond its supply.",
    },
    {
      ask: "Why is the error so large when the sum is 12 V?",
      say: "The amplifier is saturated. That is a limit of the supply, not an error in adding.",
    },
    {
      ask: "Which resistor sets the gain?",
      say: "The feedback resistor. The gain of each input is $R_f$ divided by its own resistor.",
    },
    {
      ask: "How would you give one input twice the weight?",
      say: "I make its input resistor half as large. Then its current, and its share of the output, are twice as big.",
    },
    {
      ask: "Where is a summing amplifier used?",
      say: "In audio mixers, in digital to analog converters, and to add the parts of a PID controller.",
    },
  ],
};
export default lesson;
