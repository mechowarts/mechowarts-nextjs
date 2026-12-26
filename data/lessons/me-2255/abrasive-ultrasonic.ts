import { arrow, box, circle, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, sand, tag } from "./parts";

const jet: Draw = [
  // Gas bottle, filter, gauge
  path("M25 385V260Q25 235 55 232V212H75V232Q105 235 105 260V385z", {
    part: "gas",
  }),
  path("M65 212V180H140", { part: "gas" }),
  box(140, 155, 60, 50, [], { part: "filter" }),
  path("M155 155V205M170 155V205M185 155V205", { part: "filter" }),
  path("M200 180H232M280 180H320", { part: "gauge" }),
  circle(256, 180, 24, [], { part: "gauge" }),
  path("M256 180L268 164", { part: "gauge" }),
  // Mixing chamber with the grains above it
  path("M320 145H430V235H320z", { part: "mixer" }),
  path("M335 60H415L388 120V145H362V120z", { part: "grains" }),
  sand(
    [
      [
        [342, 72],
        [408, 72],
        [388, 118],
        [362, 118],
      ],
    ],
    { part: "grains", tone: "action", gap: 13 },
  ),
  sand(
    [
      [
        [326, 180],
        [424, 180],
        [424, 230],
        [326, 230],
      ],
    ],
    { part: "mixer", tone: "action", gap: 19 },
  ),
  path(
    "M350 235l8 10l-16 10l16 10l-16 10l8 10M400 235l8 10l-16 10l16 10l-16 10l8 10M330 285H420",
    {
      part: "mixer",
    },
  ),
  // Hose and nozzle
  path(
    "M430 182C480 182 520 130 565 150V190M430 198C480 198 520 150 549 160V190",
    {
      part: "nozzle",
    },
  ),
  path("M543 190H571V225L561 250H553L543 225z", { part: "nozzle" }),
  path("M554 254L540 318M557 254V318M560 254L574 318", {
    part: "jet",
    tone: "action",
    dashed: true,
  }),
  cut(
    [
      [
        [470, 320],
        [534, 320],
        [546, 340],
        [568, 340],
        [580, 320],
        [650, 320],
        [650, 385],
        [470, 385],
      ],
    ],
    { part: "work" },
  ),
  text(165, 350, "dry gas", { part: "gas" }),
  text(170, 235, "filter", { part: "filter" }),
  text(255, 130, "gauge", { part: "gauge" }),
  text(480, 80, "grains", { part: "grains", tone: "action" }),
  text(375, 315, "shaken", { part: "mixer" }),
  text(630, 205, "nozzle", { part: "nozzle" }),
  text(630, 285, "jet", { part: "jet", tone: "action" }),
  text(420, 360, "work", { part: "work" }),
];

const ultrasonic: Draw = [
  box(280, 10, 120, 90, [], { part: "transducer" }),
  path(`M296 28H384M296 40H384M296 52H384M296 64H384M296 76H384`, {
    part: "transducer",
  }),
  path("M290 100H390C385 160 362 180 360 215H320C318 180 295 160 290 100z", {
    part: "horn",
  }),
  path("M318 215H362V300H318z", { part: "tool", tone: "action" }),
  arrow(445, 195, 445, 150, { part: "shake", tone: "action" }),
  arrow(445, 185, 445, 235, { part: "shake", tone: "action" }),
  text(560, 180, "20 kHz", { part: "shake", tone: "action" }),
  cut(
    [
      [
        [200, 270],
        [305, 270],
        [305, 322],
        [375, 322],
        [375, 270],
        [490, 270],
        [490, 385],
        [200, 385],
      ],
    ],
    { part: "work" },
  ),
  sand(
    [
      [
        [307, 302],
        [373, 302],
        [373, 322],
        [307, 322],
      ],
    ],
    { part: "slurry", tone: "action", gap: 9 },
  ),
  path("M120 215H230L300 262M120 235H222L290 280", { part: "slurry" }),
  sand(
    [
      [
        [122, 217],
        [226, 217],
        [226, 233],
        [122, 233],
      ],
    ],
    { part: "slurry", tone: "action", gap: 11 },
  ),
  text(110, 185, "water, grains", { part: "slurry", tone: "action" }),
  tag(470, 50, "transducer", [464, 52, 392, 52], {
    part: "transducer",
    at: "start",
  }),
  tag(470, 110, "horn", [464, 112, 380, 125], { part: "horn", at: "start" }),
  tag(560, 240, "tool", [530, 240, 352, 250], { part: "tool", tone: "action" }),
  text(560, 330, "work", { part: "work" }),
];

