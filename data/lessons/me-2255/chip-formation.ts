import { arrow, line, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cutting, hatch, melt, turn } from "./parts";

const orthogonal: Draw = [
  cutting([400, 290], 66, 14, 38, { left: 40, right: 640 }),
  arrow(610, 60, 520, 60, { part: "move", tone: "action" }),
  text(530, 160, "tool", { part: "tool" }),
  text(300, 62, "chip", { part: "chip" }),
  text(110, 190, "work", { part: "work" }),
  text(130, 132, "shear plane", { part: "shear", tone: "action" }),
  path("M226 131H262L350 252", { part: "shear", tone: "action" }),
];

/** A single edge with one rake angle, for a row of three. */
const rakes = (x: number, lean: number, name: string): Draw => [
  hatch(
    [
      [
        [x - 95, 215],
        [x - 5, 215],
        [x - 5, 250],
        [x + 95, 250],
        [x + 95, 300],
        [x - 95, 300],
      ],
    ],
    { part: name },
  ),
  path(`M${x - 95} 215H${x - 5}M${x} 250H${x + 95}`, { part: name }),
  path(`M${x} 250V60`, { part: name, dashed: true }),
  path(`M${x + 90} 80H${x + lean * 170}L${x} 250L${x + 90} 232`, {
    part: name,
    tone: "action",
  }),
  text(x, 340, name, { part: name }),
];

/** Three chips side by side. */
const tool = (x: number, part: string) =>
  path(`M${x + 95} 90H${x + 38}L${x} 260L${x + 95} 246`, { part });
const work = (x: number, part: string): Draw => [
  hatch(
    [
      [
        [x - 105, 220],
        [x - 48, 220],
        [x, 260],
        [x + 95, 260],
        [x + 95, 305],
        [x - 105, 305],
      ],
    ],
    { part },
  ),
  path(`M${x - 105} 220H${x - 48}M${x} 260H${x + 95}`, { part }),
];
const chips: Draw = [
  work(110, "continuous"),
  tool(110, "continuous"),
  path(
    "M62 220L82 130Q90 75 55 72Q35 74 38 100M110 260L138 135Q150 35 65 26Q5 34 14 100",
    { part: "continuous", tone: "action" },
  ),
  work(340, "edge"),
  tool(340, "edge"),
  path("M292 220L312 130Q320 70 270 60M340 235L368 135Q380 30 280 18", {
    part: "edge",
  }),
  melt(
    [
      [326, 264],
      [331, 243],
      [345, 228],
      [351, 212],
      [340, 260],
      [336, 268],
    ],
    { part: "edge" },
  ),
  work(570, "broken"),
  tool(570, "broken"),
  path(
    "M522 220L532 186L574 206L570 258zM520 172L540 140L582 160L574 196zM505 122L535 92L572 118L552 146zM470 95L488 62L522 80L508 112z",
    { part: "broken", tone: "action" },
  ),
  text(100, 350, "continuous", { part: "continuous" }),
  text(340, 350, "built-up edge", { part: "edge" }),
  text(572, 350, "broken", { part: "broken" }),
];

