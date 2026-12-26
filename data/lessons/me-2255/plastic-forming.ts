import { arrow, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, melt, rect, tag, type Point } from "./parts";

/** A hot mould from the side, open with its charge, or closed on the part. */
const press = (x: number, shut: boolean, part: string): Draw => {
  const down = shut ? 118 : 0;
  return [
    cut(
      [
        [
          [x + 20, 62 + down],
          [x + 280, 62 + down],
          [x + 280, 112 + down],
          [x + 210, 112 + down],
          [x + 210, 190 + down],
          [x + 90, 190 + down],
          [x + 90, 112 + down],
          [x + 20, 112 + down],
        ],
      ],
      { part },
    ),
    cut(
      [
        [
          [x + 20, 232],
          [x + 74, 232],
          [x + 74, 324],
          [x + 226, 324],
          [x + 226, 232],
          [x + 280, 232],
          [x + 280, 375],
          [x + 20, 375],
        ],
      ],
      { part, back: true },
    ),
    shut
      ? melt(
          [
            [x + 74, 232],
            [x + 90, 232],
            [x + 90, 308],
            [x + 210, 308],
            [x + 210, 232],
            [x + 226, 232],
            [x + 226, 324],
            [x + 74, 324],
          ],
          { part: `${part}-plastic` },
        )
      : melt(
          [
            [x + 95, 324],
            [x + 110, 284],
            [x + 150, 274],
            [x + 190, 284],
            [x + 205, 324],
          ],
          { part: `${part}-plastic` },
        ),
  ];
};

const compression: Draw = [
  press(0, false, "open"),
  press(350, true, "shut"),
  tag(150, 24, "hot mould", [150, 40, 150, 90], { part: "open" }),
  text(150, 250, "charge", { part: "open-plastic", tone: "action" }),
  arrow(500, 70, 500, 170, { part: "shut", tone: "action" }),
  text(560, 110, "force", { part: "shut", tone: "action" }),
  text(500, 402, "part", { part: "shut-plastic", tone: "action" }),
];

/** The pot with the plunger above, two cavities below. */
const pot = (x: number, pushed: boolean, part: string): Draw => {
  const at = pushed ? 142 : 74;
  return [
    path(`M${x + 122} 10V${at}H${x + 208}V10`, { part }),
    cut(
      [
        [
          [x + 20, 80],
          [x + 120, 80],
          [x + 120, 158],
          [x + 159, 158],
          [x + 159, 205],
          [x + 20, 205],
        ],
        [
          [x + 310, 80],
          [x + 210, 80],
          [x + 210, 158],
          [x + 171, 158],
          [x + 171, 205],
          [x + 310, 205],
        ],
      ],
      { part },
    ),
    cut(
      [
        [
          [x + 20, 205],
          [x + 45, 205],
          [x + 45, 265],
          [x + 115, 265],
          [x + 115, 219],
          [x + 215, 219],
          [x + 215, 265],
          [x + 285, 265],
          [x + 285, 205],
          [x + 310, 205],
          [x + 310, 330],
          [x + 20, 330],
        ],
      ],
      { part, back: true },
    ),
    pushed
      ? melt(
          [
            [x + 122, 144],
            [x + 208, 144],
            [x + 208, 158],
            [x + 171, 158],
            [x + 171, 205],
            [x + 285, 205],
            [x + 285, 265],
            [x + 215, 265],
            [x + 215, 219],
            [x + 115, 219],
            [x + 115, 265],
            [x + 45, 265],
            [x + 45, 205],
            [x + 159, 205],
            [x + 159, 158],
            [x + 122, 158],
          ],
          { part: `${part}-plastic` },
        )
      : melt(
          [
            [x + 122, 92],
            [x + 208, 92],
            [x + 208, 158],
            [x + 122, 158],
          ],
          { part: `${part}-plastic` },
        ),
  ];
};
const transfer: Draw = [
  pot(0, false, "before"),
  pot(345, true, "after"),
  text(60, 50, "pot", { part: "before" }),
  text(165, 365, "plastic gets soft", { part: "before" }),
  arrow(575, 10, 575, 62, { part: "after", tone: "action" }),
  text(510, 365, "it fills the mould", { part: "after" }),
];