const lesson: Lesson = {
  id: "abrasive-ultrasonic",
  course: "ME 2255",
  title: "Abrasive jet and ultrasonic machining",
  topics: ["Unconventional Machining Processes"],
  asked:
    "The abrasive jet came in three finals for 4 marks each. Ultrasonic machining came in two finals for 3 marks.",
  recap: "write",
  stages: {
    jet: {
      label:
        "Abrasive jet machining. Dry gas flows from a bottle through a filter and a gauge into a shaken chamber, where grains fall in. The mix flies out of a nozzle and hits the work.",
      draw: jet,
    },
    gap: {
      label:
        "The nozzle close above the work. The jet gets wider on its way, so the hole is wide at the top and narrow at the bottom.",
      draw: [
        path("M280 10V90L318 140H342L380 90V10", { part: "nozzle" }),
        path("M320 145L280 280M340 145L380 280", {
          part: "jet",
          tone: "action",
        }),
        path(
          "M330 160l3 0M322 185l3 0M338 200l3 0M312 220l3 0M345 232l3 0M325 240l3 0M300 262l3 0M356 262l3 0M332 268l3 0",
          { part: "jet", tone: "action", moves: true },
        ),
        cut(
          [
            [
              [90, 280],
              [272, 280],
              [312, 345],
              [348, 345],
              [388, 280],
              [570, 280],
              [570, 385],
              [90, 385],
            ],
          ],
          { part: "work" },
        ),
        path("M390 142H470M400 280H470", { part: "distance" }),
        arrow(450, 195, 450, 146, { part: "distance", tone: "action" }),
        arrow(450, 225, 450, 276, { part: "distance", tone: "action" }),
        text(470, 210, "0.5 to 5 mm", {
          part: "distance",
          tone: "action",
          at: "start",
        }),
        path("M268 262L240 235M282 256L262 220M392 262L415 238", {
          part: "chips",
          dashed: true,
        }),
        text(190, 220, "chips", { part: "chips" }),
        text(140, 60, "nozzle, very hard", { part: "nozzle" }),
      ],
    },
    values: {
      head: ["Abrasive jet", "Usual"],
      rows: [
        ["Gas", "air, N₂, CO₂"],
        ["Grains", "10 to 50 µm"],
        ["Speed", "150 to 300 m/s"],
        ["Nozzle", "carbide, sapphire"],
      ],
    },
    ultrasonic: {
      label:
        "Ultrasonic machining. A transducer shakes, a horn makes the motion larger, and the tool hammers grains in water into the work.",
      draw: ultrasonic,
    },
    compare: {
      head: ["", "Jet", "Ultrasonic"],
      rows: [
        ["Carried by", "dry gas", "water"],
        ["Grains", "fly", "are hammered"],
        ["Good for", "thin, brittle", "holes in glass"],
        ["Weak", "dust, taper", "tool wears"],
        ["Rate", "low", "low"],
      ],
    },
    write: {
      points: [
        "Jet: gas, filter, mixer, nozzle, work",
        "Grains crack brittle work, chip by chip",
        "Limits: slow, taper, dust, soft metal",
        "USM: transducer, horn, tool, slurry",
        "Limits: slow, tool wear, no deep holes",
      ],
    },
  },
  scenes: [
    {
      id: "jet",
      title: "Sand in the wind",
      lines: [
        {
          say: "Sand in a storm makes a car window dull. Abrasive jet machining uses this. Fine hard grains fly against the work.",
          cue: "jet:jet,work",
        },
        {
          say: "A gas carries them, such as air, nitrogen, or carbon dioxide. It must be dry and clean, or the grains stick together.",
          cue: "jet:gas,filter,gauge",
        },
        {
          say: "In the mixing chamber the grains fall into the gas. A shaker keeps them moving, so the mix stays even.",
          cue: "jet:mixer,grains",
        },
        {
          say: "The nozzle turns pressure into speed. The grains come out with up to three hundred metres a second.",
          cue: "jet:nozzle,jet",
        },
        {
          say: "Each grain cracks a tiny chip out of the surface, and the gas blows it away. It also cools, so the work stays cold.",
          cue: "gap:jet,chips,work",
        },
        {
          say: "Never use oxygen. With the hot fine dust it could start a fire.",
          cue: "values",
        },
      ],
    },
    {
      id: "limits",
      title: "What the jet can't do",
      lines: [
        {
          say: "The jet spreads out on its way. So the hole is wider at the top, and the nozzle must stay close.",
          cue: "gap:distance,jet,work",
        },
        {
          say: "Soft metal does not crack. The grains just get stuck in it. The jet is for brittle work: glass, ceramics, silicon.",
          cue: "gap:work,jet",
        },
        {
          say: "It is slow, the nozzle wears, and the dust is bad for your lungs. The grains can't be used twice.",
          cue: "gap:nozzle,chips",
        },
      ],
      stop: {
        question:
          "Someone wants to cut soft copper with an abrasive jet. What goes wrong?",
        choices: [
          "The grains stick in the copper",
          "The copper cracks in pieces",
          "The copper burns in the gas",
          "The nozzle gets blocked by copper",
        ],
        answer: 0,
        because:
          "Copper gives way without cracking. The grains press into it and stay there, so hardly any metal goes away.",
      },
    },
    {
      id: "ultrasonic",
      title: "A hammer with twenty thousand blows",
      lines: [
        {
          say: "Now let the grains swim in water, and hammer on them. This is ultrasonic machining.",
          cue: "ultrasonic:slurry,tool",
        },
        {
          say: "A transducer turns electricity into vibration, about twenty thousand times a second. You can't hear it any more.",
          cue: "ultrasonic:transducer,shake",
        },
        {
          say: "The motion is very small. The horn gets thinner towards its end, and this makes the motion larger.",
          cue: "ultrasonic:horn,shake",
        },
        {
          say: "The tool drives the grains into the brittle work. Each blow breaks out a bit, and the hole gets the shape of the tool.",
          cue: "ultrasonic:tool,slurry,work",
        },
        {
          say: "The tool itself is tough and rather soft, like mild steel. A brittle tool would crack too.",
          cue: "ultrasonic:tool",
        },
      ],
      stop: {
        question: "What is the job of the horn?",
        choices: [
          "It cools the tool",
          "It mixes grains and water",
          "It makes the vibration larger",
          "It turns the tool",
        ],
        answer: 2,
        because:
          "The transducer moves only a few thousandths of a millimetre. In the thinner end of the horn the motion grows.",
      },
    },
    {
      id: "uses",
      title: "Where it fits",
      lines: [
        {
          say: "Use it for holes and slots in glass, ceramics, carbide and gems. The holes may have any shape.",
          cue: "ultrasonic:work,tool",
        },
        {
          say: "Its limits: it is slow, the tool wears, deep holes fail because fresh grains can't get in, and soft metal does not chip.",
          cue: "compare",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the jet as a chain, from the gas to the work, and name each box.",
          cue: "write:1",
        },
        {
          say: "Then the principle: grains hit, brittle work cracks, gas carries the chips away.",
          cue: "write:2",
        },
        {
          say: "For ultrasonic, name the chain again: transducer, horn, tool, slurry.",
          cue: "write:4",
        },
        {
          say: "Learn the limits well, since three finals asked for them.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    order(
      rand,
      "The way of the gas in abrasive jet machining. Put it in order.",
      [
        "Gas bottle or compressor",
        "Filter and drier",
        "Pressure regulator",
        "Mixing chamber with grains",
        "Nozzle",
      ],
      "First clean and dry, then set the pressure, then add the grains just before the nozzle.",
    ),
    sort(
      rand,
      "Abrasive jet or ultrasonic?",
      {
        "Abrasive jet": [
          "Dry gas carries the grains",
          "The hole gets wide at the top",
          "Dust has to be sucked away",
        ],
        Ultrasonic: [
          "A tool gives the hole its shape",
          "A horn makes the motion larger",
        ],
      },
      "The jet throws the grains, and the ultrasonic tool hammers them in.",
    ),
    choice(
      rand,
      rand.of([
        "For which work are both processes good?",
        "Which work chips easily under hard grains?",
      ]),
      ["Glass", "Lead", "Copper", "Mild steel"],
      "Both crack tiny pieces out of the surface. This works only with brittle material.",
    ),
    choice(
      rand,
      "The nozzle is moved from 1 mm to 20 mm above the work. What happens?",
      [
        "The cut gets wide and unclear",
        "The cut gets narrow and deep",
        "The grains fly faster",
        "The nozzle wears faster",
      ],
      "The jet spreads, and the grains lose speed in the air.",
    ),
    choice(
      rand,
      "Why do deep holes take so long in ultrasonic machining?",
      [
        "Fresh grains hardly reach the bottom",
        "The work gets harder with depth",
        "The frequency falls with depth",
        "The water starts to boil",
      ],
      "Used grains and chips stay in the narrow gap. Without new grains the tool only presses.",
    ),
    choice(
      rand,
      "Which gas must never be used for the abrasive jet?",
      ["Oxygen", "Nitrogen", "Carbon dioxide", "Dry air"],
      "Oxygen and hot fine particles can start a fire.",
    ),
  ],
  written: [
    () => ({
      ask: "Explain abrasive jet machining with a diagram, and give four limits.",
      guide: [
        [
          2,
          "Diagram: gas, filter, regulator, mixing chamber with grains and shaker, nozzle, work",
        ],
        [
          1,
          "Grains of 10 to 50 µm fly with 150 to 300 m/s and crack chips out of brittle work; the gas carries them away and cools",
        ],
        [
          2,
          "Limits: low rate, taper of the hole, grains stick in soft metal, dust, nozzle wear",
        ],
      ],
      figure: { label: "Abrasive jet machining.", draw: jet },
    }),
    () => ({
      ask: "Explain ultrasonic machining with a sketch. Give three limits and three applications.",
      guide: [
        [1, "Sketch: transducer, horn, tool, slurry, work"],
        [
          1,
          "About 20 kHz with a small amplitude; the tool hammers grains in water into brittle work",
        ],
        [1, "Limits: low rate, tool wear, no deep holes, no soft metal"],
        [
          1,
          "Uses: holes in glass and ceramics, dies of carbide, slots in silicon and gems",
        ],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "12fc7d8e-50ad-4675-82d5-1dfc0dfd52f2",
      "e56d27c6-8b6c-4b74-a5db-c63b7b2f16d2",
      "52478520-dc53-4f35-864d-959227770ef4",
    ],
  },
};
export default lesson;
