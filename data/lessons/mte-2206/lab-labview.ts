import {
  arrow,
  box,
  graph,
  line,
  path,
  text,
  type Draw,
  type Look,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { lamp } from "./parts";

/** A function on the block diagram: a triangle that points to the right. */
const node = (x: number, y: number, sign: string, look?: Look): Draw => [
  path(`M${x} ${y - 38}v76l62 -38z`, look),
  text(x + 22, y, sign, look),
];

const room = (t: number) =>
  26 + 1.1 * Math.sin(2.2 * t) + 0.5 * Math.sin(7 * t);

const lesson: Lesson = {
  id: "lab-labview",
  course: "MTE 2206",
  title: "LabVIEW: first programs and room temperature control",
  topics: ["Study of LabVIEW", "Design of a room temperature control system"],
  asked:
    "The last three series did this in one or two lab classes. It fills a big part of the lab quiz: the two windows, dataflow, loops, and the two modes of the controller.",
  recap: "board",
  stages: {
    windows: {
      label:
        "Two windows. The front panel shows the boxes a, b and sum. The block diagram shows a and b wired to a plus sign, and on to sum.",
      draw: [
        text(160, 30, "Front panel", { part: "front" }),
        box(10, 60, 300, 290, "", { part: "front" }),
        text(520, 30, "Block diagram", { part: "back" }),
        box(370, 60, 300, 290, "", { part: "back" }),
        text(80, 95, "a", { part: "front" }),
        box(40, 115, 80, 55, "3", { part: "front control" }),
        text(80, 235, "b", { part: "front" }),
        box(40, 255, 80, 55, "4", { part: "front control" }),
        text(230, 165, "sum", { part: "front" }),
        box(190, 185, 80, 55, "7", { part: "front show" }),
        box(385, 115, 60, 55, "a", { part: "back control" }),
        box(385, 255, 60, 55, "b", { part: "back control" }),
        path("M445 142H470V192H485M445 282H470V232H485", { part: "back" }),
        node(485, 212, "+", { part: "back" }),
        line(547, 212, 580, 212, { part: "back" }),
        box(580, 185, 80, 55, "sum", { part: "back show" }),
      ],
    },
    flow: {
      label:
        "a and b go into a plus. Its result and c go into a times. The times waits until both have arrived.",
      draw: [
        box(20, 60, 80, 60, "a", { part: "first" }),
        box(20, 180, 80, 60, "b", { part: "first" }),
        box(20, 310, 80, 60, "c", { part: "second" }),
        path("M100 90H150V130H190M100 210H150V170H190", { part: "first" }),
        node(190, 150, "+", { part: "first" }),
        path("M252 150H330V210H380M100 340H330V250H380", { part: "second" }),
        node(380, 230, "×", { part: "second" }),
        line(442, 230, 520, 230, { part: "second" }),
        box(520, 200, 130, 60, "result", { part: "second" }),
        path("M100 90H150V130H190M100 210H150V170H190", {
          part: "first",
          only: true,
          moves: true,
        }),
        path("M252 150H330V210H380M100 340H330V250H380", {
          part: "second",
          only: true,
          moves: true,
        }),
        text(465, 330, "waits for both", { part: "wait", tone: "action" }),
        arrow(425, 310, 410, 275, { part: "wait", tone: "action" }),
      ],
    },
    loop: {
      label:
        "A For Loop: a frame with the count N, the step number i, and a shift register on both sides that carries the sum to the next round.",
      draw: [
        path("M150 50h400v300h-400z", { part: "frame" }),
        box(165, 65, 50, 50, "N", { part: "count" }),
        box(175, 275, 50, 50, "i", { part: "step" }),
        box(125, 180, 50, 44, "▼", { part: "register", tone: "action" }),
        box(525, 180, 50, 44, "▲", { part: "register", tone: "action" }),
        path("M175 202H300M225 300H270V238H300", { part: "inside" }),
        node(300, 220, "+", { part: "inside" }),
        path("M362 220H440V202H525", { part: "inside" }),
        box(20, 175, 55, 55, "0", { part: "start" }),
        line(75, 202, 125, 202, { part: "start" }),
        line(575, 202, 600, 202, { part: "out" }),
        text(638, 202, "sum", { part: "out" }),
        path("M550 178V20H150V178", {
          part: "register",
          tone: "action",
          dashed: true,
        }),
      ],
    },
    zones: {
      label:
        "A temperature scale. Below 20 degrees the heater is on, above 26 degrees the AC is on, and in between both are off.",
      draw: [
        arrow(20, 230, 660, 230),
        text(650, 265, "°C", { small: true }),
        path("M230 205v50M430 205v50", { part: "limits" }),
        text(230, 280, "20", { part: "limits" }),
        text(430, 280, "26", { part: "limits" }),
        path("M25 200H225", { part: "cold", tone: "action" }),
        text(125, 160, "heater on", { part: "cold", tone: "action" }),
        text(330, 160, "both off", { part: "gap" }),
        path("M435 200H640", { part: "warm", tone: "action" }),
        text(540, 160, "AC on", { part: "warm", tone: "action" }),
      ],
    },
    caseBox: {
      label:
        "A Case Structure. The mode switch goes to its question mark. In the True case, the temperature is compared with the two limits, and the results go to the lamps of AC and heater.",
      draw: [
        text(70, 40, "mode", { part: "mode" }),
        box(30, 60, 80, 50, "T/F", { part: "mode" }),
        line(110, 85, 170, 85, { part: "mode" }),
        box(170, 62, 46, 46, "?", { part: "mode", tone: "action" }),
        path("M193 30H560V370H193V108M193 62V30", { part: "frame" }),
        text(376, 52, "True", { part: "frame" }),
        box(15, 205, 110, 60, "temp", { part: "auto" }),
        path("M125 235H270V150H300M270 235V300H300", { part: "auto" }),
        box(300, 122, 140, 56, "> 26", { part: "auto" }),
        box(300, 272, 140, 56, "< 20", { part: "auto" }),
        path("M440 150H600M440 300H600", { part: "auto" }),
        lamp(620, 150, true, { part: "lamps" }),
        lamp(620, 300, false, { part: "lamps" }),
        text(620, 105, "AC", { part: "lamps" }),
        text(622, 255, "heater", { part: "lamps" }),
      ],
    },
    steps: {
      steps: [
        "Front panel: a slider, three switches, two LEDs",
        "Block diagram: a Case Structure with the mode switch",
        "True: compare the slider with both limits",
        "False: wire the AC and heater switches to the LEDs",
        "Run continuously, and test every zone in both modes",
      ],
    },
    chatter: {
      label:
        "The temperature swings around the limit of 26 degrees. The AC goes on and off each time it crosses.",
      draw: [
        graph({
          at: [90, 30, 540, 200],
          x: [0, 9],
          y: [24, 28],
          xName: "time",
          yMarks: [26],
          curves: [
            { f: room, part: "temp" },
            { f: () => 26, dashed: true, part: "limit", tone: "action" },
          ],
        }),
        graph({
          at: [90, 290, 540, 70],
          x: [0, 9],
          y: [0, 1.4],
          yMarks: [[1, "AC"]],
          curves: [
            { f: (t) => (room(t) > 26 ? 1 : 0), part: "ac", tone: "action" },
          ],
        }),
      ],
    },
    board: {
      points: [
        "Front panel: what you see. Block diagram: the program",
        "A function runs when all its inputs have arrived",
        "A shift register carries a value to the next round",
        "True: the limits decide. False: the switches decide",
        "Heater below the low limit, AC above the high one",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "Two windows",
      lines: [
        {
          say: "With Lab View you draw a program with boxes and wires. The result works like an instrument, so it is called a virtual instrument.",
          text: "With LabVIEW you draw a program with boxes and wires. The result works like an instrument, so it is called a virtual instrument, or VI.",
          cue: "windows",
        },
        {
          say: "The front panel is what the user sees. A control takes a value in. An indicator shows a value.",
          cue: "windows:front,control,show",
        },
        {
          say: "The block diagram is the program behind it. Each thing on the panel has a partner here, and wires carry the values.",
          cue: "windows:back,control,show",
        },
        {
          say: "What runs first? A function runs as soon as all its inputs have arrived. This is called dataflow.",
          cue: "flow:first",
        },
        {
          say: "So the times sign has to wait for the plus. The place on the screen doesn't matter, only the wires do.",
          cue: "flow:second,wait",
        },
      ],
    },
    {
      id: "loop",
      title: "Loops",
      lines: [
        {
          say: "A For Loop repeats what is inside its frame, N times. A While Loop goes on until a condition stops it.",
          cue: "loop:frame,count",
        },
        {
          say: "The box with i is the number of the round. It starts at zero, and that is a favourite question.",
          cue: "loop:step",
        },
        {
          say: "To add things up, a round has to know the result of the last one. The shift register carries it over.",
          cue: "loop:register,inside",
        },
        {
          say: "Give it a first value, here zero. If you don't, it starts with what was left from the last run.",
          cue: "loop:start,register",
        },
      ],
      stop: {
        question:
          "N is 5. The loop adds i to a shift register that starts at 0. What comes out?",
        choices: ["15", "5", "10", "20"],
        answer: 2,
        because:
          "i goes 0, 1, 2, 3, 4, and never reaches 5. The sum is 10. For 1 to 5 you would add i + 1.",
      },
    },
    {
      id: "room",
      title: "The room controller",
      lines: [
        {
          say: "Now a real task: keep a room comfortable. When it is too cold, switch on the heater. When it is too warm, the AC.",
          cue: "zones:cold,warm",
        },
        {
          say: "Between the two limits both stay off. So they never work against each other.",
          cue: "zones:gap,limits",
        },
        {
          say: "The user can also take over by hand. For this we use a Case Structure, a frame with two pages, and a switch picks the page.",
          cue: "caseBox:mode,frame",
        },
        {
          say: "On the page True, the temperature is compared with both limits, and each result goes to a lamp. This is the automatic mode.",
          cue: "caseBox:auto,lamps",
        },
        {
          say: "On the page False, the lamps simply follow two switches. This is the manual mode.",
          cue: "steps:4",
        },
        {
          say: "Then run it, move the slider through all three zones, and test both modes.",
          cue: "steps:5",
        },
      ],
      stop: {
        question:
          "The mode is automatic and the slider is at 23 °C. You press the AC switch. What happens?",
        choices: [
          "Nothing, the AC stays off",
          "The AC goes on",
          "The heater goes on",
          "The AC goes on for a moment",
        ],
        answer: 0,
        because:
          "In automatic mode the page False isn’t running, so its switches do nothing. And 23 °C lies between the limits.",
      },
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "If the run arrow looks broken, click on it. It lists the errors. Often two ends of a wire don't have the same type.",
          cue: "windows:back",
        },
        {
          say: "If a lamp is wired on only one page of the case, that is an error too. Every page has to give a value.",
          cue: "caseBox:frame,lamps",
        },
        {
          say: "In a real room the temperature shakes a little. At the limit, the AC then goes on and off all the time.",
          cue: "chatter:temp,limit,ac",
        },
        {
          say: "The cure is hysteresis: switch on at twenty six degrees, but switch off only at twenty five.",
          cue: "chatter:limit,ac",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Explain the two windows, and what dataflow means.",
          cue: "board:2",
        },
        {
          say: "Explain the shift register with the example of a sum.",
          cue: "board:3",
        },
        {
          say: "And show your controller: two modes, two limits, and a gap in between.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const n = rand.of([4, 6, 7]);
    const f = rand.of([4, 5]);
    const factorial = f === 4 ? 24 : 120;
    const low = rand.of([18, 19, 20]);
    const high = rand.of([25, 26, 27]);
    const t = rand.of([15, 16, 30, 31, 22, 23]);
    const state =
      t < low
        ? "Heater on, AC off"
        : t > high
          ? "AC on, heater off"
          : "Both off";
    return [
      number(
        `A For Loop has N = ${n}. A shift register starts at 0, and each round adds i. What is the result?`,
        (n * (n - 1)) / 2,
        "",
        `i goes from 0 to ${n - 1}, and the sum of these is ${(n * (n - 1)) / 2}.`,
      ),
      number(
        `A For Loop has N = ${f}. A shift register starts at 1, and each round multiplies by i + 1. What is the result?`,
        factorial,
        "",
        `The rounds multiply by 1, 2, 3 and so on up to ${f}. That is ${f}! = ${factorial}. With i alone, the first round would make it 0.`,
      ),
      choice(
        rand,
        `Automatic mode. The heater works below ${low} °C and the AC above ${high} °C. The slider is at ${t} °C. What is on?`,
        [
          state,
          ...[
            "Heater on, AC off",
            "AC on, heater off",
            "Both off",
            "Both on",
          ].filter((one) => one !== state),
        ],
        "Compare the temperature with both limits. Between them, both comparisons are false.",
      ),
      sort(
        rand,
        "Where do you find it?",
        {
          "Front panel": ["Slider for the temperature", "LED of the heater"],
          "Block diagram": ["Case Structure", "Shift register", "Add function"],
        },
        "The user sees controls and indicators. Structures, functions and wires are on the block diagram.",
      ),
      order(
        rand,
        "Put the steps for the controller in order.",
        [
          "Place slider, switches and LEDs",
          "Wire the mode switch to a Case Structure",
          "Fill the page True with two comparisons",
          "Fill the page False with two wires",
          "Run it, and test both modes",
        ],
        "The panel comes first, because each part of it brings its terminal to the block diagram.",
      ),
      choice(
        rand,
        "Your sum is right in the first run. In the second run it is too big. Why?",
        [
          "The shift register has no first value",
          "N is one too high",
          "i starts at 1 in the second run",
          "The loop should be a While Loop",
        ],
        "Without a first value, the register keeps the result of the last run. Wire a 0 to it from the left.",
      ),
    ];
  },
  viva: [
    {
      ask: "What does LabVIEW stand for?",
      say: "Laboratory Virtual Instrument Engineering Workbench. It is a graphical programming tool from National Instruments.",
    },
    {
      ask: "What are the two parts of a VI?",
      say: "The front panel with controls and indicators, and the block diagram with the program behind it.",
    },
    {
      ask: "What is the difference between a control and an indicator?",
      say: "A control takes a value in, such as a slider. An indicator shows a value, such as an LED.",
    },
    {
      ask: "What does dataflow programming mean?",
      say: "A function runs as soon as all its inputs have arrived. So the wires set the order, not the place on the screen.",
    },
    {
      ask: "What is the difference between a For Loop and a While Loop?",
      say: "A For Loop runs a fixed number of times, N. A While Loop runs until its condition stops it, and at least once.",
    },
    {
      ask: "What is a shift register?",
      say: "A pair of terminals on the sides of a loop. It hands the value of one round over to the next round.",
    },
    {
      ask: "What does a Case Structure do?",
      say: "It has several pages, and only one of them runs. The value at its selector decides which one.",
    },
    {
      ask: "Explain the two modes of your temperature controller.",
      say: "In automatic mode the temperature is compared with two limits. In manual mode, two switches control the AC and the heater directly.",
    },
    {
      ask: "Why are there two limits and not one?",
      say: "With one limit, either the heater or the AC would always be on. Between two limits both can rest.",
    },
    {
      ask: "When is the output of XOR true?",
      say: "When its two inputs are different.",
    },
    {
      ask: "What would you need to use a real sensor?",
      say: "A data acquisition device that turns the voltage of the sensor into numbers. The slider in the program is then replaced by its reading.",
    },
    {
      ask: "What is a subVI?",
      say: "A VI that is used as one block inside another VI, like a function in a text language.",
    },
  ],
};
export default lesson;
