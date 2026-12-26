import {
  arrow,
  box,
  circle,
  dot,
  graph,
  line,
  path,
  resistor,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { arc, around, tidy, wire } from "./parts";

/** The poles on both sides, with faces that follow the armature. */
const poles = (part: string): Draw => [
  path("M20 110H190A145 145 0 0 0 190 310H20z", { part }),
  path("M660 110H490A145 145 0 0 1 490 310H660z", { part }),
  text(80, 210, "N", { part }),
  text(600, 210, "S", { part }),
];

/** The conductors of an armature: out of the sheet left, into it right. */
const conductors = (part: string): Draw => [
  circle(340, 210, 120, [], { part }),
  [-50, -25, 0, 25, 50].map((turn) => [
    wire(...around(340, 210, 100, turn), false, { part }, 12),
    wire(...around(340, 210, 100, turn + 180), true, { part }, 12),
  ]),
];

const reaction: Draw = [
  poles("poles"),
  conductors("armature"),
  [-35, 0, 35].map((up) =>
    arrow(200, 210 + up, 480, 210 + up, { part: "main", only: true }),
  ),
  [-35, 0, 35].map((side) =>
    arrow(340 + side, 300, 340 + side, 120, {
      part: "arm",
      tone: "action",
      only: true,
    }),
  ),
  [0, 26, 52].map((up) =>
    path(
      `M190 ${290 - up * 0.7}C290 ${280 - up} 390 ${200 - up} 490 ${166 - up * 0.7}m-17 -2l17 2l-10 13`,
      { part: "sum", tone: "action", only: true },
    ),
  ),
  line(340, 60, 340, 360, { part: "plane", dashed: true }),
  line(280, 68, 400, 352, { part: "moved", dashed: true, tone: "action" }),
  text(340, 30, "neutral plane", { part: "plane moved" }),
];

/** One of the two parallel paths, with four conductors in series. */
const branch = (y: number, part: string): Draw => [
  path(
    `M110 210V${y}H168M212 ${y}H268M312 ${y}H368M412 ${y}H468M512 ${y}H570V210`,
    {
      part,
    },
  ),
  [190, 290, 390, 490].map((x) => circle(x, y, 22, "e", { part })),
];

const lesson: Lesson = {
  id: "dc-generator",
  course: "EEE 2287",
  title: "DC generator: the loop, its EMF and armature reaction",
  topics: ["Equivalent circuit"],
  asked:
    "Class tests ask the loop, the commutator, the EMF and armature reaction again and again, for 2 to 8 marks. Finals ask one or two of them in most years, for 2 to 5 marks.",
  recap: "write",
  stages: {
    loop: {
      label:
        "A loop between a north pole on the left and a south pole on the right. It turns against the clock. The current comes out of the sheet on the left and goes in on the right.",
      draw: [
        poles("poles"),
        [165, 210, 255].map((y) =>
          arrow(208, y, 472, y, { part: "field", tone: "soft" }),
        ),
        circle(340, 210, 105, [], { part: "loop" }),
        wire(235, 210, true, { part: "loop" }, 20),
        wire(445, 210, false, { part: "loop" }, 20),
        arc(340, 210, 165, 60, 118, {
          part: "turn",
          tone: "action",
          tip: true,
        }),
        arrow(445, 186, 445, 118, { part: "loop turn", tone: "action" }),
        arrow(235, 234, 235, 302, { part: "loop turn", tone: "action" }),
      ],
    },
    wave: {
      label:
        "The EMF in the loop is a sine. Behind the commutator the lower halves are turned up.",
      draw: [
        graph({
          at: [70, 50, 560, 300],
          x: [0, 2],
          y: [-1.15, 1.15],
          curves: [
            { f: (x) => Math.sin(2 * Math.PI * x), part: "ac" },
            {
              f: (x) => Math.abs(Math.sin(2 * Math.PI * x)),
              part: "dc",
              tone: "action",
            },
          ],
        }),
        text(290, 380, "in the loop", { part: "ac" }),
        text(350, 20, "at the brushes", { part: "dc", tone: "action" }),
      ],
    },
    ring: {
      label:
        "A loop with its two ends on two half rings. Two brushes touch the rings, and the load sits between the brushes.",
      draw: [
        path("M306 170V40H374V170", { part: "loop" }),
        path(
          "M332 152A70 70 0 0 0 332 292V264A42 42 0 0 1 332 180zM348 152A70 70 0 0 1 348 292V264A42 42 0 0 0 348 180z",
          { part: "halves", tone: "action" },
        ),
        box(222, 202, 44, 40, [], { part: "brushes" }),
        box(414, 202, 44, 40, [], { part: "brushes" }),
        path("M222 222H140V370H240M440 370H540V222H458", { part: "load" }),
        resistor(240, 370, 200, "load", { part: "load" }),
        text(180, 190, "+", { part: "brushes" }),
        text(500, 190, "−", { part: "brushes" }),
        text(560, 120, "half rings", { part: "halves", tone: "action" }),
        line(470, 130, 398, 172, { part: "halves", tone: "action" }),
      ],
    },
    machine: {
      label:
        "A cut through a DC machine. Outside the yoke, then two poles with field coils, the armature with its conductors, and the commutator with two brushes in the middle.",
      draw: [
        circle(220, 205, 200, [], { part: "yoke" }),
        circle(220, 205, 176, [], { part: "yoke" }),
        path("M190 31V80H160Q220 60 280 80H250V31", { part: "pole" }),
        path("M190 379V330H160Q220 350 280 330H250V379", { part: "pole" }),
        [
          [160, 38],
          [254, 38],
          [160, 340],
          [254, 340],
        ].map(([x, y]) =>
          path(`M${x} ${y}h26v32h-26zl26 32m0 -32l-26 32`, {
            part: "field",
            tone: "action",
          }),
        ),
        circle(220, 205, 118, [], { part: "armature" }),
        Array.from({ length: 12 }, (_, i) =>
          circle(...around(220, 205, 98, i * 30), 11, [], { part: "armature" }),
        ),
        circle(220, 205, 44, [], { part: "commutator" }),
        [0, 60, 120].map((turn) => {
          const [x1, y1] = around(220, 205, 44, turn);
          const [x2, y2] = around(220, 205, 44, turn + 180);
          return line(x1, y1, x2, y2, { part: "commutator" });
        }),
        box(148, 192, 26, 26, [], { part: "commutator" }),
        box(266, 192, 26, 26, [], { part: "commutator" }),
        text(480, 40, "yoke", { part: "yoke", at: "start" }),
        line(470, 42, 353, 52, { part: "yoke" }),
        text(480, 110, "field coil", {
          part: "field",
          tone: "action",
          at: "start",
        }),
        line(470, 110, 288, 56, { part: "field", tone: "action" }),
        text(480, 205, "armature", { part: "armature", at: "start" }),
        line(470, 205, 342, 205, { part: "armature" }),
        text(480, 300, "commutator", { part: "commutator", at: "start" }),
        line(470, 298, 262, 228, { part: "commutator" }),
      ],
    },
    paths: {
      label:
        "Eight conductors in two parallel paths. Four of them are in series in each path.",
      draw: [
        branch(110, "one"),
        branch(310, "two"),
        line(40, 210, 110, 210, { part: "ends" }),
        line(570, 210, 640, 210, { part: "ends" }),
        dot(110, 210, { part: "ends" }),
        dot(570, 210, { part: "ends" }),
        text(340, 50, "path one", { part: "one" }),
        text(340, 370, "path two", { part: "two" }),
        text(340, 210, "Z = 8, A = 2", { part: "ends", tone: "action" }),
      ],
    },
    reaction: {
      label:
        "The main flux runs from left to right. The flux of the armature runs up. Together they are bent, and the neutral plane turns.",
      draw: reaction,
    },
    inter: {
      label:
        "Two small interpoles stand above and below the armature, between the main poles. Conductors in the faces of the main poles are the compensating winding.",
      draw: [
        poles("poles"),
        conductors("armature"),
        path("M318 6H362V72H318zM318 414H362V348H318z", {
          part: "inter",
          tone: "action",
        }),
        text(340, 39, "N", { part: "inter", tone: "action" }),
        text(340, 381, "S", { part: "inter", tone: "action" }),
        text(380, 36, "interpole", {
          part: "inter",
          tone: "action",
          at: "start",
        }),
        [-28, 0, 28].map((turn) => [
          wire(
            ...around(340, 210, 162, turn),
            true,
            { part: "comp", tone: "action" },
            11,
          ),
          wire(
            ...around(340, 210, 162, turn + 180),
            false,
            { part: "comp", tone: "action" },
            11,
          ),
        ]),
      ],
    },
    write: {
      steps: [
        "Sketch the loop with its commutator",
        "Inside a sine, outside one direction",
        "$E = \\dfrac{\\Phi ZN}{60} \\times \\dfrac{P}{A}$",
        "Lap: $A = P$. Wave: $A = 2$",
        "1 kiloline is $10^{-5}$ Wb",
        "Reaction: sparks. Cure: interpoles",
      ],
    },
  },
  scenes: [
    {
      id: "loop",
      title: "A loop in a field",
      lines: [
        {
          say: "Turn a loop of wire between two poles. Its sides cut through the flux, so an EMF is induced in them.",
          cue: "loop:loop,turn,poles,field",
        },
        {
          say: "One side moves up while the other one moves down. So the current goes in on one side, and comes out on the other.",
          cue: "loop:loop",
          formula: "e = 2Blv",
        },
        {
          say: "After half a turn, the two sides have changed places, and the EMF turns around. So inside the machine it is always alternating.",
          cue: "wave:ac",
          formula: "e = E_m\\sin\\theta",
        },
      ],
    },
    {
      id: "ring",
      title: "The commutator",
      lines: [
        {
          say: "How does it become direct current? The ends of the loop go to two half rings, which turn with it. This is the commutator.",
          cue: "ring:loop,halves",
        },
        {
          say: "The brushes stand still. Just when the EMF turns around, the halves change brushes. So each brush keeps its sign.",
          cue: "ring:brushes,halves",
        },
        {
          say: "Outside, the current now flows one way. With many loops and many segments it becomes almost flat.",
          cue: "wave:dc",
        },
      ],
      stop: {
        question:
          "You take the commutator away, and put two whole rings in its place. What does the load get?",
        choices: [
          "Alternating current",
          "Smooth direct current",
          "No current at all",
          "Direct current, half as big",
        ],
        answer: 0,
        because:
          "Each ring stays with its side of the loop for the whole turn. Nothing swaps the ends, so the sine goes out as it is. That is an alternator.",
      },
    },
    {
      id: "emf",
      title: "How big is the EMF",
      lines: [
        {
          say: "In the real machine, field coils on the poles make the flux, and the yoke leads it back around.",
          cue: "machine:field,pole,yoke",
        },
        {
          say: "The armature is a drum of thin iron sheets, with conductors in its slots. The commutator sits on the same shaft.",
          cue: "machine:armature,commutator",
        },
        {
          say: "In one turn, a conductor passes P poles and cuts the flux of each. In one second it makes N over sixty turns.",
          text: "In one turn, a conductor passes $P$ poles and cuts the flux of each. In one second it makes $N/60$ turns.",
          cue: "machine:armature,pole",
          formula: "e = P\\Phi \\times \\dfrac{N}{60}",
        },
        {
          say: "There are Z conductors, but they form A parallel paths. Only the EMFs of one path add up.",
          text: "There are $Z$ conductors, but they form $A$ parallel paths. Only the EMFs of one path add up.",
          cue: "paths",
          formula: "E = \\dfrac{\\Phi ZN}{60} \\times \\dfrac{P}{A}",
        },
        {
          say: "In a simple lap winding there are as many paths as poles. In a wave winding there are always two.",
          cue: "paths:one,two",
          formula: "\\text{lap: } A = P \\qquad \\text{wave: } A = 2",
        },
      ],
      stop: {
        question:
          "Four poles, lap winding, 500 conductors, 20 mWb for each pole, 1200 rpm. How big is the EMF?",
        choices: ["400 V", "200 V", "50 V", "800 V"],
        answer: 1,
        because:
          "$0.02 \\times 500 \\times 1200/60 = 200$ V, and with a lap winding $P/A = 4/4 = 1$. A wave winding would give 400 V.",
      },
    },
    {
      id: "reaction",
      title: "Armature reaction",
      lines: [
        {
          say: "Under load, the armature carries current. So it makes a flux of its own, and this flux stands across the main one.",
          cue: "reaction:arm,armature",
        },
        {
          say: "Both together are bent, and a little weaker. So the generator gives less voltage.",
          cue: "reaction:sum,poles",
        },
        {
          say: "The neutral plane turns too. That is the place where a brush can change segments without a spark. Now the brushes spark.",
          cue: "reaction:plane,moved",
        },
        {
          say: "The cure is interpoles, small poles between the big ones. They are in series with the armature, so they grow with the load.",
          cue: "inter:inter",
        },
        {
          say: "Big machines also have a compensating winding in the faces of the poles. It cancels the flux of the armature.",
          cue: "inter:comp,armature",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For how it works, sketch the loop with its poles, commutator and brushes.",
          cue: "write:1",
        },
        {
          say: "Say that the EMF inside is a sine, and what the commutator does with it.",
          cue: "write:2",
        },
        {
          say: "For numbers, use the EMF equation. Check the winding first, because it decides A.",
          text: "For numbers, use the EMF equation. Check the winding first, because it decides $A$.",
          cue: "write:4",
        },
        {
          say: "Watch the unit of the flux. Many problems give it in kilolines.",
          cue: "write:5",
        },
        {
          say: "For armature reaction, write its two effects, and then the two cures.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const p = rand.of([4, 6]);
    const z = rand.of([400, 480, 600]);
    const flux = rand.of([20, 25, 30]);
    const n = rand.of([750, 900, 1200]);
    const lines = rand.of([300, 400, 500]);
    const z2 = rand.of([720, 900, 1200]);
    const n2 = rand.of([600, 1000, 1500]);
    const wave = ((flux / 1000) * z * n * p) / 120;
    const lap = (lines * 1e-5 * z2 * n2) / 60;
    return [
      number(
        `A generator has ${p} poles, a wave winding with ${z} conductors, and ${flux} mWb for each pole. It turns at ${n} rpm. How big is its EMF?`,
        wave,
        "V",
        `A wave winding has 2 paths: $${tidy(flux / 1000, 3)} \\times ${z} \\times ${n}/60 \\times ${p}/2 = ${tidy(wave)}$ V.`,
      ),
      number(
        `Another one has 4 poles, a lap winding with ${z2} conductors, and ${lines} kilolines for each pole. It turns at ${n2} rpm. How big is its EMF?`,
        lap,
        "V",
        `$${lines}$ kilolines are $${lines} \\times 10^{-5} = ${tidy(lines * 1e-5, 4)}$ Wb, and $P/A = 1$. So $${tidy(lines * 1e-5, 4)} \\times ${z2} \\times ${n2}/60 = ${tidy(lap)}$ V.`,
      ),
      sort(
        rand,
        "What turns, and what stands still?",
        {
          Turns: ["Armature", "Commutator"],
          "Stands still": ["Field coils", "Brushes", "Yoke"],
        },
        "The conductors have to move through the flux, and the commutator has to follow them. The rest is fixed to the frame.",
      ),
      order(
        rand,
        "Follow the current from the inside to the load.",
        [
          "A conductor in a slot",
          "A commutator segment",
          "A brush",
          "The terminal and the load",
        ],
        "The segment turns with the conductor. The brush is the first part that stands still.",
      ),
      choice(
        rand,
        "Why are interpoles in series with the armature?",
        [
          "So that their flux grows with the armature current",
          "So that their flux stays the same at every load",
          "So that they raise the resistance of the armature",
          "So that they can start the build up of voltage",
        ],
        "The flux they have to cancel is made by the armature current. In series, both grow and shrink together.",
      ),
      choice(
        rand,
        "What does armature reaction do to a motor?",
        [
          "The flux is weaker, so it turns a little faster",
          "The flux is weaker, so it gives a higher torque",
          "The flux is stronger, so it turns a little slower",
          "Nothing, because it only happens in generators",
        ],
        "Any armature with current makes its own flux. In a generator the voltage falls. In a motor the speed rises, and the torque for each ampere falls.",
      ),
    ];
  },
  written: [
    (rand) => {
      const z = rand.of([640, 800, 960]);
      const lines = rand.of([250, 350, 450]);
      const n = rand.of([900, 1200]);
      const e = (lines * 1e-5 * z * n) / 60;
      return {
        ask: `Derive the EMF equation of a DC generator. Then find the EMF of a six pole generator with a simplex lap winding of ${z} conductors, ${lines} kilolines for each pole, at ${n} rpm.`,
        guide: [
          [1, "In one turn a conductor cuts $P\\Phi$, and this takes $60/N$ s"],
          [
            1,
            "So one conductor gives $P\\Phi N/60$, and $Z/A$ of them are in series: $E = \\dfrac{\\Phi ZN}{60} \\times \\dfrac{P}{A}$",
          ],
          [
            1,
            `Lap winding: $A = P = 6$. Flux: $${lines} \\times 10^{-5} = ${tidy(lines * 1e-5, 4)}$ Wb`,
          ],
          [
            1,
            `$E = ${tidy(lines * 1e-5, 4)} \\times ${z} \\times ${n}/60 = ${tidy(e)}$ V`,
          ],
        ],
      };
    },
    () => ({
      ask: "What is armature reaction? Which two effects does it have on a generator, and how are they reduced?",
      guide: [
        [
          1,
          "The current of the armature makes a flux of its own, which disturbs the flux of the main poles. Sketch both",
        ],
        [1, "It weakens the main flux, so the EMF falls with the load"],
        [
          1,
          "It bends the flux and turns the neutral plane, so the brushes spark",
        ],
        [
          1,
          "Interpoles between the main poles, in series with the armature. Compensating windings in the pole faces. In small machines the brushes are only shifted",
        ],
      ],
      figure: {
        label:
          "The armature between the main poles. Its neutral plane has turned.",
        draw: reaction,
      },
    }),
  ],
  past: {
    test: [
      "d8f1aa61-39f4-4b16-9426-9fad7caa4a07",
      "5d83a79b-e9c1-4a23-904e-e1ef43e06d23",
      "19fd9134-9f12-4a50-b27b-5c164abb1fe1",
      "6359da36-9893-4903-a89b-cb2b82231a0c",
    ],
    final: [
      "b2fc454c-1139-4bed-bcf5-40a5ec8b4dba",
      "b3ac0e9a-0038-49b8-b4fe-ffcc0e4819e9",
      "0c3091e5-bc61-4af7-b8b1-89362ecf0177",
      "31323827-b6ee-4659-ac79-deca6b1717a3",
      "514632e3-3629-428d-ab4f-4949b2e34320",
    ],
  },
};
export default lesson;