/** One half of a bottle mould. `way` is -1 on the left and 1 on the right. */
const half = (x: number, way: number, gap: number): Point[] =>
  (
    [
      [0, 345],
      [0, 325],
      [48, 325],
      [48, 170],
      [15, 135],
      [15, 95],
      [88, 95],
      [88, 345],
    ] as Point[]
  ).map(([dx, y]): Point => [x + way * (dx + gap), y]);
const bottle = (x: number, part: string): Draw =>
  path(
    `M${x - 12} 80V137L${x - 45} 172V322H${x + 45}V172L${x + 12} 137V80H${x + 5}V140L${x + 38} 175V315H${x - 38}V175L${x - 5} 140V80z`,
    { part, tone: "action", fill: true },
  );
const blow: Draw = [
  cut([half(125, -1, 26)], { part: "tube" }),
  cut([half(125, 1, 26)], { part: "tube", back: true }),
  path("M113 40H119V352H113zM131 40H137V352H131z", {
    part: "tube",
    tone: "action",
    fill: true,
  }),
  text(125, 385, "soft tube", { part: "tube" }),
  cut([half(365, -1, 0)], { part: "air" }),
  cut([half(365, 1, 0)], { part: "air", back: true }),
  bottle(365, "air"),
  arrow(365, 10, 365, 70, { part: "air", tone: "action" }),
  arrow(365, 245, 330, 245, { part: "air", tone: "action" }),
  arrow(365, 245, 400, 245, { part: "air", tone: "action" }),
  text(400, 40, "air", { part: "air", tone: "action", at: "start" }),
  text(365, 385, "it is blown up", { part: "air" }),
  bottle(590, "bottle"),
  text(590, 385, "bottle", { part: "bottle" }),
];

/** A mould with small holes, and a chamber below it that is pumped empty. */
const tray = (x: number, part: string): Draw => [
  cut(
    [
      [
        [x + 15, 215],
        [x + 60, 215],
        [x + 80, 300],
        [x + 230, 300],
        [x + 250, 215],
        [x + 295, 215],
        [x + 295, 370],
        [x + 15, 370],
      ],
      rect(x + 60, 325, 190, 24),
    ],
    { part },
  ),
  path([92, 135, 175, 218].map((dx) => `M${x + dx} 300V325`).join(""), {
    part,
  }),
];
const vacuum: Draw = [
  tray(0, "heat"),
  melt(rect(15, 200, 280, 13), { part: "heat-plastic" }),
  path("M50 70h20l10 -16l20 32l20 -32l20 32l20 -32l20 32l20 -32l10 16h30", {
    part: "heat",
    tone: "action",
  }),
  arrow(110, 105, 110, 180, { part: "heat", tone: "action" }),
  arrow(190, 105, 190, 180, { part: "heat", tone: "action" }),
  text(155, 25, "heater", { part: "heat" }),
  text(155, 400, "sheet gets soft", { part: "heat" }),
  tray(350, "suck"),
  path(
    "M365 200H416L436 288H574L594 200H645V213H604L584 300H426L406 213H365z",
    { part: "suck-plastic", tone: "action", fill: true },
  ),
  arrow(600, 337, 672, 337, { part: "suck", tone: "action" }),
  arrow(505, 110, 505, 250, { part: "suck" }),
  text(505, 80, "air presses", { part: "suck" }),
  text(505, 400, "air is sucked out", { part: "suck" }),
];

