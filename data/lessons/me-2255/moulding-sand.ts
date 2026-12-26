import { arrow, circle, line, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, edge, rect, sand, tag, type Point } from "./parts";

/** Grains in rows, seen very close, with a gap before the last ones. */
const places = [0, 1, 2, 3].flatMap((row) =>
  Array.from({ length: row % 2 ? 5 : 6 }, (_, i): Point => [
    150 + i * 84 + (row % 2) * 42 + (i === (row % 2 ? 4 : 5) ? 52 : 0),
    82 + row * 74,
  ]),
);

const grains: Draw = [
  cut([rect(60, 30, 32, 330)], { part: "wall" }),
  places.map(([x, y]) => circle(x, y, 34, [], { part: "grain" })),
  // Clay between neighbours
  places.flatMap(([x, y], i) =>
    places.slice(i + 1).flatMap(([a, b]) => {
      const far = Math.hypot(a - x, b - y);
      if (far > 90) return [];
      const [u, v] = [(a - x) / far, (b - y) / far];
      const [p, q] = [(x + a) / 2, (y + b) / 2];
      const corner = (along: number, across: number) =>
        `${(p + u * along - v * across).toFixed(1)} ${(q + v * along + u * across).toFixed(1)}`;
      return [
        path(
          `M${corner(-9, -9)}L${corner(9, -9)}L${corner(9, 9)}L${corner(-9, 9)}z`,
          { part: "clay", tone: "action", fill: true },
        ),
      ];
    }),
  ),
  [82, 230].map((y) =>
    path(`M93 ${y - 11}H120V${y + 11}H93z`, {
      part: "stick",
      tone: "action",
      fill: true,
    }),
  ),
  path("M511 350C505 280 560 270 554 230S505 200 511 156S558 120 554 60", {
    part: "gas",
    moves: true,
  }),
  arrow(554, 60, 554, 14, { part: "gas", tone: "action" }),
];

const inMould: Draw = [
  sand(
    [
      rect(60, 60, 560, 290),
      [
        [170, 130],
        [510, 130],
        [510, 305],
        [400, 305],
        [400, 280],
        [170, 280],
      ],
      rect(100, 175, 70, 60),
      rect(510, 175, 70, 60),
      rect(410, 306, 90, 24),
    ],
    { part: "sand" },
  ),
  path("M60 60V350M620 60V350", { part: "sand" }),
  edge(
    [
      [
        [170, 130],
        [510, 130],
        [510, 305],
        [400, 305],
        [400, 280],
        [170, 280],
      ],
    ],
    { part: "sand cavity" },
  ),
  cut([rect(100, 175, 480, 60)], { part: "core" }),
  path("M100 175H170V235H100zM510 175H580V235H510z", {
    part: "print",
    tone: "action",
  }),
  path("M318 237H362V243H343V272H362V279H318V272H337V243H318z", {
    part: "chaplet",
    tone: "action",
    fill: true,
  }),
  path("M318 131H362V138H343V167H362V173H318V167H337V138H318z", {
    part: "chaplet",
    tone: "action",
    fill: true,
  }),
  path("M410 306H500V330H410z", { part: "chill", fill: true }),
  tag(240, 24, "core", [240, 44, 240, 200], { part: "core" }),
  tag(545, 24, "print", [545, 44, 545, 200], { part: "print" }),
  tag(290, 394, "chaplet", [300, 374, 338, 262], { part: "chaplet" }),
  tag(480, 394, "chill", [476, 374, 462, 322], { part: "chill" }),
];

/** One small mould with its core, for the types. */
const small = (
  x: number,
  y: number,
  name: string,
  cavity: Point[],
  hard: Point[],
): Draw => {
  const at = (ring: Point[]) => ring.map(([a, b]): Point => [a + x, b + y]);
  return [
    sand([at(rect(0, 0, 290, 140)), at(cavity)], { part: name, gap: 20 }),
    path(`M${x} ${y}v140M${x + 290} ${y}v140M${x - 8} ${y + 70}h306`, {
      part: name,
    }),
    path(
      `M${at(cavity)
        .map((point) => point.join(" "))
        .join("L")}z`,
      { part: name },
    ),
    cut([at(hard)], { part: name, tone: "action" }),
    text(x + 145, y + 164, name, { part: name }),
  ];
};

