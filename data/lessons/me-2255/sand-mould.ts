import { arrow, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, melt, rect, sand, tag, type Point } from "./parts";

/** All of the hollow: basin, sprue, gate, the part itself and the riser. */
const hollow: Point[] = [
  [122, 95],
  [150, 120],
  [160, 120],
  [168, 252],
  [192, 252],
  [192, 240],
  [290, 240],
  [290, 300],
  [470, 300],
  [470, 225],
  [466, 225],
  [466, 95],
  [434, 95],
  [434, 225],
  [420, 225],
  [420, 165],
  [335, 165],
  [335, 225],
  [290, 225],
  [290, 226],
  [193, 226],
  [200, 120],
  [210, 120],
  [238, 95],
];
const core = rect(360, 135, 36, 200);

/** The section that every exam wants. */
const mould = (filled: boolean): Draw => [
  sand(
    [
      rect(90, 95, 470, 130),
      hollow.map(([x, y]): Point => [x, Math.min(y, 225)]),
      rect(360, 135, 36, 30),
    ],
    { part: "cope" },
  ),
  sand(
    [
      rect(90, 225, 470, 135),
      hollow.map(([x, y]): Point => [x, Math.max(y, 225)]),
      rect(360, 300, 36, 35),
    ],
    { part: "drag" },
  ),
  path("M90 95V225M560 95V225", { part: "cope" }),
  path("M90 225V360M560 225V360", { part: "drag" }),
  path("M70 225H168M470 225H580", { part: "parting" }),
  ...(filled ? [melt(hollow, { part: "metal" })] : []),
  path(`M${hollow.map((point) => point.join(" ")).join("L")}z`, {
    part: "hollow gate riser sprue basin",
  }),
  cut([core], { part: "core" }),
];

const labels: Draw = [
  text(40, 160, "cope", { part: "cope" }),
  text(40, 295, "drag", { part: "drag" }),
  tag(180, 20, "basin", [180, 40, 180, 106], { part: "basin" }),
  tag(280, 58, "sprue", [240, 68, 184, 170], { part: "sprue" }),
  tag(380, 20, "core", [380, 40, 380, 150], { part: "core" }),
  tag(490, 20, "riser", [480, 40, 450, 130], { part: "riser" }),
  tag(225, 396, "gate", [225, 378, 245, 233], { part: "gate" }),
  tag(440, 396, "cavity", [440, 378, 440, 270], { part: "hollow" }),
];

/** Sand around half a pattern that stands on the parting line. */
const half = (top: boolean, y: number, part: string): Draw => {
  const up = top ? -1 : 1;
  const at = (deep: number) => y + up * deep;
  const ring: Point[] = top
    ? [
        [335, y],
        [335, at(60)],
        [420, at(60)],
        [420, y],
      ]
    : [
        [290, y],
        [290, at(75)],
        [470, at(75)],
        [470, y],
      ];
  return path(`M${ring.map((point) => point.join(" ")).join("L")}z`, {
    part,
    tone: "action",
  });
};

