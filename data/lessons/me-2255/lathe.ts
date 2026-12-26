import { arrow, box, circle, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, hatch, rect, tag, turn } from "./parts";

/** The bed, the headstock and the point of the tailstock. */
const frame: Draw = [
  path("M30 300H600V330H30zM30 310H600", { part: "bed" }),
  path("M60 330L50 405H130L120 330M510 330L500 405H580L570 330", {
    part: "bed",
  }),
  path("M40 300V140H170V300", { part: "head" }),
  path("M170 172H206V258H170M206 188h12v16h-12M206 226h12v16h-12", {
    part: "chuck",
  }),
  path("M446 215L466 204H512V226H466zM512 190H590V290L600 300H505L512 290z", {
    part: "tail",
  }),
];

const front: Draw = [
  frame,
  path("M218 197H446V233H218z", { part: "work" }),
  turn(330, 215, 32, 235, 125, { part: "turning", tone: "action" }),
  path("M368 233L362 250H374z", {
    part: "carriage",
    fill: true,
    tone: "action",
  }),
  path(
    "M352 250H386V268H352zM335 268H400V284H335zM300 284H430V300M300 284V370H420V300",
    {
      part: "carriage",
      tone: "action",
    },
  ),
  path("M130 350H300M420 350H500", { part: "screw" }),
  path(
    `M134 343${Array.from({ length: 13 }, () => "l6 14l6 -14").join("")}M424 343${Array.from({ length: 6 }, () => "l6 14l6 -14").join("")}`,
    { part: "screw" },
  ),
  arrow(322, 266, 242, 266, { part: "carriage", tone: "action" }),
  text(105, 110, "headstock", { part: "head" }),
  tag(230, 130, "chuck", [222, 148, 190, 180], { part: "chuck" }),
  text(330, 160, "work", { part: "work" }),
  text(550, 160, "tailstock", { part: "tail" }),
  text(640, 316, "bed", { part: "bed" }),
  text(360, 395, "carriage", { part: "carriage", tone: "action" }),
  text(215, 385, "lead screw", { part: "screw" }),
];

const carriage: Draw = [
  circle(150, 120, 62, [], { part: "work" }),
  turn(150, 120, 36, 210, 330, { part: "work" }),
  path("M212 120L232 112H330M212 120L230 128H330", {
    part: "post",
    tone: "action",
  }),
  box(330, 80, 60, 74, [], { part: "post", tone: "action" }),
  path("M296 154H424V182H296zM316 182H404V196H316z", { part: "compound" }),
  path("M240 196H480V226H240z", { part: "cross" }),
  path("M160 226H540V262H468L456 250L444 262H256L244 250L232 262H160z", {
    part: "saddle",
  }),
  path("M500 262V390H560V262", { part: "apron" }),
  path("M560 330H578M578 300V365H590V300z", { part: "apron" }),
  hatch([rect(210, 292, 280, 74)], { part: "ways" }),
  path("M210 370V280H232L244 268L256 280H444L456 268L468 280H490V370", {
    part: "ways",
  }),
  text(150, 30, "work", { part: "work" }),
  text(280, 82, "tool", { part: "post", tone: "action" }),
  tag(440, 100, "tool post", [434, 102, 380, 110], {
    part: "post",
    at: "start",
  }),
  tag(470, 160, "compound rest", [464, 164, 414, 168], {
    part: "compound",
    at: "start",
  }),
  tag(520, 200, "cross slide", [514, 204, 470, 210], {
    part: "cross",
    at: "start",
  }),
  tag(88, 244, "saddle", [136, 244, 172, 244], { part: "saddle" }),
  text(630, 280, "apron", { part: "apron" }),
  text(140, 330, "bed", { part: "ways" }),
  arrow(370, 211, 310, 211, { part: "cross", tone: "action" }),
  arrow(350, 211, 410, 211, { part: "cross", tone: "action" }),
];

/** A bar in a chuck. The work is what a tool of each operation leaves. */
const chuck = (x: number, y: number, part: string) =>
  path(`M${x} ${y - 52}H${x + 24}V${y + 52}H${x}z`, { part });