const lesson: Lesson = {
  id: "plastic-forming",
  course: "ME 2255",
  title: "Compression, transfer, blow and vacuum forming",
  topics: [
    "Compression molding",
    "Transfer molding",
    "Blow molding",
    "Vacuum forming",
  ],
  asked:
    "One of these four processes came in each of the five finals from 2019 to 2023, for 4 to 6 marks.",
  recap: "write",
  stages: {
    compression: {
      label:
        "Compression moulding. Left, the hot mould is open and a lump of plastic lies in it. Right, the upper half presses down, and the plastic fills the space.",
      draw: compression,
    },
    judge: {
      head: ["Compression: good", "Bad"],
      rows: [
        ["cheap, simple mould", "slow, it must cure"],
        ["almost no waste", "edge to cut off"],
        ["large, strong parts", "no fine shapes"],
      ],
    },
    transfer: {
      label:
        "Transfer moulding. Left, the plastic gets soft in a pot over the closed mould. Right, a plunger pushes it through a narrow channel into two cavities.",
      draw: transfer,
    },
    blow: {
      label:
        "Blow moulding in three steps: a soft tube hangs between two halves of a mould, the mould closes and air blows the tube against its wall, and the bottle comes out.",
      draw: blow,
    },
    vacuum: {
      label:
        "Vacuum forming. Left, a heater makes a plastic sheet soft. Right, the air below it is sucked out through small holes, and the sheet lies on the mould.",
      draw: vacuum,
    },
    choose: {
      head: ["Part", "Process"],
      rows: [
        ["pan handle, switch", "compression"],
        ["plug with metal pins", "transfer"],
        ["bottle, fuel tank", "blow"],
        ["tray, cover, bath", "vacuum"],
      ],
    },
    write: {
      points: [
        "Compression: hot mould, press, cure",
        "Transfer: pot, plunger, closed mould",
        "Blow: tube, close, air, cool",
        "Vacuum: heat the sheet, suck, cool, trim",
        "Name the material and the limits",
      ],
    },
  },
  scenes: [
    {
      id: "compression",
      title: "Press it in a hot mould",
      lines: [
        {
          say: "A pan handle must not melt, so it is a thermoset. Put a measured lump of it into a hot, open mould.",
          cue: "compression:open,open-plastic",
        },
        {
          say: "Close the mould with great force. The lump gets soft and fills the space. After some minutes the heat has cured it.",
          cue: "compression:shut,shut-plastic",
        },
        {
          say: "You can take it out while it is still hot, since a cured thermoset does not get soft again.",
          cue: "compression:shut-plastic",
        },
        {
          say: "With a thermoplastic it also works. But then you have to cool the mould each time before you open it, and that is slow.",
          cue: "compression:shut,shut-plastic",
        },
        {
          say: "The mould is simple and cheap, and there is hardly any waste. Only the thin edge has to be cut off.",
          cue: "judge",
        },
      ],
      stop: {
        question:
          "A hot mould opens, and the part keeps its shape. What is the material?",
        choices: [
          "A thermoplastic, it is still liquid",
          "A thermoset, the heat has cured it",
          "A thermoplastic, the heat has cured it",
          "Any plastic does this",
        ],
        answer: 1,
        because:
          "Curing ties the chains together, so heat can't soften the part. A thermoplastic must cool down in the mould first.",
      },
    },
    {
      id: "transfer",
      title: "Soften it first",
      lines: [
        {
          say: "Now a plug with thin metal pins inside. A hard lump would bend them when the mould closes.",
          cue: "compression:open,open-plastic",
        },
        {
          say: "So the mould is closed first. The plastic gets soft in a pot above it.",
          cue: "transfer:before,before-plastic",
        },
        {
          say: "Then a plunger pushes it through a narrow channel into the cavities. It flows gently around the pins, and cures there.",
          cue: "transfer:after,after-plastic",
        },
        {
          say: "This is transfer moulding. What stays in the pot and in the channel is cured too, so it is waste.",
          cue: "transfer:after-plastic",
        },
      ],
    },
    {
      id: "blow",
      title: "Blow it like a balloon",
      lines: [
        {
          say: "A bottle is wide inside, but its neck is narrow. No core could ever be pulled out of it. So use air for the core.",
          cue: "blow:bottle",
        },
        {
          say: "Press a soft tube of thermoplastic between the two halves of a mould. This tube is called the parison.",
          cue: "blow:tube",
        },
        {
          say: "The mould closes and pinches the lower end. Air blows the tube up, until it lies on the cold wall and gets hard.",
          cue: "blow:air",
        },
      ],
      stop: {
        question:
          "Why can't injection moulding make a closed bottle in one piece?",
        choices: [
          "The plastic would be too hot",
          "The pressure would be too low",
          "Bottles need a thermoset",
          "The core could not come out of the neck",
        ],
        answer: 3,
        because:
          "The inside is wider than the neck. Air makes the hollow, and it leaves without any trouble.",
      },
    },
    {
      id: "vacuum",
      title: "Let the air do the work",
      lines: [
        {
          say: "A large tray needs no thick walls. Start with a flat sheet. Clamp it over the mould, and heat it until it is soft.",
          cue: "vacuum:heat,heat-plastic",
        },
        {
          say: "Suck the air out through small holes in the mould. Now the air above presses the sheet down on the mould.",
          cue: "vacuum:suck,suck-plastic",
        },
        {
          say: "It is cheap, also for very large parts. But the corners get thin, the rim is waste, and only open shapes are possible.",
          cue: "vacuum:suck-plastic",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "If they give you a part, choose the process first, and say why.",
          cue: "choose",
        },
        {
          say: "Then draw two pictures, before and after, and write the steps below.",
          cue: "write:2",
        },
        {
          say: "Say which plastic fits. Thermosets are for the first two, and thermoplastics are for bottles and sheets.",
          cue: "write:4",
        },
        {
          say: "End with the limits and the uses. They are often asked together.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    sort(
      rand,
      "Choose the process for each part.",
      {
        Blow: ["A shampoo bottle", "A water canister"],
        Vacuum: ["The liner of a fridge door"],
        Compression: ["The handle of a pan"],
        Transfer: ["A plug with thin metal pins inside"],
      },
      "Hollow: blow. Large and thin: vacuum. Simple thermoset: compression. Thermoset with fine metal inside: transfer.",
    ),
    order(
      rand,
      "A bottle is blown. Put the steps in order.",
      [
        "A soft tube hangs between the halves",
        "The mould closes and pinches the tube",
        "Air presses the tube against the wall",
        "The bottle cools and gets hard",
        "The mould opens",
      ],
      "Closing also seals the lower end. Otherwise the air would escape.",
    ),
    order(
      rand,
      "Vacuum forming, step by step.",
      [
        "Clamp the sheet over the mould",
        "Heat the sheet until it is soft",
        "Suck out the air below it",
        "Let the part cool on the mould",
        "Cut off the rim",
      ],
      "The clamp has to be tight, or air gets in from the side.",
    ),
    choice(
      rand,
      "Where is a vacuum formed tray the thinnest?",
      [
        "In the deep corners",
        "At the clamped rim",
        "In the middle of the top edge",
        "It is equally thick everywhere",
      ],
      "The sheet reaches the corners last, and is stretched most there.",
    ),
    choice(
      rand,
      "What is the main gain of transfer moulding over compression moulding?",
      [
        "The plastic is soft when it meets thin inserts",
        "There is no waste at all",
        "The mould can stay cold",
        "It needs no force",
      ],
      "Soft plastic flows around pins and fine shapes. The price is the waste in the pot and the channel.",
    ),
    choice(
      rand,
      rand.of([
        "Which material can be vacuum formed?",
        "From which material is a bottle blown?",
      ]),
      ["A thermoplastic", "A thermoset", "Bakelite", "A cured epoxy"],
      "It has to get soft by heat and hard by cooling. A cured thermoset never gets soft.",
    ),
  ],
  written: [
    () => ({
      ask: "A canister for 5 litres of oil is needed in large numbers. Choose a process, give the reason, and describe it with sketches.",
      guide: [
        [1, "Blow moulding of a thermoplastic such as polyethylene"],
        [1, "Hollow with a narrow neck: a core could not be pulled out"],
        [
          2,
          "Soft tube between the halves, mould closes, air blows it up, cooling, opening, cutting the rest",
        ],
        [1, "Sketches: tube, blowing, finished part"],
      ],
      figure: { label: "Blow moulding in three steps.", draw: blow },
    }),
    () => ({
      ask: "Describe vacuum forming with a sketch. Give three limits and three uses.",
      guide: [
        [
          2,
          "Sheet clamped, heated, air sucked out through holes, cooled, trimmed",
        ],
        [1, "Sketch: heater, sheet, mould with holes, vacuum"],
        [
          1,
          "Limits: uneven thickness, waste at the rim, only open and thin shapes, only thermoplastics",
        ],
        [1, "Uses: trays, covers, fridge liners, packages"],
      ],
      figure: { label: "Vacuum forming before and after.", draw: vacuum },
    }),
  ],
  past: {
    test: [],
    final: [
      "8c841d28-e740-47bc-baea-22f23327acdd",
      "b935b94b-a16f-44bc-a0b9-f73888d5fb58",
      "0d3e2476-fa68-4d09-b1c3-57bb17c9c9fd",
      "acc1ec5b-7146-4e5e-b578-fbef02381874",
      "21406e8d-8a48-448a-8b0f-08f710a34978",
      "1329479f-16cb-4cb2-8feb-978ff3386f8f",
    ],
  },
};
export default lesson;
