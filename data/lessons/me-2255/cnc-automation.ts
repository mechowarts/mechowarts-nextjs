import { arrow, box, circle, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, rect } from "./parts";

const loop: Draw = [
  box(10, 40, 150, 70, ["program"], { part: "program" }),
  arrow(162, 75, 216, 75, { part: "program" }),
  box(220, 40, 200, 70, ["control unit"], { part: "control", tone: "action" }),
  arrow(422, 75, 496, 75, { part: "drive" }),
  box(500, 40, 150, 70, ["motor"], { part: "drive" }),
  path("M575 112V318H545", { part: "drive" }),
  // Screw, table and tool
  path(
    `M165 306H545V330H165z${Array.from({ length: 24 }, (_, i) => `M${172 + i * 15} 306l8 24`).join("")}`,
    { part: "machine" },
  ),
  box(270, 262, 170, 44, [], { part: "machine" }),
  cut([rect(310, 226, 90, 36)], { part: "machine" }),
  path("M343 150H367V212L355 224L343 212z", {
    part: "machine",
    tone: "action",
    fill: true,
  }),
  text(505, 270, "table", { part: "machine" }),
  arrow(300, 366, 410, 366, { part: "machine", tone: "action" }),
  // Feedback
  circle(135, 318, 26, [], { part: "feedback", tone: "action" }),
  path("M135 318L148 302", { part: "feedback", tone: "action" }),
  text(110, 375, "sensor", { part: "feedback", tone: "action" }),
  path("M135 290V160H262", { part: "feedback", tone: "action" }),
  arrow(262, 160, 262, 114, { part: "feedback", tone: "action" }),
  text(170, 200, "feedback", {
    part: "feedback",
    tone: "action",
    at: "start",
  }),
];

const names = [
  ["enterprise", "orders, plans"],
  ["plant", "the factory"],
  ["cell", "robot, machines"],
  ["machine", "one CNC lathe"],
  ["device", "sensors, motors"],
];
const levels: Draw = names.map(([name, example], i) => {
  const y = 8 + i * 80;
  return [
    box(110 - i * 22, y, 180 + i * 44, 52, [name], {
      part: name,
      tone: i === 4 ? "action" : undefined,
    }),
    text(405, y + 26, example, { part: name, at: "start" }),
    i < 4
      ? [
          arrow(220, y + 56, 220, y + 76, { part: "down" }),
          arrow(180, y + 76, 180, y + 56, { part: "up", tone: "action" }),
        ]
      : [],
  ];
});