const turning = (x: number, y: number): Draw => [
  chuck(x, y, "turning"),
  path(
    `M${x + 24} ${y - 38}H${x + 90}V${y - 24}H${x + 190}V${y + 24}H${x + 90}V${y + 38}H${x + 24}`,
    { part: "turning" },
  ),
  path(`M${x + 90} ${y + 26}L${x + 86} ${y + 72}H${x + 110}z`, {
    part: "turning",
    tone: "action",
    fill: true,
  }),
  arrow(x + 185, y + 58, x + 125, y + 58, { part: "turning", tone: "action" }),
  text(x + 110, y - 68, "turning", { part: "turning" }),
];
const facing = (x: number, y: number): Draw => [
  chuck(x, y, "facing"),
  path(`M${x + 24} ${y - 38}H${x + 160}V${y + 38}H${x + 24}`, {
    part: "facing",
  }),
  path(`M${x + 161} ${y + 12}L${x + 176} ${y + 52}H${x + 200}V${y + 34}z`, {
    part: "facing",
    tone: "action",
    fill: true,
  }),
  arrow(x + 215, y + 40, x + 215, y - 30, { part: "facing", tone: "action" }),
  text(x + 110, y - 68, "facing", { part: "facing" }),
];
const counterboring = (x: number, y: number): Draw => [
  chuck(x, y, "counterboring"),
  cut(
    [
      [
        [x + 24, y - 42],
        [x + 160, y - 42],
        [x + 160, y - 26],
        [x + 105, y - 26],
        [x + 105, y - 12],
        [x + 24, y - 12],
      ],
      [
        [x + 24, y + 12],
        [x + 105, y + 12],
        [x + 105, y + 26],
        [x + 160, y + 26],
        [x + 160, y + 42],
        [x + 24, y + 42],
      ],
    ],
    { part: "counterboring", gap: 14 },
  ),
  path(`M${x + 108} ${y + 24}V${y + 2}H${x + 215}V${y + 12}H${x + 120}z`, {
    part: "counterboring",
    tone: "action",
    fill: true,
  }),
  arrow(x + 225, y - 18, x + 172, y - 18, {
    part: "counterboring",
    tone: "action",
  }),
  text(x + 120, y - 68, "counterboring", { part: "counterboring" }),
];
const knurling = (x: number, y: number): Draw => [
  chuck(x, y, "knurling"),
  path(`M${x + 24} ${y - 32}H${x + 180}V${y + 32}H${x + 24}`, {
    part: "knurling",
  }),
  hatch([rect(x + 70, y - 32, 80, 64)], {
    part: "knurling",
    gap: 16,
    tone: "action",
  }),
  hatch([rect(x + 70, y - 32, 80, 64)], {
    part: "knurling",
    gap: 16,
    back: true,
    tone: "action",
  }),
  circle(x + 110, y + 49, 16, [], { part: "knurling" }),
  arrow(x + 160, y + 78, x + 160, y + 40, { part: "knurling", tone: "action" }),
  text(x + 110, y - 58, "knurling", { part: "knurling" }),
];
const chamfering = (x: number, y: number): Draw => [
  chuck(x, y, "chamfering"),
  path(
    `M${x + 24} ${y - 38}H${x + 138}L${x + 160} ${y - 16}V${y + 16}L${x + 138} ${y + 38}H${x + 24}M${x + 138} ${y - 38}V${y + 38}`,
    { part: "chamfering" },
  ),
  path(
    `M${x + 140} ${y + 40}L${x + 162} ${y + 18}L${x + 190} ${y + 46}L${x + 168} ${y + 68}z`,
    { part: "chamfering", tone: "action", fill: true },
  ),
  text(x + 120, y - 68, "chamfering", { part: "chamfering" }),
];
const drilling = (x: number, y: number): Draw => [
  chuck(x, y, "drilling"),
  cut(
    [
      [
        [x + 24, y - 38],
        [x + 160, y - 38],
        [x + 160, y - 13],
        [x + 92, y - 13],
        [x + 82, y],
        [x + 92, y + 13],
        [x + 160, y + 13],
        [x + 160, y + 38],
        [x + 24, y + 38],
      ],
    ],
    { part: "drilling", gap: 14 },
  ),
  path(`M${x + 85} ${y}L${x + 94} ${y - 10}H${x + 215}V${y + 10}H${x + 94}z`, {
    part: "drilling",
    tone: "action",
    fill: true,
  }),
  arrow(x + 225, y + 34, x + 172, y + 34, { part: "drilling", tone: "action" }),
  text(x + 110, y - 68, "drilling", { part: "drilling" }),
];
const parting = (x: number, y: number): Draw => [
  chuck(x, y, "parting"),
  path(
    `M${x + 24} ${y - 38}H${x + 104}V${y - 12}H${x + 116}V${y - 38}H${x + 180}V${y + 38}H${x + 116}V${y + 12}H${x + 104}V${y + 38}H${x + 24}`,
    { part: "parting" },
  ),
  path(`M${x + 105} ${y + 14}H${x + 115}V${y + 72}H${x + 105}z`, {
    part: "parting",
    tone: "action",
    fill: true,
  }),
  arrow(x + 145, y + 78, x + 145, y + 46, { part: "parting", tone: "action" }),
  text(x + 110, y - 68, "parting", { part: "parting" }),
];
const threading = (x: number, y: number): Draw => [
  chuck(x, y, "threading"),
  path(`M${x + 24} ${y - 38}H${x + 80}V${y + 38}H${x + 24}`, {
    part: "threading",
  }),
  path(
    `M${x + 80} ${y - 26}${Array.from({ length: 6 }, () => "l9 10l9 -10").join("")}V${y + 26}${Array.from({ length: 6 }, () => "l-9 -10l-9 10").join("")}`,
    { part: "threading" },
  ),
  path(`M${x + 125} ${y + 20}L${x + 114} ${y + 66}H${x + 136}z`, {
    part: "threading",
    tone: "action",
    fill: true,
  }),
  arrow(x + 200, y + 58, x + 150, y + 58, {
    part: "threading",
    tone: "action",
  }),
  text(x + 110, y - 68, "threading", { part: "threading" }),
];

