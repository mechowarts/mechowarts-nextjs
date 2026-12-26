import { arrow, box, dot, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, melt, tag, type Point } from "./parts";

/** An injection machine. The screw has moved by `push`, the mould by `open`. */
function machine(push: number, open: number, full: boolean): Draw {
  const from = 96 + push;
  const flights = Array.from(
    { length: 9 },
    (_, i) => `M${from + 14 + i * 28} 238L${from + 30 + i * 28} 182`,
  ).join("");
  const right = 528 + open;
  const part: Point[] = [
    [500 + open * 0.5, 150],
    [528 + open * 0.5, 150],
    [528 + open * 0.5, 270],
    [500 + open * 0.5, 270],
  ];
  return [
    // Barrel with hopper and heaters
    path(
      "M90 170H130M180 170H415L446 200V220L415 250H90M90 180H130M180 180H410L434 204",
      {
        part: "barrel",
      },
    ),
    path("M90 240H410L434 216M130 180V120L105 60H205L180 120V180", {
      part: "barrel",
    }),
    path("M130 122L108 66H202L180 122", { part: "hopper" }),
    path(
      "M125 82h8M148 78h8M172 84h8M136 98h8M160 100h8M145 114h8M150 134h8M142 152h8M160 166h8",
      { part: "hopper", tone: "action" },
    ),
    [230, 290, 350].map((x) => [
      box(x, 150, 40, 14, [], { part: "heaters" }),
      box(x, 256, 40, 14, [], { part: "heaters" }),
    ]),
    path(
      `M20 200H${from}V188H${from + 262}L${from + 282} 210L${from + 262} 232H${from}V220H20${flights}`,
      {
        part: "screw",
      },
    ),
    full
      ? melt(
          [
            [404, 186],
            [410, 186],
            [436, 206],
            [500, 206],
            [500, 214],
            [436, 214],
            [410, 234],
            [404, 234],
          ],
          { part: "melt" },
        )
      : push
        ? []
        : melt(
            [
              [384, 186],
              [410, 186],
              [432, 206],
              [432, 214],
              [410, 234],
              [384, 234],
            ],
            { part: "melt" },
          ),
    // Mould
    cut(
      [
        [
          [450, 100],
          [500, 100],
          [500, 206],
          [450, 206],
        ],
        [
          [450, 214],
          [500, 214],
          [500, 320],
          [450, 320],
        ],
      ],
      { part: "mould" },
    ),
    cut(
      [
        [
          [500 + open, 100],
          [580 + open, 100],
          [580 + open, 320],
          [500 + open, 320],
          [500 + open, 270],
          [right, 270],
          [right, 150],
          [500 + open, 150],
        ],
      ],
      { part: "mould", back: true },
    ),
    full || open ? melt(part, { part: "melt" }) : [],
    open
      ? path(
          `M${528 + open * 0.5} 172H640M${528 + open * 0.5} 248H640M640 160V260`,
          { part: "pins", tone: "action" },
        )
      : [],
  ];
}

const whole: Draw = [
  machine(0, 0, false),
  text(155, 30, "hopper", { part: "hopper" }),
  text(310, 118, "heaters", { part: "heaters" }),
  tag(245, 320, "screw", [245, 300, 245, 222], { part: "screw" }),
  tag(110, 320, "barrel", [110, 300, 110, 250], { part: "barrel" }),
  tag(395, 360, "nozzle", [400, 342, 428, 228], { part: "nozzle" }),
  text(520, 65, "mould", { part: "mould" }),
  arrow(660, 210, 592, 210, { part: "mould", tone: "action" }),
  text(600, 355, "clamped", { part: "mould" }),
];

const chain = (y: number, x = 0) =>
  `M${20 + x} ${y}q18 -26 36 0t36 0t36 0t36 0t36 0t36 0t36 0`;