const lesson: Lesson = {
  id: "sand-mould",
  course: "ME 2255",
  title: "Sand casting: the mould and its steps",
  topics: ["Molding tools and operation", "Casting processes"],
  asked:
    "The steps of sand casting came in nearly every first class test and in two finals, for about 6 marks. A labelled section of the mould came too.",
  recap: "write",
  stages: {
    mould: {
      label:
        "A section through a sand mould. The cope is on top and the drag below. Metal goes from the basin down the sprue and through the gate into the hollow. A core stands in the middle and a riser goes up at the other end.",
      draw: [...mould(false), ...labels],
    },
    poured: {
      label: "The same mould, full of liquid metal up to the top.",
      draw: [
        ...mould(true),
        path("M180 5V88", { part: "metal", moves: true }),
        text(300, 50, "metal", { part: "metal", tone: "action" }),
        text(40, 160, "cope", { part: "cope" }),
        text(40, 295, "drag", { part: "drag" }),
        tag(490, 20, "riser", [480, 40, 450, 84], { part: "riser" }),
      ],
    },
    drag: {
      label:
        "Half of the pattern lies on a board with its flat side down. The box around it is filled with sand, and a rammer presses the sand.",
      draw: [
        path("M60 330H620V352H60z", { part: "board" }),
        text(340, 388, "board", { part: "board" }),
        sand(
          [
            [
              [120, 130],
              [560, 130],
              [560, 330],
              [450, 330],
              [450, 235],
              [230, 235],
              [230, 330],
              [120, 330],
            ],
          ],
          { part: "sand" },
        ),
        path("M120 110V330M560 110V330", { part: "box" }),
        path("M230 330V235H450V330z", { part: "pattern", tone: "action" }),
        text(340, 285, "pattern", { part: "pattern", tone: "action" }),
        path("M175 20V95M150 95H200V122H150z", { part: "ram" }),
        arrow(225, 40, 225, 105, { part: "ram" }),
        text(290, 60, "ram", { part: "ram" }),
        text(615, 220, "drag", { part: "box" }),
      ],
    },
    cope: {
      label:
        "The drag is turned over. The cope stands on it with the upper half of the pattern and two pins, and it is full of sand.",
      draw: [
        sand(
          [
            rect(110, 75, 440, 150),
            [
              [150, 75],
              [190, 75],
              [182, 225],
              [160, 225],
            ],
            rect(335, 165, 85, 60),
            rect(434, 75, 34, 150),
          ],
          { part: "sand" },
        ),
        sand([rect(110, 225, 440, 140), rect(290, 225, 180, 75)], {
          part: "drag",
        }),
        path("M110 75V365M550 75V365M90 225H570", { part: "box" }),
        half(true, 225, "pattern"),
        half(false, 225, "pattern drag"),
        path("M150 50H190L182 225H160z", { part: "pins" }),
        path("M434 50H468V225H434z", { part: "pins" }),
        tag(170, 14, "sprue pin", [170, 34, 170, 66], { part: "pins" }),
        tag(452, 14, "riser pin", [452, 34, 452, 66], { part: "pins" }),
        text(610, 150, "cope", { part: "sand" }),
        text(610, 300, "drag", { part: "drag" }),
      ],
    },
    open: {
      label:
        "The cope is lifted off. The halves of the pattern are pulled out, a gate is cut in the drag, and the core is set in its seat.",
      draw: [
        sand(
          [
            rect(110, 40, 440, 100),
            [
              [150, 40],
              [190, 40],
              [184, 140],
              [158, 140],
            ],
            [
              [335, 140],
              [335, 88],
              [420, 88],
              [420, 140],
            ],
            rect(434, 40, 34, 100),
          ],
          { part: "sand" },
        ),
        path("M110 40V140M550 40V140", { part: "sand" }),
        arrow(600, 140, 600, 45, { part: "sand" }),
        sand(
          [
            [
              [110, 250],
              [160, 250],
              [160, 280],
              [190, 280],
              [190, 264],
              [290, 264],
              [290, 325],
              [360, 325],
              [360, 350],
              [396, 350],
              [396, 325],
              [470, 325],
              [470, 250],
              [550, 250],
              [550, 385],
              [110, 385],
            ],
          ],
          { part: "sand" },
        ),
        path(
          "M110 250H160V280H190V264H290V325H360V350H396V325H470V250H550M110 250V385M550 250V385",
          { part: "sand" },
        ),
        path("M160 251H290V264H190V280H160z", {
          part: "gate",
          tone: "action",
          fill: true,
        }),
        tag(225, 195, "gate", [225, 215, 235, 252], {
          part: "gate",
          tone: "action",
        }),
        cut([rect(360, 185, 36, 165)], { part: "core" }),
        text(445, 195, "core", { part: "core" }),
      ],
    },
    raw: {
      label:
        "The casting out of the sand, with sprue, gate and riser still on it. They are cut off along two lines.",
      draw: [
        cut(
          [
            hollow.slice(0, 9).concat([
              [470, 300],
              [470, 225],
              [466, 225],
              [466, 95],
              [434, 95],
              [434, 225],
              [420, 225],
              [420, 165],
              [396, 165],
              [396, 300],
              [360, 300],
              [360, 165],
              [335, 165],
              [335, 225],
              [193, 225],
              [200, 120],
              [210, 120],
              [238, 95],
            ]),
          ],
          { part: "casting" },
        ),
        path("M282 200V265M420 212H480", { part: "off", tone: "action" }),
        text(545, 212, "cut off", { part: "off", tone: "action" }),
        text(282, 180, "cut", { part: "off", tone: "action" }),
        path("M396 165H360V300H396z", { part: "hole" }),
        tag(378, 370, "hole of the core", [378, 350, 378, 270], {
          part: "hole",
        }),
      ],
    },
    worth: {
      head: ["Good", "Weak"],
      rows: [
        ["Any size, shape", "Rough surface"],
        ["Most metals", "Sizes not exact"],
        ["Cheap tools", "New mould each time"],
        ["Holes with cores", "Slow"],
      ],
    },
    write: {
      steps: [
        "Make pattern and core",
        "Ram the drag, turn it over",
        "Ram the cope, with two pins",
        "Pattern out, gate cut, core in",
        "Close, clamp, melt and pour",
        "Freeze, shake out, cut off",
        "Clean and inspect",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "Metal in a hollow",
      lines: [
        {
          say: "Pour liquid metal into a hollow, let it freeze, and it keeps the shape of the hollow. That is casting.",
          cue: "poured:metal",
        },
        {
          say: "In sand casting the hollow is made in damp sand. This section is the picture to learn, because exams ask you to draw it.",
          cue: "mould",
        },
        {
          say: "The sand sits in a box with two halves. The upper one is the cope, the lower one is the drag.",
          cue: "mould:cope,drag",
        },
        {
          say: "The hollow is called the cavity. It gives the outside of the part, and a core of hard sand gives the hole in it.",
          cue: "mould:hollow,core",
        },
      ],
    },
    {
      id: "steps",
      title: "How the mould is made",
      lines: [
        {
          say: "Start with the drag, upside down. Lay half of the pattern on a board, fill the box with sand, and ram it hard.",
          cue: "drag:pattern,sand,ram,box",
        },
        {
          say: "Turn it over, and dust the face with dry parting sand, so that the two halves will not stick together.",
          cue: "cope:drag",
        },
        {
          say: "Put the cope on top, with the other half of the pattern and two pins. Fill it, and ram again.",
          cue: "cope:pattern,pins,sand",
        },
        {
          say: "Pull the pins, and lift the cope off. Take the pattern out, cut the gate, and set the core in its seat.",
          cue: "open:sand,gate,core",
        },
        {
          say: "Close the box, clamp it, and pour. The metal must rise until you see it in the riser.",
          cue: "poured:metal,riser",
        },
        {
          say: "When it is solid, break the sand. Cut off the sprue and the riser, then clean and inspect the casting.",
          cue: "raw",
        },
      ],
      stop: {
        question: "Why is parting sand dusted between the cope and the drag?",
        choices: [
          "It makes the mould stronger",
          "It lets the gases go out",
          "It keeps the two halves from sticking",
          "It cools the metal faster",
        ],
        answer: 2,
        because:
          "Parting sand is dry and has no clay, so the halves can be lifted apart cleanly.",
      },
    },
    {
      id: "road",
      title: "The road of the metal",
      lines: [
        {
          say: "Everything that brings the metal in is called the gating system. It begins at the basin, which calms the stream and holds the slag back.",
          cue: "mould:basin",
        },
        {
          say: "The sprue goes down. It gets narrower, because falling metal gets faster and thinner. A wide sprue would suck in air.",
          cue: "mould:sprue",
        },
        {
          say: "The gate is the small door into the hollow. The metal must come in quietly, or it washes the sand away.",
          cue: "mould:gate",
        },
        {
          say: "Metal shrinks when it freezes. The riser is a store of hot metal that fills this loss, so it has to freeze last.",
          cue: "mould:riser",
        },
      ],
      stop: {
        question:
          "A riser is too thin and freezes before the casting. What do you find in the casting?",
        choices: [
          "A shrinkage hole",
          "A rough surface",
          "Sand grains",
          "A crack from ramming",
        ],
        answer: 0,
        because:
          "The casting still shrinks, but no liquid metal can come from the riser any more. A hollow place is left.",
      },
    },
    {
      id: "worth",
      title: "When to use it",
      lines: [
        {
          say: "Sand casting can make almost any size and shape, in most metals, with cheap tools.",
          cue: "worth",
        },
        {
          say: "Engine blocks, machine beds and pump bodies are made like this.",
          cue: "poured",
        },
        {
          say: "The price is a rough surface, sizes that are not exact, and a new mould for every casting.",
          cue: "worth",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the section with its labels first. Then write the steps in this order.",
          cue: "write",
        },
        {
          say: "Pattern and core. Then the drag, and the cope with its pins.",
          cue: "write:3",
        },
        {
          say: "Take the pattern out, cut the gate, set the core, close and pour.",
          cue: "write:5",
        },
        {
          say: "Then break the mould, cut off the extra metal, clean and inspect.",
          cue: "write:7",
        },
      ],
    },
  ],
  practice: (rand) => [
    order(
      rand,
      "A sand mould is made and filled. Put the steps in order.",
      [
        "Ram sand around the lower half of the pattern",
        "Turn the drag over and dust parting sand",
        "Ram the cope with the sprue pin and the riser pin",
        "Take out the pattern and set the core",
        "Close the box and pour the metal",
      ],
      "The drag is always made first, because the cope is built on top of it.",
    ),
    sort(
      rand,
      "What does each part of the mould do?",
      {
        Sprue: ["It leads the metal down from the top"],
        Gate: ["It is the last door before the hollow"],
        Riser: ["It feeds metal while the casting shrinks"],
        Core: ["It keeps the metal out where a hole should be"],
      },
      "Sprue and gate bring metal in, the riser gives more of it later, and the core keeps it out.",
    ),
    choice(
      rand,
      "Why is the sprue narrower at the bottom?",
      [
        "Falling metal gets faster and thinner, and a wide sprue would suck in air",
        "The metal has to be slowed down before it reaches the gate",
        "The pin must stay in the sand while the pattern is pulled out",
        "Less metal is lost when the sprue is cut off",
      ],
      "With the same flow, a faster stream needs less area. The taper keeps the sprue full, so no air gets in.",
    ),
    choice(
      rand,
      "What must be true for the riser to do its work?",
      [
        "It freezes after the casting",
        "It freezes before the casting",
        "It is filled with sand",
        "It stands next to the sprue",
      ],
      "It can only feed the casting while its own metal is still liquid.",
    ),
    sort(
      rand,
      "Is it in the cope or in the drag?",
      {
        Cope: ["The pouring basin", "The top of the riser"],
        Drag: [
          "The half of the mould that is rammed first",
          "The seat under the core",
        ],
      },
      "The cope is the upper half, so everything that is open to the air is in it.",
    ),
    choice(
      rand,
      "Which job is a poor choice for sand casting?",
      [
        "10 000 small zinc handles with a smooth, exact surface",
        "One big iron base for a machine",
        "A few pump bodies with holes inside",
        "A large steel gear wheel, used as a spare part",
      ],
      "A sand mould is broken after each casting, and its surface is rough. For many small exact parts a metal die is better.",
    ),
  ],
  written: [
    () => ({
      ask: "Define casting. Describe the steps of making a part by sand casting, with neat sketches.",
      guide: [
        [
          1,
          "Casting: liquid metal is poured into a hollow of the wanted shape and freezes there",
        ],
        [1, "Pattern and core are made, with allowances"],
        [1, "Drag rammed on a board, then turned over; parting sand"],
        [1, "Cope rammed with sprue pin and riser pin"],
        [1, "Pattern out, gate cut, core set, box closed, metal poured"],
        [
          1,
          "Shake out, cut off sprue and riser, clean, inspect; a labelled section of the mould",
        ],
      ],
      figure: {
        label:
          "A section through a sand mould with cope, drag, basin, sprue, gate, hollow, core and riser.",
        draw: [...mould(false), ...labels],
      },
    }),
    () => ({
      ask: "What are the advantages, the limits and the uses of sand casting?",
      guide: [
        [
          2,
          "Good: any size, complex shapes, almost all metals, cheap tools, holes with cores",
        ],
        [
          2,
          "Limits: rough surface, poor accuracy, a new mould each time, slow, defects such as blow holes",
        ],
        [1, "Uses: engine blocks, machine beds, pump bodies, pipe fittings"],
        [1, "One example explained: why sand casting fits it"],
      ],
    }),
  ],
  past: {
    test: [
      "0bd95a76-f641-4dfa-af87-255918f1323b",
      "f231236a-c936-4e45-9926-8801cae58ee7",
      "e73039ea-5468-4a4f-99c2-2901e308c508",
    ],
    final: [
      "0bd95a76-f641-4dfa-af87-255918f1323b",
      "57ba59d8-1d03-4571-8204-ebce41432b5a",
    ],
  },
};
export default lesson;
