import { arrow, line, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, liquid, melt, rect, tag, type Point } from "./parts";

const shift = (ring: Point[], by: number) =>
  ring.map(([x, y]): Point => [x + by, y]);

/** Hot chamber: the pump stands in the pot of the furnace. */
const hot: Draw = [
  path("M30 190V385H330V230", { part: "pot" }),
  liquid(33, 225, 40, 158, { part: "pot" }),
  liquid(255, 225, 74, 158, { part: "pot" }),
  cut(
    [
      [
        [72, 250],
        [92, 250],
        [92, 320],
        [232, 320],
        [232, 206],
        [390, 175],
        [390, 195],
        [252, 222],
        [252, 342],
        [72, 342],
      ],
      // The metal comes in between these two when the plunger is up.
      rect(72, 150, 20, 80),
      [
        [128, 150],
        [148, 150],
        [148, 278],
        [192, 278],
        [192, 172],
        [390, 135],
        [390, 153],
        [212, 188],
        [212, 298],
        [128, 298],
      ],
    ],
    { part: "neck" },
  ),
  melt(
    [
      [93, 250],
      [127, 250],
      [127, 299],
      [213, 299],
      [213, 189],
      [390, 154],
      [390, 174],
      [231, 205],
      [231, 319],
      [93, 319],
    ],
    { part: "metal" },
  ),
  cut([rect(94, 60, 32, 188)], { part: "plunger", back: true }),
  arrow(60, 50, 60, 125, { part: "plunger", tone: "action" }),
  // The die
  cut([rect(390, 50, 70, 104), rect(390, 174, 70, 106)], { part: "die" }),
  cut(
    [
      [
        [460, 50],
        [560, 50],
        [560, 280],
        [460, 280],
        [460, 240],
        [488, 240],
        [488, 90],
        [460, 90],
      ],
    ],
    { part: "die" },
  ),
  melt(
    [
      [390, 155],
      [460, 155],
      [460, 91],
      [487, 91],
      [487, 239],
      [460, 239],
      [460, 173],
      [390, 173],
    ],
    { part: "metal cavity" },
  ),
  path("M488 115H610M488 215H610M610 95V235H624V95z", { part: "pins" }),
];

const hotLabels: Draw = [
  text(110, 28, "plunger", { part: "plunger" }),
  text(475, 20, "die", { part: "die" }),
  text(620, 270, "pins", { part: "pins" }),
  tag(480, 330, "gooseneck", [402, 330, 242, 275], { part: "neck" }),
  text(420, 388, "pot of hot metal", { part: "pot", at: "start" }),
];

/** Cold chamber: 0 is poured, 1 is pressed in, 2 is open again. */
const cold = (step: 0 | 1 | 2): Draw => {
  const by = step === 2 ? 95 : 0;
  const tip = step === 0 ? 75 : 268;
  return [
    cut([rect(50, 172, 45, 18), rect(150, 172, 170, 18)], { part: "chamber" }),
    cut([rect(50, 246, 270, 18)], { part: "chamber" }),
    cut([rect(tip - 34, 191, 34, 54)], { part: "plunger", back: true }),
    path(`M${tip - 34} 210H8M${tip - 34} 226H8`, { part: "plunger" }),
    cut([rect(320, 40, 72, 150), rect(320, 246, 72, 94)], { part: "die" }),
    cut(
      [
        shift(
          [
            [392, 40],
            [480, 40],
            [480, 340],
            [392, 340],
            [392, 300],
            [420, 300],
            [420, 100],
            [392, 100],
          ],
          by,
        ),
      ],
      { part: "die" },
    ),
    path(
      `M${420 + (step === 2 ? 60 : by)} 130H${545 + (step ? by : 0)}M${420 + (step === 2 ? 60 : by)} 270H${545 + (step ? by : 0)}M${545 + (step === 2 ? by : 0)} 110V290h14V110z`,
      { part: "pins" },
    ),
    step === 0
      ? [
          melt(
            [
              [76, 216],
              [319, 216],
              [319, 245],
              [76, 245],
            ],
            { part: "metal" },
          ),
          path("M122 118V212", { part: "metal ladle", moves: true }),
          path("M62 62H140L122 112H80z", { part: "ladle" }),
          line(62, 62, 20, 40, { part: "ladle" }),
        ]
      : melt(
          shift(
            [
              [269, 191],
              [392, 191],
              [392, 101],
              [419, 101],
              [419, 299],
              [392, 299],
              [392, 245],
              [269, 245],
            ],
            step === 2 ? 60 : 0,
          ),
          { part: "metal casting" },
        ),
  ];
};