const lesson: Lesson = {
  id: "chip-formation",
  course: "ME 2255",
  title: "How a chip forms",
  topics: ["Chip formation and tool design", "Tool geometry"],
  asked:
    "Chips, rake and clearance came in three finals and in five class tests, for 2 to 7 marks.",
  recap: "write",
  stages: {
    cut: {
      label:
        "A tool moves to the left through the surface of the work. In front of its tip the metal shears along a slanted plane, and slides up the face of the tool as a chip.",
      draw: orthogonal,
    },
    angles: {
      label:
        "The tip of a tool. The rake angle lies between the face and a line straight up from the surface. The clearance angle lies between the flank and the new surface.",
      draw: [
        path("M40 220H250M300 290H650", { part: "work" }),
        hatch(
          [
            [
              [40, 220],
              [250, 220],
              [300, 290],
              [650, 290],
              [650, 350],
              [40, 350],
            ],
          ],
          { part: "work" },
        ),
        path("M600 45H375L300 290L600 215", { part: "tool" }),
        path("M300 290V30", { part: "rake", dashed: true }),
        path("M375 45L300 290", { part: "rake", tone: "action" }),
        turn(300, 290, 215, 270, 287, { part: "rake", tone: "action" }),
        text(255, 60, "rake α", {
          part: "rake",
          tone: "action",
          at: "end",
        }),
        text(450, 120, "face", { part: "rake" }),
        line(420, 122, 356, 118, { part: "rake" }),
        path("M300 290L600 215", { part: "clearance", tone: "action" }),
        turn(300, 290, 250, 0, -14, { part: "clearance", tone: "action" }),
        text(560, 385, "clearance γ", { part: "clearance", tone: "action" }),
        line(535, 364, 495, 268, { part: "clearance" }),
        text(500, 210, "flank", { part: "clearance" }),
      ],
    },
    rakes: {
      label:
        "Three tools. With positive rake the face leans away from the chip. With zero rake it stands upright. With negative rake it leans forward.",
      draw: [
        rakes(110, 0.32, "positive"),
        rakes(340, 0, "zero"),
        rakes(570, -0.24, "negative"),
      ],
    },
    chips: {
      label:
        "Three chips: a long smooth ribbon, a ribbon with a lump of metal stuck to the tip of the tool, and a chip in broken pieces.",
      draw: chips,
    },
    causes: {
      head: ["Continuous", "Built-up", "Broken"],
      rows: [
        ["ductile", "ductile", "brittle"],
        ["fast", "slow", "slow"],
        ["fine feed", "coarse", "coarse"],
        ["large rake", "small rake", "small rake"],
        ["oil", "no oil", "friction"],
      ],
    },
    write: {
      points: [
        "Press, shear, slide: layer after layer",
        "Rake: face to normal, can be +, 0, −",
        "Clearance: flank to surface, always +",
        "Continuous: ductile, fast, fine, sharp, oil",
        "Built-up edge: slow, sticky, no oil",
        "Machining: exact, but wastes metal",
      ],
    },
  },
  scenes: [
    {
      id: "cut",
      title: "The tool pushes",
      lines: [
        {
          say: "Does a tool cut metal like a knife cuts bread? No, it pushes. Look at what happens in front of its tip.",
          cue: "cut:tool,move",
        },
        {
          say: "The metal there is pressed together. It first bends a little like a spring, and then it yields.",
          cue: "cut:work,tool",
        },
        {
          say: "It slips along a slanted plane from the tip up to the surface. This is the shear plane.",
          cue: "cut:shear",
        },
        {
          say: "One thin layer slides, then the next one. All these layers together are the chip, and it moves up the face of the tool.",
          cue: "cut:chip,shear",
        },
        {
          say: "Three things are needed for this: a tool harder than the work, a sharp edge with good angles, and a motion between them.",
          cue: "cut:tool,move,work",
        },
      ],
    },
    {
      id: "angles",
      title: "Two angles of the tip",
      lines: [
        {
          say: "The chip slides on the face. The angle between the face and a line straight up from the surface is the rake angle.",
          cue: "angles:rake",
        },
        {
          say: "Below, the flank looks at the new surface. The angle between them is the clearance angle. Without it the tool would rub.",
          cue: "angles:clearance",
        },
        {
          say: "So the clearance is always positive, often five to ten degrees. The rake can be positive, zero, or negative.",
          cue: "rakes",
        },
        {
          say: "Positive rake lets the chip flow easily, with a small force. But the edge is thin and weak. Use it for soft metals.",
          cue: "rakes:positive",
        },
        {
          say: "Negative rake makes a thick, strong edge that needs more force. It is for hard work and hard, brittle tools like carbide.",
          cue: "rakes:negative",
        },
      ],
      stop: {
        question:
          "A carbide tool must cut hard steel with many shocks. Which rake do you choose?",
        choices: [
          "A large positive rake, for a small force",
          "A clearance of zero, for a thick edge",
          "A negative rake, for a strong edge",
          "A zero rake with a negative clearance",
        ],
        answer: 2,
        because:
          "Carbide is brittle. With negative rake the edge is thick and is pressed together, and it does not break off.",
      },
    },
    {
      id: "chips",
      title: "Three kinds of chips",
      lines: [
        {
          say: "Soft, tough metal at high speed gives one long ribbon. This continuous chip leaves a smooth surface and a steady force.",
          cue: "chips:continuous",
        },
        {
          say: "Slowly and without oil, some of the metal welds to the tip. This is the built up edge.",
          cue: "chips:edge",
        },
        {
          say: "It grows, breaks off, and grows again. So the surface gets rough, and it takes bits of the tool along.",
          cue: "chips:edge",
        },
        {
          say: "Only a thin and stable one is good, since it covers the tool. To avoid it, cut faster, use oil, and a larger rake.",
          cue: "causes",
        },
        {
          say: "Brittle metal like cast iron can't slide so far. It cracks, and the chip comes in pieces.",
          cue: "chips:broken",
        },
      ],
      stop: {
        question:
          "A steel bar is rough after turning, and small lumps stick to the tool. What helps?",
        choices: [
          "Cut faster and with coolant",
          "Cut slower and dry",
          "Take a larger feed",
          "Give the tool a negative rake",
        ],
        answer: 0,
        because:
          "The lumps are a built-up edge. Speed and coolant stop the metal from welding to the tip.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the tool, the chip and the shear plane. Then write: press, shear, slide.",
          cue: "write:1",
        },
        {
          say: "Rake lies between face and normal, and clearance between flank and surface. Only the rake can be negative.",
          cue: "write:3",
        },
        {
          say: "Give five factors for each chip: the work, the speed, the feed, the rake, and the oil.",
          cue: "write:5",
        },
        {
          say: "If they ask for pros and cons: machining is exact and smooth, but slow, and it turns metal into waste.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => [
    order(
      rand,
      "How does one chip form? Put it in order.",
      [
        "The tool presses on the metal in front of it",
        "The metal deforms like a spring",
        "It yields along the shear plane",
        "The layer slides up the face of the tool",
        "The next layer begins to shear",
      ],
      "First elastic, then plastic. Slip after slip gives the chip.",
    ),
    sort(
      rand,
      "Which chip do you expect?",
      {
        Continuous: [
          "Aluminium, fast, with oil",
          "Mild steel, fine feed, sharp tool",
        ],
        "Built-up edge": ["Mild steel, slow and dry"],
        Broken: ["Grey cast iron", "Hard bronze, small rake"],
      },
      "Ductile metal flows, brittle metal cracks. Slow and dry cutting makes ductile metal stick to the tip.",
    ),
    sort(
      rand,
      "Rake angle or clearance angle?",
      {
        Rake: [
          "Leads the chip away",
          "Can be negative",
          "Lies at the face of the tool",
        ],
        Clearance: ["Stops the tool from rubbing", "Lies at the flank"],
      },
      "The chip runs over the face, and the new surface passes below the flank.",
    ),
    choice(
      rand,
      rand.of([
        "Why must the clearance angle never be zero?",
        "A tool has a clearance angle of 0°. What happens?",
      ]),
      [
        "The flank rubs on the new surface",
        "The chip can't leave the face",
        "The shear plane disappears",
        "The edge becomes too thin",
      ],
      "The flank would slide on the work. This makes heat, wears the tool, and spoils the surface.",
    ),
    choice(
      rand,
      "The rake angle is made larger. What gets smaller?",
      [
        "The cutting force",
        "The clearance angle",
        "The strength of the work",
        "The depth of cut",
      ],
      "The chip bends less and slides more easily, so less force is needed. The price is a weaker edge.",
    ),
    choice(
      rand,
      "When is a built-up edge useful?",
      [
        "When it is thin and stable, it covers the tool",
        "When it is large, it makes the tool longer",
        "When it breaks off often, it cools the tool",
        "It smooths the surface when it is thick",
      ],
      "A thin layer that stays takes the wear in place of the tool. A large one breaks off and makes the surface rough.",
    ),
  ],
  written: [
    () => ({
      ask: "Explain with a sketch how a chip forms. Which conditions are needed for it?",
      guide: [
        [2, "Sketch: work, tool, chip, shear plane, rake and clearance angle"],
        [
          1,
          "Metal in front of the tip is pressed, first elastic, then plastic",
        ],
        [1, "It shears along the shear plane, layer after layer"],
        [
          1,
          "Tool harder than the work, sharp edge with rake and clearance, motion between them",
        ],
      ],
      figure: {
        label: "A tool that cuts a layer off the work, with the shear plane.",
        draw: orthogonal,
      },
    }),
    () => ({
      ask: "What causes a built-up edge? Give its good and bad sides, and four ways to avoid it.",
      guide: [
        [
          2,
          "Ductile work, low speed, small rake, coarse feed, no oil: chip metal welds to the tip",
        ],
        [1, "Good: a thin stable layer protects the face and gives more rake"],
        [1, "Bad: rough surface, size not exact, tool chips off"],
        [2, "Higher speed, larger rake, finer feed, coolant, smooth tool face"],
      ],
    }),
  ],
  past: {
    test: [
      "e2ac23d4-7fb1-422b-91c3-161720426d68",
      "af03c120-c48d-4678-842d-46f72635908f",
      "cadd2603-27a8-4669-bcec-d93734bf9da9",
      "71fc5abd-6b8d-499f-99e2-5a9767fc2793",
    ],
    final: [
      "85846300-e432-4a38-b241-2159f0e80a47",
      "aae7bd66-e474-4696-a225-1e82e4d6c787",
      "71fc5abd-6b8d-499f-99e2-5a9767fc2793",
      "01c95c63-46e3-4086-adb0-f0e4d23d58c7",
      "520d347f-35cd-435d-a9f0-4c1d3940d2bd",
      "eb3b91a6-f805-48f4-ab9b-8bc6739cd645",
    ],
  },
};
export default lesson;
