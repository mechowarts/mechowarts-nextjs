import { arrow, circle, path, text } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, melt, oval, rect, tag, type Point } from "./parts";

const grains = [70, 154, 238, 322];
/** Metal that has run up between coarse grains. */
const spikes: Point[] = [
  [30, 330],
  [30, 150],
  ...grains.flatMap((x) =>
    [150, 125, 100, 80, 55, 30].map((angle): Point => [
      Math.round(x + 38 * Math.cos((angle * Math.PI) / 180)),
      Math.round(160 + 38 * Math.sin((angle * Math.PI) / 180)),
    ]),
  ),
  [362, 150],
  [362, 330],
];

const lesson: Lesson = {
  id: "casting-defects",
  course: "ME 2255",
  title: "Casting defects and remedies",
  topics: ["Casting defects and remedies"],
  asked:
    "In three of the last five finals, for 2 to 4 marks: two defects with causes and remedies, or the inspection methods.",
  recap: "write",
  stages: {
    gas: {
      label:
        "Two castings cut open. The first has a few big round blow holes near the top. The second has many tiny pin holes just under the skin.",
      draw: [
        cut(
          [
            rect(40, 110, 260, 190),
            oval(110, 155, 32, 22),
            oval(210, 165, 40, 24),
            oval(150, 215, 18, 14),
          ],
          { part: "blow" },
        ),
        text(170, 345, "blow holes", { part: "blow" }),
        cut([rect(380, 110, 260, 190)], { part: "pin" }),
        path(
          Array.from({ length: 30 }, (_, i) => {
            const x = 394 + ((i * 41) % 232);
            const y = 122 + ((i * 17) % 38);
            return `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z`;
          }).join(""),
          { part: "pin", tone: "action", fill: true },
        ),
        text(510, 345, "pin holes", { part: "pin" }),
        path("M110 100V20M210 100V20", { part: "gas", moves: true }),
        path("M440 100V20M580 100V20", { part: "gas", moves: true }),
        text(340, 50, "gas", { part: "gas", tone: "action" }),
      ],
    },
    cool: {
      label:
        "Left: the metal has stopped before the end of a thin space. Right: two streams have met in the middle, and a line stays between them.",
      draw: [
        path("M20 120H320V200H20", { part: "misrun" }),
        path("M20 121H200C250 126 250 194 200 199H20z", {
          part: "misrun",
          tone: "action",
          fill: true,
        }),
        tag(280, 60, "empty", [282, 80, 282, 158], { part: "misrun" }),
        text(170, 260, "misrun", { part: "misrun" }),
        cut(
          [
            [
              [370, 120],
              [508, 120],
              [516, 140],
              [506, 160],
              [516, 180],
              [508, 200],
              [370, 200],
            ],
            [
              [660, 120],
              [516, 120],
              [524, 140],
              [514, 160],
              [524, 180],
              [516, 200],
              [660, 200],
            ],
          ],
          { part: "shut" },
        ),
        path("M512 118L520 140L510 160L520 180L512 202", {
          part: "shut",
          tone: "action",
        }),
        arrow(385, 85, 480, 85, { part: "shut", tone: "action" }),
        arrow(645, 85, 550, 85, { part: "shut", tone: "action" }),
        text(515, 260, "cold shut", { part: "shut" }),
        text(340, 340, "metal too cold", {
          part: "misrun shut",
          tone: "action",
        }),
      ],
    },
    sand: {
      label:
        "Left: metal has run up between coarse grains of sand and leaves a rough surface. Right: the upper half of a casting sits a little beside the lower half.",
      draw: [
        grains.map((x) => circle(x, 160, 36, [], { part: "grain" })),
        [112, 196, 280].map((x) => circle(x, 90, 36, [], { part: "grain" })),
        melt(spikes, { part: "metal" }),
        text(196, 372, "penetration", { part: "metal grain" }),
        cut([rect(450, 120, 170, 90), rect(480, 210, 170, 90)], {
          part: "shift",
        }),
        path("M425 210H675", { part: "shift", dashed: true, tone: "action" }),
        text(550, 372, "shift", { part: "shift" }),
      ],
    },
    shrink: {
      label:
        "A casting shaped like a T. In the thick corner there is a hole with sharp edges. At the inner corner there is a crack.",
      draw: [
        cut(
          [
            [
              [120, 90],
              [560, 90],
              [560, 180],
              [410, 180],
              [410, 350],
              [280, 350],
              [280, 180],
              [120, 180],
            ],
            [
              [318, 130],
              [336, 118],
              [352, 132],
              [374, 126],
              [366, 152],
              [380, 170],
              [352, 166],
              [340, 190],
              [330, 164],
              [310, 160],
            ],
          ],
          { part: "casting" },
        ),
        tag(200, 40, "shrinkage hole", [232, 60, 330, 142], { part: "hole" }),
        path("M410 180L398 166L402 152L388 140L392 126", {
          part: "tear",
          tone: "action",
        }),
        tag(545, 260, "hot tear", [500, 246, 404, 164], {
          part: "tear",
          tone: "action",
        }),
      ],
    },
    look: {
      head: ["Method", "What it finds"],
      rows: [
        ["Eye, gauge", "shape and size"],
        ["Coloured dye", "open cracks"],
        ["Magnetic powder", "cracks at the skin"],
        ["X-ray, ultrasound", "holes inside"],
        ["Pressure", "leaks"],
      ],
    },
    write: {
      points: [
        "Blow and pin holes: gas. Dry sand, vents, clean melt",
        "Misrun, cold shut: too cold. Pour hotter, better gates",
        "Penetration: coarse, loose sand. Finer sand, ram well",
        "Shrinkage hole: no feed. Riser, chill",
      ],
    },
  },
  scenes: [
    {
      id: "gas",
      title: "Gas in the metal",
      lines: [
        {
          say: "A casting can look perfect and still be useless inside. Most defects have only a few reasons. The first one is gas.",
          cue: "gas",
        },
        {
          say: "Blow holes are big round holes near the top. Steam from damp sand could not get out, because the sand was rammed too hard.",
          cue: "gas:blow",
        },
        {
          say: "Pin holes are tiny, about two millimetres or less, and there are many. Hot metal takes up hydrogen, and lets it go when it freezes.",
          cue: "gas:pin,gas",
        },
        {
          say: "The hydrogen comes from water: damp sand, a wet ladle, wet scrap. So keep all of it dry, clean the melt, and don't overheat it.",
          cue: "gas:pin",
        },
      ],
      stop: {
        question: "Which change makes blow holes less likely?",
        choices: [
          "Harder ramming",
          "More vents in the sand",
          "More water in the sand",
          "Finer grains of sand",
        ],
        answer: 1,
        because:
          "The gas needs a way out. Hard ramming, fine grains and water all make it worse.",
      },
    },
    {
      id: "cool",
      title: "Metal that is too cold",
      lines: [
        {
          say: "Now think of metal that is too cold. In a misrun it freezes before it has filled the whole mould.",
          cue: "cool:misrun",
        },
        {
          say: "In a cold shut, two streams meet, but both already have a skin. They touch without joining. It looks like a crack with round edges.",
          cue: "cool:shut",
        },
        {
          say: "The remedies are the same. Pour hotter and faster, warm the mould, make the gates bigger, and avoid very thin walls.",
          cue: "cool",
        },
      ],
    },
    {
      id: "sand",
      title: "Sand and box",
      lines: [
        {
          say: "Metal penetration is a rough skin of metal and sand. The grains were coarse and loose, so liquid metal ran in between them.",
          cue: "sand:metal,grain",
        },
        {
          say: "Use finer sand, ram it well, put a wash on the mould, and don't pour too hot.",
          cue: "sand:grain",
        },
        {
          say: "Shift is easy to see. The cope did not sit right on the drag. New pins and careful closing cure it.",
          cue: "sand:shift",
        },
      ],
      stop: {
        question:
          "To stop penetration you take finer sand and ram it harder. Which new problem can come?",
        choices: [
          "Shift of the two halves",
          "Cold shuts",
          "Swelling of the mould",
          "Blow holes",
        ],
        answer: 3,
        because:
          "Fine, tight sand lets less gas through. Every remedy has a price, so both have to be in balance.",
      },
    },
    {
      id: "shrink",
      title: "Shrinking goes wrong",
      lines: [
        {
          say: "Freezing metal shrinks. A thick corner freezes last, and if no riser feeds it, a hole with sharp edges stays inside.",
          cue: "shrink:hole,casting",
        },
        {
          say: "A hot tear is a crack. The casting wanted to shrink while it was hot and weak, but a hard core held it.",
          cue: "shrink:tear,casting",
        },
        {
          say: "So place risers and chills well, round the corners, and use sand that gives way.",
          cue: "shrink",
        },
      ],
    },
    {
      id: "look",
      title: "How to find them",
      lines: [
        {
          say: "Inspection is of two kinds. A destructive test cuts or breaks a sample. A non destructive test leaves the casting whole.",
          cue: "look",
        },
        {
          say: "For the surface, use your eyes, a dye that creeps into cracks, or magnetic powder on iron.",
          cue: "look:3",
        },
        {
          say: "For the inside, use X rays or ultrasound. And for leaks, put pressure on the casting.",
          cue: "look:5",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For each defect write three things: what it looks like, the cause, and the remedy. A small sketch earns a mark.",
          cue: "write",
        },
        {
          say: "Gas makes holes. Cold metal makes misruns and cold shuts.",
          cue: "write:2",
        },
        {
          say: "Coarse sand lets metal in. And no feeding leaves a shrinkage hole.",
          cue: "write:4",
        },
      ],
    },
  ],
  practice: (rand) => [
    sort(
      rand,
      "What went wrong in the foundry?",
      {
        "Too much gas": [
          "Tiny holes under the skin of the whole casting",
          "Big round holes near the top",
        ],
        "Metal too cold": [
          "A thin edge is missing",
          "A line where two streams have met",
        ],
        "Poor sand": ["A rough skin of metal and sand grains"],
      },
      "Round holes are gas, missing metal is cold metal, and a rough skin is metal between grains.",
    ),
    choice(
      rand,
      "Where does the gas in pin holes come from?",
      [
        "Hydrogen that the liquid metal took up from moisture",
        "Air that is pressed out of the riser",
        "Oxygen that is left between the sand grains",
        "Smoke from the wood of the pattern",
      ],
      "Hot metal can hold much more hydrogen than cold metal. When it freezes, the gas has to leave and makes small holes.",
    ),
    choice(
      rand,
      "A casting shows a cold shut. What do you change first?",
      [
        "Pour the metal hotter and faster",
        "Add more water to the sand",
        "Make the walls of the part thinner",
        "Ram the sand harder",
      ],
      "The two streams must still be liquid when they meet. Thin walls would cool them even faster.",
    ),
    sort(
      rand,
      "Which test finds it?",
      {
        "Dye test": ["A fine crack that is open to the surface"],
        "X-ray": ["A hole in the middle of a thick wall"],
        "Pressure test": ["A pump body that may leak"],
        Gauge: ["A bore with the wrong size"],
      },
      "Dye only finds what is open to the surface. X-rays look through the metal.",
    ),
    order(
      rand,
      "A cold shut forms. Put the events in order.",
      [
        "Metal of low heat enters through two gates",
        "Each stream gets a thin solid skin",
        "The two streams meet",
        "They freeze side by side without joining",
      ],
      "The skin is the whole problem. Hotter metal would have no skin when the streams meet.",
    ),
  ],
  written: [
    () => ({
      ask: "What are pin holes and metal penetration? Give the causes and the remedies of each.",
      guide: [
        [
          1,
          "Pin holes: many small holes of about 2 mm or less at or under the skin. Cause: hydrogen from damp sand, wet ladles or a too hot melt",
        ],
        [
          1,
          "Remedy: dry sand and ladles, flux and degas the melt, right pouring temperature, more permeable sand",
        ],
        [
          1,
          "Penetration: metal between the grains, a rough skin. Cause: coarse sand, soft ramming, metal too hot",
        ],
        [1, "Remedy: finer sand, better ramming, mould wash, pour less hot"],
      ],
    }),
    () => ({
      ask: "Classify the inspection methods for castings, and say which defect each one finds.",
      guide: [
        [1, "Destructive: cutting a sample, strength and chemical tests"],
        [
          1,
          "Non destructive, surface: eye and gauges, dye penetrant, magnetic powder",
        ],
        [1, "Non destructive, inside: X-ray, ultrasound; pressure for leaks"],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "4b7ca9f7-b2dd-4f05-8957-c22c08b79f4d",
      "de768834-78bb-464c-889d-55b4528edf41",
      "f22b5755-950f-411e-8c97-49252522b036",
    ],
  },
};
export default lesson;