const lesson: Lesson = {
  id: "cnc-automation",
  course: "ME 2255",
  title: "CNC machines and automation",
  topics: ["Automation and CNC Machine tools"],
  asked:
    "CNC and automation came in three finals, in two of them with two questions, for 3 or 4 marks each.",
  recap: "write",
  stages: {
    loop: {
      label:
        "A program goes to the control unit. It drives a motor, the motor turns a screw, and the screw moves the table with the work. A sensor reports the position back to the control unit.",
      draw: loop,
    },
    code: {
      head: ["Word", "Meaning"],
      rows: [
        ["G00", "move fast, no cut"],
        ["G01", "straight cut"],
        ["X, Z", "where to go"],
        ["F, S", "feed, spindle speed"],
        ["M03", "spindle on"],
      ],
    },
    steps: {
      steps: [
        "Study the drawing",
        "Plan tools, speeds and feeds",
        "Write the program and load it",
        "Clamp the bar, set the tools",
        "Set the zero point",
        "Test run without cutting",
        "Cut, then measure the first part",
      ],
    },
    types: {
      label:
        "Kinds of parts against number of pieces. Programmable automation is for many kinds and few pieces, fixed automation for one kind and very many pieces. Flexible automation lies between them.",
      draw: [
        arrow(80, 350, 640, 350),
        arrow(80, 350, 80, 20),
        text(640, 385, "pieces per year", { at: "end" }),
        text(100, 20, "kinds of parts", { at: "start" }),
        box(105, 60, 220, 74, ["programmable"], { part: "programmable" }),
        box(270, 158, 170, 74, ["flexible"], {
          part: "flexible",
          tone: "action",
        }),
        box(460, 256, 150, 74, ["fixed"], { part: "fixed" }),
        text(345, 98, "CNC", { part: "programmable", at: "start" }),
        text(460, 196, "robot cell", { part: "flexible", at: "start" }),
        text(440, 296, "bottling line", { part: "fixed", at: "end" }),
      ],
    },
    good: {
      head: ["Good", "Bad"],
      rows: [
        ["exact, equal parts", "high price"],
        ["difficult shapes", "trained people"],
        ["quick to change", "costly repair"],
        ["less scrap", "not for one part"],
      ],
    },
    levels: {
      label:
        "Five levels, one above the other: device, machine, cell, plant, enterprise. Orders go down, and data comes up.",
      draw: levels,
    },
    write: {
      points: [
        "Program, control unit, drive, machine, sensor",
        "Seven steps from drawing to part",
        "Fixed, programmable, flexible",
        "Device, machine, cell, plant, enterprise",
        "Orders go down, data comes up",
      ],
    },
  },
  scenes: [
    {
      id: "loop",
      title: "A machine that reads",
      lines: [
        {
          say: "On a normal lathe a person turns the wheels. On a C N C machine, a computer does it, and it reads a program.",
          text: "On a normal lathe a person turns the wheels. On a CNC machine, a computer does it, and it reads a program.",
          cue: "loop:program,control",
        },
        {
          say: "The program is a list of short words. Each line says how to move, where to go, and how fast.",
          cue: "code",
        },
        {
          say: "The control unit reads it line by line, and sends signals to the drives. A motor turns a screw, and the table moves.",
          cue: "loop:control,drive,machine",
        },
        {
          say: "Did the table really arrive? A sensor measures it and tells the control unit. If it is wrong, the motor corrects it.",
          cue: "loop:feedback,control",
        },
      ],
      stop: {
        question: "The sensor of the table breaks. What is lost?",
        choices: [
          "The control unit can't read the program",
          "The control unit doesn't notice a wrong position",
          "The spindle can't turn any more",
          "The tool can't be changed",
        ],
        answer: 1,
        because:
          "Without feedback the unit only gives orders. It never learns where the table really is.",
      },
    },
    {
      id: "steps",
      title: "From the drawing to the part",
      lines: [
        {
          say: "How do you make a part on it? First think: read the drawing, plan the tools, and write the program.",
          cue: "steps:3",
        },
        {
          say: "Then prepare the machine. Clamp the bar, set the tools, and tell it where zero is. All positions count from there.",
          cue: "steps:5",
        },
        {
          say: "Run it once without cutting, since a wrong number can crash the tool. Then cut, and measure the first part.",
          cue: "steps:7",
        },
        {
          say: "The second part is then as good as the first one. For a new shape you only change the program.",
          cue: "good",
        },
      ],
    },
    {
      id: "types",
      title: "Three types of automation",
      lines: [
        {
          say: "Automation means that a process runs by itself, with little help from people. How much it can change makes three types.",
          cue: "types",
        },
        {
          say: "Fixed automation makes one product, millions of times. It is very fast, but it can hardly be changed.",
          cue: "types:fixed",
        },
        {
          say: "Programmable automation makes batches. Between two batches you stop, and load a new program and new tools.",
          cue: "types:programmable",
        },
        {
          say: "Flexible automation switches without a stop. So different products can follow each other on the same line.",
          cue: "types:flexible",
        },
      ],
      stop: {
        question:
          "A factory makes 80 kinds of shafts, 50 pieces of each. What fits?",
        choices: [
          "Fixed automation",
          "No automation can do this",
          "A bottling line",
          "Programmable automation",
        ],
        answer: 3,
        because:
          "Many kinds in small batches need machines that get a new program, such as CNC lathes.",
      },
    },
    {
      id: "levels",
      title: "Five levels in a company",
      lines: [
        {
          say: "Automation is built in levels. At the bottom are devices: sensors that measure, and motors that move.",
          cue: "levels:device",
        },
        {
          say: "Many devices make one machine. Some machines with a robot make a cell. All cells together make the plant.",
          cue: "levels:machine,cell,plant",
        },
        {
          say: "On top is the enterprise, with orders, money and plans. Orders go down through the levels, and data comes up.",
          cue: "levels:enterprise,down,up",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For the configuration, draw the chain from the program to the sensor, and close the loop.",
          cue: "write:1",
        },
        {
          say: "For the working steps of a C N C lathe, start with the drawing, and end with measuring.",
          text: "For the working steps of a CNC lathe, start with the drawing, and end with measuring.",
          cue: "write:2",
        },
        {
          say: "Name the three types with one example each.",
          cue: "write:3",
        },
        {
          say: "Draw the five levels as a flowchart, with arrows in both directions.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    order(
      rand,
      "A part is made on a CNC lathe. Put the steps in order.",
      [
        "Read the drawing and plan the tools",
        "Write and load the program",
        "Clamp the bar and set the zero point",
        "Test run without cutting",
        "Cut the first part and measure it",
      ],
      "The zero point comes before the test run. Without it all positions are wrong.",
    ),
    sort(
      rand,
      "Which type of automation is it?",
      {
        Fixed: [
          "A line that fills a million bottles",
          "A press line for one car door",
        ],
        Programmable: ["A CNC lathe with batches of 40"],
        Flexible: ["A robot cell that mixes three products without a stop"],
      },
      "Ask how it changes to a new product: hardly at all, with a stop, or without a stop.",
    ),
    order(
      rand,
      "The levels of automation, from the bottom to the top.",
      ["Device", "Machine", "Cell", "Plant", "Enterprise"],
      "Devices form a machine, machines form a cell, cells form the plant, and the enterprise is above all.",
    ),
    choice(
      rand,
      rand.of([
        "Which part of a CNC machine works out the signals for the motors?",
        "Which part reads the program line by line?",
      ]),
      ["The control unit", "The sensor", "The drive screw", "The tool holder"],
      "The control unit is the computer of the machine. Drives and sensors are connected to it.",
    ),
    sort(
      rand,
      "What does the word in the program do?",
      {
        "Moves the tool": ["G00 X50 Z2", "G01 Z-30 F0.2"],
        "Switches something": ["M03", "M08"],
      },
      "G words describe the motion. M words switch the spindle, the coolant and so on.",
    ),
    choice(
      rand,
      "When is a CNC machine a bad choice?",
      [
        "For one simple part that a normal lathe makes in minutes",
        "For a curved shape with small tolerances",
        "For batches of different parts",
        "For parts that are ordered again each month",
      ],
      "Programming and setting take time. For one simple part this is not paid back.",
    ),
  ],
  written: [
    () => ({
      ask: "What is a CNC machine tool? Draw its configuration, and give four advantages.",
      guide: [
        [
          1,
          "A machine tool whose motions are controlled by a computer with a stored program",
        ],
        [
          2,
          "Program, control unit, drives, machine with table and spindle, sensors with feedback",
        ],
        [
          1,
          "Exact and equal parts, difficult shapes, quick change by a new program, less scrap",
        ],
      ],
      figure: { label: "The control loop of a CNC machine.", draw: loop },
    }),
    () => ({
      ask: "Define automation. Describe its types with examples, and its levels in a company with a flowchart.",
      guide: [
        [1, "A process runs by a program and control, with little human help"],
        [1, "Fixed: one product, very fast. Bottling line"],
        [1, "Programmable: batches, stop for change. CNC machine"],
        [1, "Flexible: change without a stop. Robot cell"],
        [2, "Device, machine, cell, plant, enterprise, arrows both ways"],
      ],
      figure: { label: "The five levels of automation.", draw: levels },
    }),
  ],
  past: {
    test: [],
    final: [
      "5da5c83e-56ab-4a6e-9c38-cf39df132218",
      "3b7d35c5-00a8-49df-979f-f3780f941097",
      "fcdaa030-8cc3-47c3-850f-b49fecdbc1c6",
      "27ab7f7e-d9ff-43b9-96da-64a1a041e6de",
      "210dd2c1-9032-4e39-a518-fd01b7678c74",
    ],
  },
};
export default lesson;