const chains: Draw = [
  path([110, 175, 240].map((y) => chain(y)).join(""), { part: "single" }),
  path([110, 175, 240].map((y) => chain(y, 360)).join(""), { part: "linked" }),
  path(
    "M416 110V175M488 110V175M560 110V175M452 175V240M524 175V240M596 175V240",
    { part: "linked", tone: "action" },
  ),
  [
    [416, 110],
    [416, 175],
    [488, 110],
    [488, 175],
    [560, 110],
    [560, 175],
    [452, 175],
    [452, 240],
    [524, 175],
    [524, 240],
    [596, 175],
    [596, 240],
  ].map(([x, y]) => dot(x, y, { part: "linked", tone: "action" })),
  text(150, 40, "thermoplastic", { part: "single" }),
  text(505, 40, "thermoset", { part: "linked" }),
  text(150, 310, "chains can slide", { part: "single" }),
  text(505, 310, "chains are tied", { part: "linked" }),
];

const lesson: Lesson = {
  id: "plastics",
  course: "ME 2255",
  title: "Plastics and injection moulding",
  topics: ["Injection molding", "Extrusion"],
  asked:
    "Injection moulding came in two finals for 6 and 8 marks. What plastics are, and their two families, came in three.",
  recap: "write",
  stages: {
    chains: {
      label:
        "Left, a thermoplastic: long chains that lie next to each other. Right, a thermoset: the chains are tied together by cross links.",
      draw: chains,
    },
    families: {
      head: ["", "Thermoplastic", "Thermoset"],
      rows: [
        ["Chains", "loose", "cross linked"],
        ["Heated", "gets soft", "stays, burns"],
        ["Scrap", "used again", "waste"],
        ["Such as", "PVC, nylon", "Bakelite"],
      ],
    },
    properties: {
      points: [
        "Light, about 0.9 to 2 g/cm³",
        "Does not rust, resists many chemicals",
        "Insulates heat and electricity",
        "Easy to shape and to colour",
        "Weaker than metal, can't bear much heat",
      ],
    },
    machine: {
      label:
        "An injection machine. Grains fall from the hopper into the heated barrel. A screw melts them and pushes the melt through a nozzle into a closed, cool mould.",
      draw: whole,
    },
    inject: {
      label:
        "The screw has moved forward like a plunger, and the melt fills the mould.",
      draw: [
        machine(24, 0, true),
        arrow(20, 280, 90, 280, { part: "screw", tone: "action" }),
        text(260, 320, "35 to 140 MPa", { part: "melt", tone: "action" }),
        text(520, 65, "cold mould", { part: "mould" }),
      ],
    },
    eject: {
      label:
        "The mould is open. Pins push the finished part out, and the screw has gone back.",
      draw: [
        machine(0, 56, false),
        text(520, 65, "part", { part: "melt", tone: "action" }),
        text(600, 355, "pins", { part: "pins", tone: "action" }),
        arrow(90, 280, 20, 280, { part: "screw" }),
      ],
    },
    steps: {
      steps: [
        "Close and clamp the mould",
        "Push the melt in with the screw",
        "Hold the pressure: more melt follows",
        "Cool, and melt the next shot",
        "Open, push the part out with pins",
      ],
    },
    judge: {
      head: ["Good", "Bad"],
      rows: [
        ["very fast, seconds", "costly mould"],
        ["difficult shapes", "large machine"],
        ["exact, smooth", "not for few parts"],
        ["scrap melts again", "shrinks, warps"],
      ],
    },
    extrude: {
      label:
        "An extruder. The same screw pushes the melt without a stop through an open die, and an endless pipe comes out.",
      draw: [
        path("M60 160H380L420 185V240L380 265H60", { part: "barrel" }),
        path(
          `M20 203H70V178H352L372 212L352 246H70V221H20${Array.from({ length: 9 }, (_, i) => `M${84 + i * 30} 246L${100 + i * 30} 178`).join("")}`,
          { part: "barrel" },
        ),
        cut(
          [
            [
              [420, 150],
              [480, 150],
              [480, 192],
              [420, 192],
            ],
            [
              [420, 232],
              [480, 232],
              [480, 275],
              [420, 275],
            ],
          ],
          { part: "die" },
        ),
        path("M425 204H650V194H480M425 220H650V230H480", {
          part: "pipe",
          tone: "action",
        }),
        arrow(530, 275, 640, 275, { part: "pipe", tone: "action" }),
        text(220, 110, "same screw", { part: "barrel" }),
        text(450, 110, "die", { part: "die" }),
        text(585, 320, "endless pipe", { part: "pipe", tone: "action" }),
      ],
    },
    write: {
      points: [
        "Thermoplastic: soft again and again",
        "Thermoset: cures once, never melts",
        "Hopper, barrel, heaters, screw, nozzle",
        "Clamp, inject, hold, cool, eject",
        "Fast and exact, but a costly mould",
      ],
    },
  },
  scenes: [
    {
      id: "families",
      title: "Two families",
      lines: [
        {
          say: "Plastic is made of very long molecules, like spaghetti. All its behaviour comes from how these chains are held.",
          cue: "chains:single",
        },
        {
          say: "In a thermoplastic the chains lie loose. Heat lets them slide, so it gets soft, and cold makes it hard, again and again.",
          cue: "chains:single",
        },
        {
          say: "In a thermoset, heat ties the chains together once. We call this curing. After that it can't melt any more, it only burns.",
          cue: "chains:linked",
        },
        {
          say: "So a cola bottle can be melted and used again, but the handle of a pan can't.",
          cue: "families",
        },
        {
          say: "Both are light, do not rust, and insulate. But they are weaker than metal, and most can't bear much heat.",
          cue: "properties",
        },
      ],
      stop: {
        question:
          "A plastic part is heated a second time and stays hard. What is it?",
        choices: [
          "A thermoplastic, because it was cold",
          "A thermoset, its chains are linked",
          "A thermoplastic, its chains are linked",
          "A thermoset, its chains are loose",
        ],
        answer: 1,
        because:
          "Cross links hold the chains also when it is hot. Only loose chains can slide.",
      },
    },
    {
      id: "machine",
      title: "The injection machine",
      lines: [
        {
          say: "Now make a bucket in seconds. Plastic grains fall from the hopper into the barrel.",
          cue: "machine:hopper,barrel",
        },
        {
          say: "A screw turns and moves them forward. Friction and the heaters around the barrel melt them on the way.",
          cue: "machine:screw,heaters",
        },
        {
          say: "The melt collects in front of the screw. Then the screw stops turning, and is pushed forward like a plunger.",
          cue: "inject:screw,melt",
        },
        {
          say: "Through the nozzle, the melt shoots into the closed mould, with a very high pressure.",
          cue: "inject:melt,mould",
        },
        {
          say: "The mould is cold, so the plastic gets hard. Then the mould opens, and pins push the part out.",
          cue: "eject:mould,pins,melt",
        },
        {
          say: "While the part cools, the screw turns again. It goes back, and melts the plastic for the next one.",
          cue: "eject:screw,barrel",
        },
      ],
      stop: {
        question:
          "Why is the pressure held for a while after the mould is full?",
        choices: [
          "To keep the melt hot",
          "To open the mould later",
          "To turn the screw faster",
          "To add melt while the part shrinks",
        ],
        answer: 3,
        because:
          "Plastic gets smaller when it cools. Without more melt the part gets sink marks and holes.",
      },
    },
    {
      id: "judge",
      title: "When is it worth it?",
      lines: [
        {
          say: "One cycle takes some seconds, and the slowest step is cooling. So walls are kept thin.",
          cue: "steps",
        },
        {
          say: "The mould costs a lot. It pays off for many thousand parts: buckets, chairs, toys, housings.",
          cue: "judge",
        },
        {
          say: "Without a mould, the same screw can push the melt through an open die. That is extrusion. It makes pipes and films without end.",
          cue: "extrude",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Define both families by what heat does to them, and give two examples each.",
          cue: "write:2",
        },
        {
          say: "Draw the machine in two groups. One melts and injects, the other holds and opens the mould.",
          cue: "write:3",
        },
        {
          say: "Then the cycle: clamp, inject, hold, cool, eject.",
          cue: "write:4",
        },
        {
          say: "End with good and bad sides, and with the uses.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    order(
      rand,
      "One cycle of injection moulding. Put it in order.",
      [
        "The mould closes and is clamped",
        "The screw moves forward and injects",
        "Pressure is held while the part shrinks",
        "The part cools until it is hard",
        "The mould opens and pins push the part out",
      ],
      "The mould must be closed before the melt comes, and stay closed until the part is hard.",
    ),
    sort(
      rand,
      "Thermoplastic or thermoset?",
      {
        Thermoplastic: ["Nylon", "PVC", "Polyethylene bags"],
        Thermoset: ["Bakelite", "Epoxy glue"],
      },
      "Bakelite and epoxy cure and can't be melted again. The others get soft each time.",
    ),
    sort(
      rand,
      "Which part of the machine has this job?",
      {
        Screw: ["Melts, mixes and injects"],
        Nozzle: ["Leads the melt into the mould"],
        "Ejector pins": ["Push the part out"],
        "Clamping unit": ["Holds the mould closed against the pressure"],
      },
      "The injection unit has hopper, barrel, screw and nozzle. The clamping unit moves and holds the mould.",
    ),
    choice(
      rand,
      rand.of([
        "Who wants injection moulding most?",
        "For which order is injection moulding the best choice?",
      ]),
      [
        "100 000 equal bottle caps",
        "Five prototypes of a housing",
        "One large water tank",
        "A pipe of 200 m",
      ],
      "The mould is very costly. Only many parts pay for it.",
    ),
    choice(
      rand,
      "The parts show hollow spots on the surface. What do you try?",
      [
        "Hold the pressure longer",
        "Open the mould earlier",
        "Take less plastic for each shot",
        "Make the walls thicker",
      ],
      "While the plastic cools it shrinks. Pressure pushes in more melt and fills the hollow.",
    ),
    choice(
      rand,
      "What does extrusion make?",
      [
        "A long piece with the same section everywhere",
        "A closed hollow bottle",
        "A bucket with a handle",
        "A plate with a relief",
      ],
      "The die gives only the section. Pipes, rods, films and window frames are made like this.",
    ),
  ],
  written: [
    () => ({
      ask: "List the parts of an injection moulding machine, and explain the steps of the process with a figure.",
      guide: [
        [2, "Injection unit: hopper, barrel, heaters, screw, nozzle"],
        [1, "Mould and clamping unit: two halves, clamp, ejector pins"],
        [2, "Figure with names"],
        [
          3,
          "Clamp, melt, inject with the screw as plunger, hold the pressure, cool, open, eject",
        ],
      ],
      figure: { label: "An injection moulding machine.", draw: whole },
    }),
    () => ({
      ask: "What are thermoplastics and thermosetting plastics? Compare them in three points, and name four properties of plastics.",
      guide: [
        [1, "Thermoplastic: loose chains, softens each time it is heated"],
        [1, "Thermoset: cross links form once, can't be melted again"],
        [1, "Scrap: used again or waste. Examples of both"],
        [1, "Light, no rust, insulating, easy to shape"],
      ],
      figure: { label: "The chains of both families.", draw: chains },
    }),
  ],
  past: {
    test: [],
    final: [
      "0039296e-d353-4288-a7e2-d1b7c6768fba",
      "e5678636-22b3-4564-b1eb-47ae34e3b7ef",
      "ab47ff63-481a-48e1-ad99-e737140d8f7b",
      "431f36da-b86c-49a7-869f-b6b19f35ef12",
      "b935b94b-a16f-44bc-a0b9-f73888d5fb58",
    ],
  },
};
export default lesson;