const lesson: Lesson = {
  id: "moulding-sand",
  course: "ME 2255",
  title: "Moulding sand and cores",
  topics: ["Sand", "Molding tools and operation"],
  asked:
    "One of the most asked topics of the first class test, for 4 to 7 marks. Finals ask for sand properties or cores, for 3 to 4.",
  recap: "write",
  stages: {
    grains: {
      label:
        "Round grains of sand, seen very close. Clay sits between them and also between the grains and the wall of the box. Gas finds its way up through the gaps.",
      draw: [
        ...grains,
        text(330, 392, "clay and water", { part: "clay", tone: "action" }),
        text(60, 392, "box", { part: "wall" }),
        text(520, 392, "gas", { part: "gas", tone: "action" }),
      ],
    },
    flow: {
      label:
        "Sand is rammed over a pattern with a corner. It moves down and also sideways into the corner.",
      draw: [
        sand(
          [
            [
              [120, 60],
              [560, 60],
              [560, 340],
              [430, 340],
              [430, 240],
              [270, 240],
              [270, 340],
              [120, 340],
            ],
          ],
          { part: "sand" },
        ),
        path("M120 40V340H560V40", { part: "sand" }),
        path("M270 340V240H430V340z", { part: "pattern" }),
        text(350, 292, "pattern", { part: "pattern" }),
        path("M215 70C215 190 200 260 250 315M485 70C485 190 500 260 450 315", {
          part: "way",
          moves: true,
        }),
        arrow(340, 0, 340, 48, { part: "ram" }),
        text(395, 14, "ram", { part: "ram" }),
        text(340, 385, "flows into every corner", {
          part: "way",
          tone: "action",
        }),
      ],
    },
    give: {
      label:
        "A round casting with a core inside, seen from the end. The casting shrinks and presses on the core from all sides. The core crumbles.",
      draw: [
        circle(340, 200, 165, [], { part: "casting" }),
        circle(340, 200, 95, [], { part: "casting" }),
        sand(
          [
            Array.from({ length: 24 }, (_, i): Point => [
              340 + 88 * Math.cos((i * Math.PI) / 12),
              200 + 88 * Math.sin((i * Math.PI) / 12),
            ]),
          ],
          { part: "core" },
        ),
        [0, 60, 120, 180, 240, 300].map((angle) => {
          const [u, v] = [
            Math.cos((angle * Math.PI) / 180),
            Math.sin((angle * Math.PI) / 180),
          ];
          return arrow(
            Math.round(340 + 158 * u),
            Math.round(200 + 158 * v),
            Math.round(340 + 106 * u),
            Math.round(200 + 106 * v),
            { part: "squeeze", tone: "action" },
          );
        }),
        path("M300 160L340 195L325 235M380 165L345 195L385 240", {
          part: "core",
        }),
        text(590, 80, "casting", { part: "casting" }),
        text(590, 200, "shrinks", { part: "squeeze", tone: "action" }),
        text(90, 200, "core", { part: "core" }),
        line(125, 200, 270, 200, { part: "core" }),
      ],
    },
    kinds: {
      head: ["Sand", "What it is", "Where"],
      rows: [
        ["Green", "damp", "usual moulds"],
        ["Dry", "baked", "big castings"],
        ["Core", "oil, baked", "cores"],
        ["Parting", "dry, no clay", "on the joint"],
        ["Facing", "fresh, fine", "at the pattern"],
      ],
    },
    inMould: {
      label:
        "A mould with a long core lying across it. Its two ends rest in core prints. A small metal chaplet carries it in the middle, above and below. A metal chill lies in the sand under the thick end.",
      draw: inMould,
    },
    apart: {
      head: ["Core", "Core print"],
      rows: [
        ["body of hard sand", "seat in the mould"],
        ["makes the hole", "carries the core"],
        ["from a core box", "from the pattern"],
        ["touches the metal", "no metal gets in"],
      ],
    },
    types: {
      label:
        "Four kinds of core. A horizontal core lies on the joint and rests at both ends. A vertical one stands. A balanced one is held at one end. A hanging one hangs from the cope.",
      draw: [
        small(
          20,
          10,
          "horizontal",
          rect(70, 35, 150, 70),
          rect(30, 55, 230, 30),
        ),
        small(
          370,
          10,
          "vertical",
          rect(85, 35, 120, 70),
          rect(130, 12, 30, 116),
        ),
        small(
          20,
          215,
          "balanced",
          rect(120, 35, 130, 70),
          rect(20, 52, 180, 36),
        ),
        small(370, 215, "hanging", rect(70, 70, 150, 55), [
          [105, 30],
          [185, 30],
          [172, 105],
          [118, 105],
        ]),
      ],
    },
    write: {
      points: [
        "Refractory, permeable, cohesive, adhesive, flowing, collapsible",
        "Dry: baked. Parting: no clay. Core: oil",
        "Core: makes the hole. Print: its seat",
        "Chaplet: carries the core",
        "Chill: cools a thick place fast",
      ],
    },
  },
  scenes: [
    {
      id: "grains",
      title: "What sand has to do",
      lines: [
        {
          say: "Look at moulding sand very closely. It is grains of silica with a little clay and water between them. The clay is the glue.",
          cue: "grains:grain,clay",
        },
        {
          say: "The grains must not melt when the hot metal touches them. This is refractoriness.",
          cue: "grains:grain",
        },
        {
          say: "The heat makes steam and gas. They have to escape through the gaps between the grains. This is permeability.",
          cue: "grains:gas,grain",
        },
        {
          say: "The grains must hold on to each other, or the mould breaks. This is cohesiveness, the strength of the sand.",
          cue: "grains:clay,grain",
        },
        {
          say: "They must also stick to the wall of the box, so that nothing falls out when you lift it. This is adhesiveness.",
          cue: "grains:stick,wall",
        },
      ],
      stop: {
        question: "You ram the sand much harder than needed. What gets worse?",
        choices: [
          "Cohesiveness",
          "Permeability",
          "Refractoriness",
          "Adhesiveness",
        ],
        answer: 1,
        because:
          "Hard ramming closes the gaps. The mould is stronger, but the gas can't get out and makes blow holes.",
      },
    },
    {
      id: "give",
      title: "Flow, and give way",
      lines: [
        {
          say: "While you ram, sand must run like a thick liquid into every corner around the pattern. This is flowability.",
          cue: "flow",
        },
        {
          say: "After the metal is solid, the casting shrinks and squeezes the core. Now the sand has to crumble. This is collapsibility.",
          cue: "give:squeeze,core,casting",
        },
        {
          say: "If the core stays hard, the hot casting can't shrink, and it tears. A soft core is also easy to shake out.",
          cue: "give:core,casting",
        },
      ],
    },
    {
      id: "kinds",
      title: "Kinds of sand",
      lines: [
        {
          say: "Green sand is the usual damp sand. Bake it, and you have dry sand, which is stronger and right for big castings.",
          cue: "kinds:2",
        },
        {
          say: "Core sand is mixed with oil and baked. It has to be the strongest, because metal flows all around it.",
          cue: "kinds:3",
        },
        {
          say: "A core must also let gas out, and crumble after casting, so that you can shake it out of the hole.",
          cue: "kinds:3",
        },
        {
          say: "Parting sand is dry and has no clay. A little of it keeps cope and drag from sticking together.",
          cue: "kinds:4",
        },
        {
          say: "Facing sand is fresh and lies against the pattern. Behind it comes old sand, the backing sand.",
          cue: "kinds:5",
        },
      ],
    },
    {
      id: "cores",
      title: "Cores and their helpers",
      lines: [
        {
          say: "A core makes the hole in the casting. The pattern leaves two seats for its ends. They are called core prints.",
          cue: "inMould:core,print",
        },
        {
          say: "Exams ask for the difference. The core is a body of sand, and the core print is only the seat that carries it.",
          cue: "apart",
        },
        {
          say: "A long core bends under its own weight, and liquid metal lifts it. Small metal supports, the chaplets, hold it, and melt into the casting.",
          cue: "inMould:chaplet,core",
        },
        {
          say: "A chill is a piece of metal in the sand. It cools a thick place faster, so that no shrinkage hole is left there.",
          cue: "inMould:chill,cavity",
        },
        {
          say: "Cores are named by their place: horizontal, vertical, balanced on one seat, or hanging from the cope.",
          cue: "types",
        },
      ],
      stop: {
        question: "Why are chaplets made of the same metal as the casting?",
        choices: [
          "They have to melt into it and stay there",
          "They are pulled out after pouring",
          "They must cool the metal quickly",
          "They have to be cheaper than sand",
        ],
        answer: 0,
        because:
          "The chaplet stays in the casting for ever. If it does not join well, a weak place or a leak is left.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Name the properties, and give each one its reason: heat, gas, strength, flow, and easy breaking at the end.",
          cue: "write:1",
        },
        {
          say: "Tell sands apart by how they are made: dry sand is baked, parting sand has no clay, core sand has oil.",
          cue: "write:2",
        },
        {
          say: "The core makes the hole. The print is its seat.",
          cue: "write:3",
        },
        {
          say: "A chaplet carries the core. A chill cools a thick place. Draw all four in one mould.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    sort(
      rand,
      "Which property is missing?",
      {
        Permeability: ["Steam can't leave, and holes appear in the casting"],
        Cohesiveness: ["The metal washes pieces off the mould"],
        Collapsibility: ["The casting tears while it shrinks on the core"],
        Refractoriness: ["The sand melts and sticks to the casting"],
      },
      "Ask what the sand failed to do: let gas out, hold together, give way or bear the heat.",
    ),
    sort(
      rand,
      "Which sand is it?",
      {
        "Dry sand": ["Baked in an oven for a heavy casting"],
        "Parting sand": ["Clean, without clay, dusted on the joint"],
        "Core sand": ["Mixed with linseed oil and baked in a box"],
        "Green sand": ["Damp, and used at once for a small casting"],
      },
      "Baked, without clay, with oil or just damp: that is the whole difference.",
    ),
    order(
      rand,
      "A core is made and used. Put the steps in order.",
      [
        "Mix silica sand with oil",
        "Ram it into a core box",
        "Bake it until it is hard",
        "Set its ends in the core prints",
        "Close the mould and pour",
      ],
      "Baking makes the oil hard, so the core is strong before the metal comes.",
    ),
    sort(
      rand,
      "Core, core print, chaplet or chill?",
      {
        Core: ["It forms the hole in a pipe"],
        "Core print": ["The seat that the pattern leaves in the sand"],
        Chaplet: ["It holds up a long core and stays in the casting"],
        Chill: ["It takes heat away from a thick corner"],
      },
      "The chaplet is there for the core. The chill is there for the freezing of the casting.",
    ),
    choice(
      rand,
      "Why must a core be stronger than the rest of the mould?",
      [
        "Metal flows around it and pushes on it from all sides",
        "It is used again for the next casting",
        "It has to stay in the casting at the end",
        "It is farther away from the hot metal",
      ],
      "Most of the mould has a box behind it. The core stands free in the metal and only its ends are held.",
    ),
    choice(
      rand,
      "A hole goes into the casting from one side only. Which core do you choose?",
      [
        "A balanced core, held in one print",
        "A horizontal core, held in two prints",
        "A vertical core, held in cope and drag",
        "No core, the gate will leave a hole",
      ],
      "A blind hole has only one open end, so there is room for one seat. That seat must be long and heavy enough.",
    ),
  ],
  written: [
    () => ({
      ask: "What is the difference between a core and a core print? Explain the use of chaplets and chills. Show all four in one sketch.",
      guide: [
        [
          1,
          "Core: a body of baked sand that makes the hole. Print: the seat in the mould that carries it, left by the pattern",
        ],
        [
          1,
          "Chaplet: small metal support for a long core, of the same metal, it melts into the casting",
        ],
        [
          1,
          "Chill: metal piece in the mould that cools a thick place faster and prevents a shrinkage hole",
        ],
        [
          2,
          "Sketch: core in two prints, chaplet under it, chill at the thick end",
        ],
      ],
      figure: {
        label:
          "A mould with a core in two prints, two chaplets and a chill under the thick end.",
        draw: inMould,
      },
    }),
    () => ({
      ask: "Explain five properties that a good moulding sand needs. Say what goes wrong when each one is missing.",
      guide: [
        [1, "Refractoriness: bears the heat, or sand burns on to the casting"],
        [1, "Permeability: lets gas out, or there are blow holes"],
        [1, "Cohesiveness: grains hold together, or the mould breaks"],
        [1, "Flowability: fills every corner, or the shape is not exact"],
        [
          1,
          "Collapsibility: gives way when the casting shrinks, or the casting tears",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "ec1095a7-5dda-44b0-bc57-0123b9ecc836",
      "61ffd5da-c036-4b0e-acf9-eb01c42ddd28",
      "5ac40401-d809-4217-a3ac-fc3a44cb7ece",
      "d58ad00b-cc54-42d5-8a98-3034d1d537a6",
    ],
    final: [
      "7a1ea845-c978-4512-94fd-9cd72620a7e0",
      "efedba42-245a-41e1-b5e8-f8861ca360ff",
      "94dc5a36-5a74-4e24-9929-4b4c234fe954",
      "962c5171-c7ec-4904-a908-27ed35330aff",
      "ed4dcc74-835c-4d7b-9b39-48ae6eb9762b",
    ],
  },
};
export default lesson;
