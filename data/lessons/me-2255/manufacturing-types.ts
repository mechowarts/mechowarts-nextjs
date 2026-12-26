import { arrow, box, circle, path, text } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, melt } from "./parts";

const lesson: Lesson = {
  id: "manufacturing-types",
  course: "ME 2255",
  title: "Manufacturing processes: meaning, families and stages",
  topics: ["Definition", "Classification of manufacturing processes"],
  asked:
    "In almost every final for 2 to 5 marks, and in two class tests for 5 and 7: define it, then classify the processes.",
  recap: "write",
  stages: {
    make: {
      label:
        "A rough block goes into a process and comes out as a finished part with a hole. Power, tools and people go in as well, and scrap comes out.",
      draw: [
        path("M50 175L85 150L130 158L150 190L140 240L95 252L55 235z", {
          part: "raw",
        }),
        text(100, 290, "raw", { part: "raw" }),
        arrow(165, 200, 232, 200, { part: "raw" }),
        box(240, 145, 200, 110, "process", { part: "process" }),
        arrow(448, 200, 515, 200, { part: "part" }),
        circle(585, 200, 52, [], { part: "part", tone: "action" }),
        circle(585, 200, 18, [], { part: "part", tone: "action" }),
        text(585, 290, "product", { part: "part", tone: "action" }),
        text(190, 40, "power", { part: "needs" }),
        text(340, 40, "tools", { part: "needs" }),
        text(490, 40, "people", { part: "needs" }),
        arrow(210, 62, 275, 138, { part: "needs" }),
        arrow(340, 62, 340, 138, { part: "needs" }),
        arrow(470, 62, 405, 138, { part: "needs" }),
        arrow(340, 262, 340, 330, { part: "scrap" }),
        text(340, 362, "scrap", { part: "scrap" }),
      ],
    },
    worth: {
      label:
        "A staircase. The value of the material goes up with each process, from ore to bar to gear.",
      draw: [
        path("M60 370V300H220V205H400V95H590", { part: "steps" }),
        text(140, 268, "ore", { part: "steps" }),
        text(310, 173, "bar", { part: "steps" }),
        text(495, 63, "gear", { part: "steps" }),
        text(290, 262, "rolling", { part: "work", tone: "action" }),
        text(480, 155, "cutting", { part: "work", tone: "action" }),
        arrow(640, 370, 640, 110, { part: "steps" }),
        text(622, 390, "value", { part: "steps" }),
      ],
    },
    tree: {
      label:
        "A tree. Manufacturing splits into processing and assembly. Processing gives shape, property or surface. Assembly is permanent or can be opened again.",
      draw: [
        box(200, 5, 280, 62, "Manufacturing"),
        path("M340 67V98M175 130V98H545V130"),
        box(65, 130, 220, 62, "Processing", { part: "processing" }),
        box(435, 130, 220, 62, "Assembly", { part: "assembly" }),
        path("M175 192V225M62 260V225H288V260M175 225V260", {
          part: "processing",
        }),
        path("M545 192V225M480 260V225H610V260", { part: "assembly" }),
        box(5, 260, 114, 62, [], { part: "processing shape", tone: "action" }),
        text(62, 291, "shape", {
          part: "processing shape",
          tone: "action",
          small: true,
        }),
        box(125, 260, 114, 62, [], { part: "processing property" }),
        text(182, 291, "property", {
          part: "processing property",
          small: true,
        }),
        box(245, 260, 114, 62, [], { part: "processing surface" }),
        text(302, 291, "surface", { part: "processing surface", small: true }),
        box(425, 260, 110, 62, [], { part: "assembly" }),
        text(480, 291, "fixed", { part: "assembly", small: true }),
        box(555, 260, 110, 62, [], { part: "assembly" }),
        text(610, 291, "opens", { part: "assembly", small: true }),
        text(182, 355, "hardening", { part: "property", small: true }),
        text(300, 390, "painting", { part: "surface", small: true }),
        text(480, 355, "weld", { part: "assembly", small: true }),
        text(610, 355, "bolt", { part: "assembly", small: true }),
      ],
    },
    ways: {
      label:
        "Four ways to give a shape. Metal is poured into a mould. A slab is squeezed between two rolls. A tool peels a chip off a block. Two plates are joined by a weld.",
      draw: [
        // Cast
        cut(
          [
            [
              [60, 70],
              [105, 70],
              [105, 130],
              [225, 130],
              [225, 70],
              [270, 70],
              [270, 160],
              [60, 160],
            ],
          ],
          { part: "cast" },
        ),
        melt(
          [
            [106, 88],
            [224, 88],
            [224, 129],
            [106, 129],
          ],
          { part: "cast" },
        ),
        path("M165 5V84", { part: "cast", moves: true }),
        text(165, 188, "cast", { part: "cast" }),
        // Form
        circle(520, 38, 34, [], { part: "form" }),
        circle(520, 142, 34, [], { part: "form" }),
        path("M390 58H492L520 74H640V106H520L492 122H390z", {
          part: "form",
          tone: "action",
        }),
        arrow(560, 90, 625, 90, { part: "form" }),
        text(430, 188, "form", { part: "form" }),
        // Cut
        path("M60 380V270H172M180 300H275V380H60", { part: "cut" }),
        path("M180 300L196 232H268V280z", { part: "cut" }),
        path("M172 270C180 245 170 228 148 226C130 226 128 244 140 248", {
          part: "cut",
          tone: "action",
        }),
        path("M180 300C194 262 190 212 150 208C112 208 108 254 138 266", {
          part: "cut",
          tone: "action",
        }),
        text(165, 402, "cut", { part: "cut" }),
        // Join
        path("M390 290H492L510 340H390zM630 290H538L520 340H630z", {
          part: "join",
        }),
        path("M488 290C500 274 530 274 542 290L522 342H508z", {
          part: "join",
          tone: "action",
          fill: true,
        }),
        text(510, 402, "join", { part: "join" }),
      ],
    },
    words: {
      head: ["Word", "What it means"],
      rows: [
        [
          "Production",
          "all work that gives an output, also planning and moving",
        ],
        ["Manufacturing", "material is changed"],
        ["Fabrication", "parts are joined"],
      ],
    },
    stages: {
      steps: [
        "Design the part",
        "Choose material and processes",
        "Rough shape: cast, forge or roll",
        "Exact size: machining",
        "Heat treatment, then surface",
        "Inspect",
        "Assemble, test, pack",
      ],
    },
    write: {
      points: [
        "Raw material + processes = product of greater value",
        "Shape: cast, form, press powder, machine",
        "Property: harden, anneal",
        "Surface: plate, paint",
        "Assembly: weld, braze, bolt",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "From raw to useful",
      lines: [
        {
          say: "Think of a rough lump of steel, and then of a gear. Manufacturing is all the work that turns the first into the second.",
          cue: "make:raw,part",
        },
        {
          say: "It needs power, tools and people. It changes the shape, the properties or the surface, and some scrap is left.",
          cue: "make:needs,process,scrap",
        },
        {
          say: "That is the technical view. The economic view looks at money: every process makes the material worth more.",
          cue: "worth:work,steps",
        },
        {
          say: "A full definition says both. Raw material is changed by processes into a product, and its value grows.",
          cue: "worth",
        },
      ],
      stop: {
        question:
          "A shop buys bolts for 5 taka each and sells them for 8 taka. Is that manufacturing?",
        choices: [
          "Yes, because the value grew",
          "Yes, because it earns money",
          "No, because nothing was changed by a process",
          "No, because bolts are too small",
        ],
        answer: 2,
        because:
          "The value has to grow because the material was changed. Here only the price is different.",
      },
    },
    {
      id: "families",
      title: "Two big families",
      lines: [
        {
          say: "Now sort the processes. A processing operation works on one part. An assembly operation puts parts together.",
          cue: "tree:processing,assembly",
        },
        {
          say: "Assembly can be fixed for good, like a weld, or it can be opened again, like a bolt.",
          cue: "tree:assembly",
        },
        {
          say: "Processing can change the property, as when steel is hardened. It can treat the surface, as when it is painted.",
          cue: "tree:property,surface",
        },
        {
          say: "But mostly it gives a shape. That is the biggest branch, so let's look at the ways to do it.",
          cue: "tree:shape",
        },
      ],
    },
    {
      id: "ways",
      title: "Ways to give a shape",
      lines: [
        {
          say: "You can pour it. Melt the metal, pour it into a mould and let it freeze. That is casting.",
          cue: "ways:cast",
        },
        {
          say: "You can squeeze it. Solid metal is pressed or rolled until it has the shape. That is forming.",
          cue: "ways:form",
        },
        {
          say: "You can cut it. A sharp tool takes off what you don't need, as chips. That is machining.",
          cue: "ways:cut",
        },
        {
          say: "And you can build a big thing by joining small parts, for example with a weld. That is fabrication.",
          cue: "ways:join",
        },
      ],
      stop: {
        question:
          "The door of a car is pressed from a flat sheet of steel. Which family is that?",
        choices: ["Casting", "Machining", "Fabrication", "Forming"],
        answer: 3,
        because:
          "The sheet stays solid, and nothing is cut away or joined. Pressure alone gives the shape.",
      },
    },
    {
      id: "words",
      title: "Three words to keep apart",
      lines: [
        {
          say: "Exams also ask how production differs. Production is the wider word. It holds planning, buying and moving as well.",
          cue: "words:1",
        },
        {
          say: "Manufacturing is the part of production in which the material is really changed.",
          cue: "words:2",
        },
        {
          say: "Fabrication is one piece of manufacturing: building something by joining parts.",
          cue: "words:3",
        },
        {
          say: "Most products pass the same stages. First come the design, the material and the plan.",
          cue: "stages:2",
        },
        {
          say: "Then a rough shape, and after that machining to the exact size.",
          cue: "stages:4",
        },
        {
          say: "Then heat treatment and surface, inspection, and assembly.",
          cue: "stages:7",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Start with the definition: processes change raw material into a product of greater value.",
          cue: "write:1",
        },
        {
          say: "Then the ways to give a shape: casting, forming, pressing powder, and machining.",
          cue: "write:2",
        },
        {
          say: "Then what changes the property or the surface.",
          cue: "write:4",
        },
        {
          say: "Last comes assembly. Give two examples for each family, and a small sketch if you have to describe one.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    sort(
      rand,
      "Which family does each one belong to?",
      {
        Casting: [
          "Aluminium is poured into a steel die",
          "An engine block is made in a sand mould",
        ],
        Forming: [
          "A hot bar is hammered in a forge",
          "A slab is made thinner between two rolls",
        ],
        Machining: ["A shaft is turned on a lathe", "A hole is drilled"],
      },
      "Ask what happens to the metal: does it freeze, is it squeezed, or does it leave as chips?",
    ),
    choice(
      rand,
      "What is the difference between production and manufacturing?",
      [
        "Manufacturing changes material, and production also holds planning, buying and services",
        "Production changes material, and manufacturing also holds planning and buying",
        "Production is done by hand, and manufacturing is done by machines",
        "Production makes one part, and manufacturing makes many of them",
      ],
      "Production is the wider word. All manufacturing is production, but a bus service is production without manufacturing.",
    ),
    order(
      rand,
      "A gear is made. Put the stages in order.",
      [
        "Draw it and choose the steel",
        "Forge a round blank",
        "Turn the blank and cut the teeth",
        "Harden the teeth",
        "Inspect, and fit it in the gearbox",
      ],
      "The teeth are cut before hardening, because hard steel is very difficult to cut.",
    ),
    sort(
      rand,
      "Processing or assembly?",
      {
        Processing: ["Hardening a chisel", "Chrome plating a tap"],
        Assembly: ["Soldering a wire to a board", "Riveting two sheets"],
      },
      "Processing works on one part. Assembly brings two or more parts together.",
    ),
    choice(
      rand,
      "Which process gives no new shape?",
      [
        "Annealing a drawn wire",
        "Extruding a window frame",
        "Rolling a rail",
        "Pressing a powder bush",
      ],
      "Annealing is a heat treatment. It makes the wire soft again, but its size stays the same.",
    ),
  ],
  written: [
    () => ({
      ask: "Define a manufacturing process from the technical and from the economic side. Classify manufacturing processes, with examples.",
      guide: [
        [
          1,
          "Technical: physical or chemical processes change the shape, properties or surface of a material, with machines, tools, power and labour",
        ],
        [1, "Economic: each process adds value to the material"],
        [
          2,
          "Processing: shaping (casting, forming, powder, machining), property (heat treatment), surface (plating, painting)",
        ],
        [
          1,
          "Assembly: permanent joining (welding, brazing) and mechanical fastening (bolts, rivets)",
        ],
      ],
    }),
    () => ({
      ask: "Explain the stages that a typical product passes, from the idea to the customer. Use one product as your example.",
      guide: [
        [1, "Design, and choice of the material"],
        [1, "Process plan: which processes, in which order"],
        [1, "Rough shape by casting, forging, rolling or moulding"],
        [1, "Exact size by machining"],
        [1, "Heat treatment and surface finish"],
        [1, "Inspection, also between the stages"],
        [1, "Assembly, test and packing"],
      ],
    }),
  ],
  past: {
    test: [
      "c90dc9c4-a807-4b1e-ae4e-be84f49265ca",
      "7d492300-a8ee-4fd0-9b2b-71650233e050",
    ],
    final: [
      "bb1ec407-9840-4d2b-879c-6a06c9f25ca3",
      "571bbce2-f7e7-4d5c-9b44-87daa7af9d38",
      "0e8e12ff-b820-4006-a0a0-733f000c815c",
      "12d12c8f-d83c-4085-8743-af0646d56fb5",
      "339e399c-64ed-421a-9455-c25ad527e0c4",
    ],
  },
};
export default lesson;