const lesson: Lesson = {
  id: "lathe",
  course: "ME 2255",
  title: "The lathe: parts, size and jobs",
  topics: ["Types", "Main parts"],
  asked:
    "The lathe came in three finals for 2 or 3 marks each time, and in class tests from 2019 to 2023 for up to 6 marks.",
  recap: "write",
  stages: {
    front: {
      label:
        "A lathe from the front. On the left the headstock with the chuck, on the right the tailstock. The work turns between them. The carriage moves along the bed, and the lead screw runs below it.",
      draw: front,
    },
    carriage: {
      label:
        "The carriage seen from the end of the lathe. On the bed lies the saddle, then the cross slide, the compound rest, and the tool post with the tool. The apron hangs in front.",
      draw: carriage,
    },
    size: {
      label:
        "Two sizes of a lathe: the distance between the centres, and the height of the centres over the bed. Twice this height is the swing.",
      draw: [
        frame,
        path("M206 190L230 215L206 240", { part: "between" }),
        path("M230 200V90M446 200V90", { part: "between", dashed: true }),
        arrow(300, 105, 234, 105, { part: "between", tone: "action" }),
        arrow(376, 105, 442, 105, { part: "between", tone: "action" }),
        text(338, 60, "between centres", { part: "between", tone: "action" }),
        path("M240 215H436", { part: "swing", dashed: true }),
        arrow(290, 250, 290, 219, { part: "swing", tone: "action" }),
        arrow(290, 262, 290, 296, { part: "swing", tone: "action" }),
        text(320, 258, "½ swing", {
          part: "swing",
          tone: "action",
          at: "start",
        }),
      ],
    },
    sizes: {
      steps: [
        "Swing over the bed",
        "Distance between the centres",
        "Bore of the spindle",
        "Number of speeds and feeds",
        "Power of the motor",
        "Floor space",
      ],
    },
    jobs: {
      label:
        "Four jobs on a lathe. Turning makes the bar thinner, facing makes its end flat, drilling makes a hole, counterboring widens the hole at its mouth.",
      draw: [
        turning(20, 105),
        facing(360, 105),
        drilling(20, 310),
        counterboring(360, 310),
      ],
    },
    more: {
      label:
        "Four more jobs. Knurling presses a rough pattern, chamfering takes off the corner, parting cuts a piece off, threading cuts a screw.",
      draw: [
        knurling(20, 105),
        chamfering(360, 105),
        parting(20, 310),
        threading(360, 310),
      ],
    },
    tool: {
      points: [
        "Holds the work and the tool",
        "Moves them: speed, feed, depth",
        "Gives the power for the cut",
        "Controls size and shape",
      ],
    },
    classes: {
      head: ["By", "Kinds"],
      rows: [
        ["Motion", "round: lathe, straight: shaper"],
        ["Use", "general, or for one job"],
        ["Control", "by hand, or by a program"],
      ],
    },
    write: {
      points: [
        "Holds, moves, powers, controls",
        "Bed, headstock, tailstock, carriage",
        "Saddle, cross slide, rest, tool post, apron",
        "Size: swing, distance of centres",
        "Jobs with one small sketch each",
      ],
    },
  },
  scenes: [
    {
      id: "front",
      title: "The work turns, the tool moves",
      lines: [
        {
          say: "On a lathe the work turns, and a tool moves along it. So all round things come from here: shafts, bolts, rings.",
          cue: "front:work,turning,carriage",
        },
        {
          say: "The bed carries everything. Its guideways are hard rails, exactly parallel to the axis, so the tool runs straight.",
          cue: "front:bed",
        },
        {
          say: "The headstock holds the gears and the spindle. The chuck on it grips the work and turns it.",
          cue: "front:head,chuck",
        },
        {
          say: "The tailstock supports a long bar at its other end. It can also hold a drill.",
          cue: "front:tail,work",
        },
        {
          say: "The lead screw turns with the spindle and pulls the carriage by a fixed step for each turn. This is how threads are cut.",
          cue: "front:screw,carriage",
        },
      ],
    },
    {
      id: "carriage",
      title: "The carriage",
      lines: [
        {
          say: "Now look along the bed. The carriage holds the tool and leads it. The saddle slides on the guideways, along the work.",
          cue: "carriage:saddle,ways",
        },
        {
          say: "The cross slide moves across. It sets the depth of cut.",
          cue: "carriage:cross",
        },
        {
          say: "The compound rest can be turned to an angle, for short tapers. On it sits the tool post, which clamps the tool.",
          cue: "carriage:compound,post",
        },
        {
          say: "The apron hangs in front. In it are the gears and levers for the feed by hand or by power.",
          cue: "carriage:apron",
        },
      ],
      stop: {
        question:
          "You want to turn a bar 1 mm thinner. Which part do you move to set this?",
        choices: [
          "The tailstock",
          "The saddle",
          "The cross slide",
          "The lead screw",
        ],
        answer: 2,
        because:
          "The cross slide moves the tool towards the axis. The saddle then carries it along the bar.",
      },
    },
    {
      id: "size",
      title: "How big is a lathe?",
      lines: [
        {
          say: "A buyer asks two things first. How long can the work be? That is the distance between the centres.",
          cue: "size:between",
        },
        {
          say: "How thick can it be? The swing is the largest diameter that turns over the bed, so twice the height of the centres.",
          cue: "size:swing",
        },
        {
          say: "Then come the bore of the spindle, the speeds and feeds, the power of the motor, and the floor space.",
          cue: "sizes",
        },
      ],
      stop: {
        question: "The centres are 200 mm above the bed. What is the swing?",
        choices: ["100 mm", "200 mm", "300 mm", "400 mm"],
        answer: 3,
        because:
          "The height is a radius. The swing is a diameter, $2 \\times 200 = 400$ mm.",
      },
    },
    {
      id: "jobs",
      title: "What a lathe can do",
      lines: [
        {
          say: "Turning makes the bar thinner. Facing makes its end flat. For facing the tool moves across, to the centre.",
          cue: "jobs:turning,facing",
        },
        {
          say: "A drill in the tailstock makes a hole. Counterboring makes its mouth wider, with a flat step for a screw head.",
          cue: "jobs:drilling,counterboring",
        },
        {
          say: "Knurling presses a rough pattern for the hand, and takes no metal off. Chamfering removes the sharp corner.",
          cue: "more:knurling,chamfering",
        },
        {
          say: "Parting cuts the piece off. For a thread the carriage must follow the lead screw.",
          cue: "more:parting,threading",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "A machine tool is driven by power, and cuts metal to its shape. The lathe is only one of them.",
          cue: "tool",
        },
        {
          say: "Every machine tool has four jobs: it holds, it moves, it gives power, and it controls the size.",
          cue: "tool",
        },
        {
          say: "You can sort them in three ways: by the motion of the cut, by their use, and by their control.",
          cue: "classes",
        },
        {
          say: "For the parts, draw the front view, and write one short job for each part.",
          cue: "write:3",
        },
        {
          say: "For the size, start with the swing and the distance between centres.",
          cue: "write:4",
        },
        {
          say: "For the operations, draw a small sketch for each one, with the tool and an arrow.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    sort(
      rand,
      "Which part does this job?",
      {
        Headstock: ["Turns the work", "Changes the speed of the spindle"],
        Tailstock: ["Supports the free end of a bar", "Holds a drill"],
        Carriage: ["Leads the tool along the bar"],
      },
      "The headstock drives, the tailstock supports, and the carriage carries the tool.",
    ),
    order(
      rand,
      "The parts of the carriage, from the bed up to the tool.",
      ["Saddle", "Cross slide", "Compound rest", "Tool post"],
      "The saddle runs on the bed. Each part above it adds one more motion.",
    ),
    choice(
      rand,
      "Which job takes no metal off?",
      ["Knurling", "Facing", "Parting", "Chamfering"],
      "Knurling presses hard rollers into the surface. The metal is only moved.",
    ),
    sort(
      rand,
      "How does the tool move?",
      {
        "Along the axis": ["Turning a bar", "Cutting a thread", "Drilling"],
        "Across the axis": ["Facing an end", "Parting off"],
      },
      "Along the axis makes cylinders and holes. Across the axis makes flat ends and grooves.",
    ),
    choice(
      rand,
      "What must be true for a thread?",
      [
        "The tool moves by one pitch for each turn of the work",
        "The tool moves faster at the end of the bar",
        "The tailstock turns with the work",
        "The cross slide moves with the lead screw",
      ],
      "The lead screw is driven by the spindle through gears, so both always fit together.",
    ),
    choice(
      rand,
      rand.of([
        "A ring of 380 mm does not fit on the lathe, though it is short. Which size is too small?",
        "A flat wheel hits the bed when it is put in the chuck. Which size is too small?",
      ]),
      [
        "The swing",
        "The distance between centres",
        "The bore of the spindle",
        "The length of the bed",
      ],
      "The swing is the largest diameter that can turn over the bed.",
    ),
  ],
  written: [
    () => ({
      ask: "What is the carriage of a lathe? Name its five parts, and give the job of each, with a sketch.",
      guide: [
        [1, "It holds the tool and moves it along and across the work"],
        [1, "Saddle: slides on the bed along the work"],
        [1, "Cross slide: moves across, sets the depth of cut"],
        [1, "Compound rest: swivels, for angles. Tool post: clamps the tool"],
        [1, "Apron: gears and levers for hand and power feed"],
      ],
      figure: {
        label: "The carriage seen from the end of the lathe.",
        draw: carriage,
      },
    }),
    () => ({
      ask: "How is the size of a lathe given? Give the job of the bed, the guideways and the lead screw.",
      guide: [
        [2, "Swing over the bed and distance between centres"],
        [1, "Also spindle bore, speeds, feeds, motor power, floor space"],
        [1, "Bed: strong base, takes the forces, stops vibration"],
        [1, "Guideways: lead carriage and tailstock parallel to the axis"],
        [
          1,
          "Lead screw: moves the carriage by a fixed step per turn, for threads",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "0b3d0198-2f6b-4015-8fc1-61c9d0a612b1",
      "9943c6e7-b5c9-46ae-abbd-388e803b1af1",
      "40bee97e-4cd9-41cd-b2e9-53a5b3c8d5b0",
      "d5edc8fe-60dd-4370-9aaa-842e5113787c",
    ],
    final: [
      "b82bfd49-2bfb-4f7c-928f-c8e01c9f0863",
      "99693789-0eeb-40a8-9187-07e5a1a31304",
      "e5861443-473d-4136-ad38-465aff46774b",
      "bdb39df2-bf49-486e-8a84-8264a39d15a6",
      "9747d124-8565-48ee-829f-20b2ec1ff676",
    ],
  },
};
export default lesson;