const lesson: Lesson = {
  id: "die-casting",
  course: "ME 2255",
  title: "Die casting: hot and cold chamber",
  topics: ["Die", "Casting processes"],
  asked:
    "In the last four finals for 2 to 7 marks a part, and in a class test for 10: hot or cold chamber, and why aluminium needs the cold one.",
  recap: "write",
  stages: {
    hot: {
      label:
        "A hot chamber machine. The pump, called the gooseneck, stands in a pot of hot metal. Its plunger pushes the metal through the neck into a steel die with two halves. Pins push the casting out.",
      draw: [...hot, ...hotLabels],
    },
    cold: {
      label:
        "A cold chamber machine. A ladle pours metal through an opening into a horizontal chamber beside the die. A plunger waits on the left.",
      draw: [
        ...cold(0),
        text(200, 85, "ladle", { part: "ladle" }),
        text(180, 300, "chamber", { part: "chamber" }),
        text(400, 375, "die", { part: "die" }),
        text(610, 330, "pins", { part: "pins" }),
        text(52, 300, "plunger", { part: "plunger" }),
      ],
    },
    shot: {
      label:
        "The plunger has moved to the right. All the metal is pressed into the die.",
      draw: [
        ...cold(1),
        arrow(60, 145, 215, 145, { part: "plunger", tone: "action" }),
        text(140, 112, "pressed in", { part: "plunger", tone: "action" }),
        text(400, 375, "freezes under pressure", { part: "metal" }),
      ],
    },
    open: {
      label:
        "The movable half of the die has moved away, and the pins push the casting off.",
      draw: [
        ...cold(2),
        arrow(400, 380, 540, 380, { part: "die", tone: "action" }),
        text(320, 380, "opens", { part: "die", tone: "action" }),
        text(160, 110, "casting out", { part: "casting", tone: "action" }),
      ],
    },
    compare: {
      head: ["", "Hot", "Cold"],
      rows: [
        ["Metal", "inside", "by ladle"],
        ["For", "zinc, tin, lead", "aluminium, brass"],
        ["Rate", "higher", "lower"],
        ["Pressure", "7 to 35 MPa", "14 to 140 MPa"],
      ],
    },
    worth: {
      head: ["Good", "Weak"],
      rows: [
        ["Very fast", "Die is very costly"],
        ["Smooth and exact", "Not for iron, steel"],
        ["Thin walls", "Small to medium size"],
        ["Little machining", "Air holes inside"],
      ],
    },
    write: {
      steps: [
        "Clean and spray the die",
        "Close and clamp it",
        "Fill the chamber: pot or ladle",
        "Plunger presses the metal in",
        "Hold the pressure until it is solid",
        "Open, pins push it out, trim",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "A mould you keep",
      lines: [
        {
          say: "A sand mould is broken after each casting. For a million small parts that is far too slow. So make the mould of steel, and keep it.",
          cue: "hot:die",
        },
        {
          say: "This steel mould is the die. It has two halves, and it opens to let the casting out.",
          cue: "hot:die,pins",
        },
        {
          say: "But a cold steel wall freezes the metal at once. So a plunger shoots it in under high pressure, in less than a second.",
          cue: "hot:plunger,metal",
        },
        {
          say: "Without the pressure it is called gravity die casting, or permanent mould casting. Pistons and wheels are made like that.",
          cue: "hot:die,cavity",
        },
      ],
    },
    {
      id: "hot",
      title: "Hot chamber",
      lines: [
        {
          say: "In a hot chamber machine, the pump stands inside the pot of hot metal. The pump is called the gooseneck, because of its shape.",
          cue: "hot:pot,neck",
        },
        {
          say: "When the plunger goes up, the gooseneck fills itself. When it comes down, the metal is in the die.",
          cue: "hot:plunger,metal",
        },
        {
          say: "Nobody has to carry metal, so it is fast: several hundred shots in an hour.",
          cue: "hot:metal,pot",
        },
      ],
      stop: {
        question: "Which machine makes more castings in an hour, and why?",
        choices: [
          "Hot chamber, because it fills itself",
          "Cold chamber, because the metal cools faster",
          "Hot chamber, because its pressure is higher",
          "Cold chamber, because the die stays cold",
        ],
        answer: 0,
        because:
          "In the cold chamber machine each shot has to wait for the ladle. The hot one is ready again as soon as the plunger goes up.",
      },
    },
    {
      id: "cold",
      title: "Cold chamber",
      lines: [
        {
          say: "But hot aluminium eats steel. It would take iron out of the gooseneck, and spoil both the machine and the metal.",
          cue: "hot:neck,plunger",
        },
        {
          say: "So the furnace stands apart. For every shot, a ladle pours just enough metal into a chamber beside the die.",
          cue: "cold:ladle,chamber,metal",
        },
        {
          say: "Then the plunger moves at once and presses it in. Metal and steel touch only for a moment.",
          cue: "shot:plunger,metal",
        },
        {
          say: "The pressure stays on while the metal freezes, so that no shrinkage hole is left.",
          cue: "shot:metal,die",
        },
        {
          say: "The die opens, pins push the casting out, and the extra metal is cut off.",
          cue: "open:die,casting,pins",
        },
      ],
    },
    {
      id: "choose",
      title: "Which one, and when",
      lines: [
        {
          say: "Put them side by side. Zinc, tin and lead melt easily and do no harm to steel, so they go to the hot chamber.",
          cue: "compare:2",
        },
        {
          say: "Aluminium and brass need the cold chamber. It is slower, but it gives a higher pressure.",
          cue: "compare:4",
        },
        {
          say: "Both give smooth, exact parts with thin walls. But the die is so costly that it only pays for large numbers.",
          cue: "worth",
        },
      ],
      stop: {
        question: "Why is steel almost never die cast?",
        choices: [
          "It shrinks too little",
          "It is too heavy for the plunger",
          "It melts so hot that it would ruin the die",
          "It can't be cut off after casting",
        ],
        answer: 2,
        because:
          "Steel melts at about 1500 °C. The die is made of steel too, so it would soon crack and wear away.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the cold chamber machine with its ladle, chamber, plunger, die and pins. Then write the steps.",
          cue: "cold",
        },
        {
          say: "Prepare the die, close it and fill the chamber.",
          cue: "write:3",
        },
        {
          say: "Press the metal in, hold the pressure, open and push it out.",
          cue: "write:6",
        },
        {
          say: "Then the reason: aluminium attacks steel, so it may only touch the machine for a moment.",
          cue: "compare:2",
        },
      ],
    },
  ],
  practice: (rand) => [
    order(
      rand,
      "One shot of a cold chamber machine. Put it in order.",
      [
        "Close and clamp the die",
        "Pour metal into the chamber with a ladle",
        "Press it into the die with the plunger",
        "Hold the pressure until it is solid",
        "Open the die and push the casting out",
      ],
      "The die has to be clamped first, because the pressure tries to open it.",
    ),
    sort(
      rand,
      "Hot chamber or cold chamber?",
      {
        "Hot chamber": [
          "Zinc handles for doors",
          "The gooseneck stands in the pot",
          "The higher number of shots in an hour",
        ],
        "Cold chamber": [
          "Aluminium housings for motors",
          "A ladle brings every charge",
        ],
      },
      "Metals that melt easily and leave steel alone can use the faster hot chamber.",
    ),
    choice(
      rand,
      "Why is aluminium not cast in a hot chamber machine?",
      [
        "Hot aluminium attacks the steel of the gooseneck and takes up iron",
        "Aluminium is too light to fill the gooseneck",
        "Aluminium freezes before the plunger can move",
        "The hot chamber gives a pressure that is too high for it",
      ],
      "The pump would stand in liquid aluminium all day. In the cold chamber they touch for only a few seconds.",
    ),
    choice(
      rand,
      "What is the difference between gravity die casting and pressure die casting?",
      [
        "Gravity die casting only pours the metal, and no plunger presses it",
        "Gravity die casting uses a sand mould instead of a steel one",
        "Gravity die casting is only for metals that melt at a low heat",
        "Gravity die casting breaks the mould after each casting",
      ],
      "Both use a metal mould again and again. Pressure makes thinner walls possible.",
    ),
    choice(
      rand,
      "A shop needs 50 aluminium covers, and never again. What is wrong with die casting here?",
      [
        "The cost of the die is shared by too few parts",
        "Aluminium can't be die cast at all",
        "The surface would be too rough for a cover",
        "The plunger can't press such a small charge",
      ],
      "A die may cost as much as thousands of castings. For 50 parts a sand mould is much cheaper.",
    ),
  ],
  written: [
    () => ({
      ask: "Aluminium is to be die cast. Which machine do you choose, and why? Describe how it works, with a sketch.",
      guide: [
        [1, "Cold chamber machine"],
        [
          1,
          "Hot aluminium attacks steel. In a hot chamber the gooseneck would be damaged and the metal would take up iron",
        ],
        [
          2,
          "Sketch: ladle, chamber with plunger, fixed and movable die, cavity, ejector pins",
        ],
        [
          2,
          "Die closed and clamped; metal poured by ladle; plunger presses it in; pressure held while it freezes",
        ],
        [1, "Die opens, pins push the casting out, extra metal trimmed"],
      ],
      figure: {
        label:
          "A cold chamber machine with a ladle, the chamber, the plunger, the die and the pins.",
        draw: [
          ...cold(0),
          text(200, 85, "ladle"),
          text(180, 300, "chamber"),
          text(400, 375, "die"),
          text(610, 330, "pins"),
          text(52, 300, "plunger"),
        ],
      },
    }),
    () => ({
      ask: "Compare hot chamber and cold chamber die casting in four points.",
      guide: [
        [1, "Hot: the pump stands in the metal. Cold: the furnace is apart"],
        [1, "Hot: zinc, tin, lead. Cold: aluminium, brass, magnesium"],
        [1, "Hot: fast, up to about 500 shots an hour. Cold: slower"],
        [1, "Hot: 7 to 35 MPa. Cold: 14 to 140 MPa"],
      ],
    }),
  ],
  past: {
    test: ["8992b8e9-459b-4803-9c7e-eb17cc39c447"],
    final: [
      "979a2335-32bf-4b62-bb33-b741500af87f",
      "8f20bf86-8b56-49cf-a1e7-2d56e5d55168",
      "9e14005b-e42b-421c-bd8c-91ade29e64a3",
      "2438e132-8977-4982-a91b-e80761592889",
      "820ec864-81fd-47b3-a304-dd9ca31cc9f1",
      "3728945b-7284-4d08-a2a7-e0f6d231934c",
    ],
  },
};
export default lesson;
