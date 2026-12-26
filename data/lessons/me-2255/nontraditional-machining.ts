import { arrow, box, circle, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, liquid, melt, tag } from "./parts";

const edm: Draw = [
  path("M190 170V392H610V170", { part: "liquid" }),
  liquid(190, 205, 140, 95, { part: "liquid" }),
  liquid(430, 205, 180, 95, { part: "liquid" }),
  cut(
    [
      [
        [250, 306],
        [326, 306],
        [326, 336],
        [434, 336],
        [434, 306],
        [510, 306],
        [510, 376],
        [250, 376],
      ],
    ],
    { part: "work" },
  ),
  cut(
    [
      [
        [340, 60],
        [420, 60],
        [420, 322],
        [340, 322],
      ],
    ],
    { part: "tool", back: true },
  ),
  path("M362 322l-5 5l8 3l-5 6M400 322l5 5l-8 3l5 6M328 316l5 4l3 -4l4 3", {
    part: "spark",
    tone: "action",
  }),
  arrow(380, 48, 380, 4, { part: "servo", tone: "action" }),
  arrow(400, 4, 400, 48, { part: "servo", tone: "action" }),
  text(500, 28, "servo feed", { part: "servo", tone: "action" }),
  box(30, 170, 110, 120, ["pulses"], { part: "source" }),
  path("M85 170V95H336", { part: "source" }),
  path("M85 290V350H246", { part: "source" }),
  text(110, 70, "−", { part: "source", tone: "action" }),
  text(110, 380, "+", { part: "source", tone: "action" }),
  text(480, 120, "tool", { part: "tool" }),
  text(560, 340, "work", { part: "work" }),
  text(540, 182, "oil", { part: "liquid" }),
];

const lesson: Lesson = {
  id: "nontraditional-machining",
  course: "ME 2255",
  title: "Machining without a cutting edge",
  topics: ["Unconventional Machining Processes"],
  asked:
    "Why these processes are needed came in five questions of four finals, and spark machining came in two finals for 3 or 4 marks.",
  recap: "write",
  stages: {
    limits: {
      label:
        "A normal tool presses on a thin wall. The wall bends away. Next to it, a hole with sharp corners that no turning tool can make.",
      draw: [
        cut(
          [
            [
              [40, 330],
              [270, 330],
              [270, 380],
              [40, 380],
            ],
          ],
          { part: "thin" },
        ),
        path(
          "M170 330C170 250 158 180 130 110M184 330C184 250 172 176 143 104M130 110L143 104",
          {
            part: "thin",
          },
        ),
        path("M190 330V100", { part: "thin", dashed: true }),
        path("M232 120L156 134L166 158L232 170z", {
          part: "force",
          tone: "action",
          fill: true,
        }),
        arrow(300, 146, 244, 146, { part: "force", tone: "action" }),
        text(105, 60, "it bends", { part: "thin" }),
        text(290, 105, "force", { part: "force", tone: "action" }),
        path("M400 110H640V350H400z", { part: "shape" }),
        path("M460 170H500V210H540V170H580V290H540V250H500V290H460z", {
          part: "shape",
          tone: "action",
        }),
        text(520, 60, "sharp corners", { part: "shape" }),
      ],
    },
    compare: {
      head: ["", "Usual", "New"],
      rows: [
        ["Removes by", "shear", "melt, erode"],
        ["Tool", "hard, sharp", "may be soft"],
        ["Force", "large", "tiny"],
        ["Hard work", "difficult", "no problem"],
        ["Speed", "fast", "slow"],
      ],
    },
    classes: {
      head: ["Energy", "Processes"],
      rows: [
        ["Mechanical", "abrasive jet, ultrasonic"],
        ["Electrochemical", "ECM"],
        ["Thermal", "EDM, laser beam"],
        ["Chemical", "etching"],
      ],
    },
    edm: {
      label:
        "Spark machining. A tool hangs in a tank with oil, close above the work. A source gives pulses, minus on the tool and plus on the work. Sparks jump over the small gap, and a servo feeds the tool.",
      draw: edm,
    },
    spark: {
      label:
        "The gap between tool and work, much enlarged. A spark jumps from the tool to the work and melts a small crater. Small balls of metal are washed away.",
      draw: [
        cut(
          [
            [
              [120, 20],
              [560, 20],
              [560, 120],
              [120, 120],
            ],
          ],
          { part: "tool", back: true, gap: 30 },
        ),
        cut(
          [
            [
              [120, 250],
              [235, 250],
              [250, 268],
              [280, 280],
              [310, 268],
              [325, 250],
              [560, 250],
              [560, 370],
              [120, 370],
            ],
          ],
          { part: "work", gap: 30 },
        ),
        path("M280 122L262 160L294 182L268 214L280 250", {
          part: "spark",
          tone: "action",
        }),
        melt(
          [
            [235, 250],
            [325, 250],
            [310, 268],
            [280, 280],
            [250, 268],
          ],
          { part: "melt" },
        ),
        [
          [400, 215],
          [440, 180],
          [470, 226],
          [520, 196],
        ].map(([x, y]) => circle(x, y, 6, [], { part: "wash" })),
        arrow(380, 150, 530, 150, { part: "wash", tone: "action" }),
        text(600, 70, "−", { part: "tool", tone: "action" }),
        text(600, 310, "+", { part: "work", tone: "action" }),
        text(195, 180, "spark", { part: "spark", tone: "action" }),
        text(620, 190, "oil", { part: "wash" }),
        tag(280, 398, "crater", [280, 382, 280, 268], { part: "melt" }),
      ],
    },
    steps: {
      steps: [
        "Tool and work lie in oil, a gap apart",
        "A pulse breaks through the oil",
        "The spark melts a tiny crater",
        "The pulse ends, the vapour collapses",
        "Fresh oil washes the metal away",
        "The servo keeps the gap constant",
      ],
    },
    choose: {
      points: [
        "Work: does it conduct? Is it brittle?",
        "Shape: hole, slot, deep, thin",
        "Finish and tolerance",
        "Speed and cost",
      ],
    },
    write: {
      points: [
        "No sharp tool, tool may be softer",
        "Why: hard work, thin parts, odd shapes",
        "By energy: grains, current, heat, acid",
        "EDM: pulses, oil, sparks, servo gap",
        "EDM only for work that conducts",
      ],
    },
  },
  scenes: [
    {
      id: "why",
      title: "When a normal tool gives up",
      lines: [
        {
          say: "A cutting tool must be harder than the work. But a jet engine needs alloys that are nearly as hard as the tool.",
          cue: "limits:force",
        },
        {
          say: "It also pushes with a large force. A thin wall bends away, so its size is never right.",
          cue: "limits:thin,force",
        },
        {
          say: "And a turning tool can't make a hole with sharp corners. For such cases we need other kinds of energy.",
          cue: "limits:shape",
        },
        {
          say: "The new processes melt, dissolve or erode the metal. The tool may be softer than the work, and it hardly touches it.",
          cue: "compare:4",
        },
        {
          say: "The price is time and energy. They are slow, so use them only where a normal tool fails.",
          cue: "compare",
        },
      ],
      stop: {
        question: "Which part is a good reason for a new process?",
        choices: [
          "A square hole in a hardened steel die",
          "A thousand bolts of mild steel",
          "A long shaft of aluminium",
          "A flat face on a cast iron block",
        ],
        answer: 0,
        because:
          "Hard steel and sharp inner corners are both difficult for a normal tool. The other parts are quick and cheap on usual machines.",
      },
    },
    {
      id: "classes",
      title: "Four kinds of energy",
      lines: [
        {
          say: "We sort them by the energy that they use. Particles hit the work, a current dissolves it, heat melts it, or an acid eats it.",
          cue: "classes",
        },
      ],
    },
    {
      id: "edm",
      title: "Machining with sparks",
      lines: [
        {
          say: "The best known one is electrical discharge machining. Tool and work hang in oil, and never touch.",
          cue: "edm:tool,work,liquid",
          text: "The best known one is electrical discharge machining, EDM. Tool and work hang in oil, and never touch.",
        },
        {
          say: "A source gives short pulses, minus on the tool, plus on the work. The oil is an insulator, until the voltage breaks through.",
          cue: "edm:source,spark",
        },
        {
          say: "Then a spark jumps over the gap. It is so hot that it melts and boils a tiny crater out of the work.",
          cue: "spark:spark,melt",
        },
        {
          say: "The pulse ends, and fresh oil washes the small balls away. This happens thousands of times in a second.",
          cue: "spark:wash,work",
        },
        {
          say: "So the shape of the tool sinks into the work. A servo follows and keeps the gap constant, a few hundredths of a millimetre.",
          cue: "edm:servo,tool,work",
        },
        {
          say: "Hardness does not matter here. But the work must conduct, so glass and plastic are out.",
          cue: "steps",
        },
      ],
      stop: {
        question: "Why are tool and work under oil?",
        choices: [
          "The oil makes the tool harder",
          "The oil dissolves the work",
          "It insulates until the spark, then cools and washes",
          "It conducts the current to the work",
        ],
        answer: 2,
        because:
          "Without an insulator the current would flow all the time. After the spark, the liquid cools the spot and carries the metal away.",
      },
    },
    {
      id: "choose",
      title: "How to choose",
      lines: [
        {
          say: "Look at the work first. Only a conductor fits spark machining. Brittle glass fits abrasive grains.",
          cue: "choose:1",
        },
        {
          say: "Then ask for the shape, the finish, the speed, and the cost.",
          cue: "choose:4",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "The definition: material goes away without a sharp tool, by another kind of energy.",
          cue: "write:1",
        },
        {
          say: "Give the reasons as limits of the normal tool: hard work, thin parts, difficult shapes.",
          cue: "write:2",
        },
        {
          say: "Sort the processes by energy, with one or two names for each.",
          cue: "write:3",
        },
        {
          say: "For spark machining draw tank, tool, work, source and servo. Say that the work must conduct.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    sort(
      rand,
      "Which energy does the process use?",
      {
        Mechanical: ["Abrasive jet", "Ultrasonic"],
        Thermal: ["Electrical discharge", "Laser beam"],
        Electrochemical: ["ECM"],
        Chemical: ["Etching with acid"],
      },
      "Grains hit, heat melts, current dissolves, acid eats.",
    ),
    order(
      rand,
      "One spark in EDM. Put it in order.",
      [
        "The voltage rises over the gap",
        "The oil breaks down and a spark jumps",
        "A small spot of the work melts",
        "The pulse stops",
        "Fresh oil washes the metal away",
      ],
      "The pause between two pulses is needed, so that the oil can insulate again.",
    ),
    choice(
      rand,
      "Which work can't be machined with sparks?",
      ["Glass", "Hardened steel", "Tungsten carbide", "Titanium"],
      "Glass does not conduct, so no spark can jump to it. Hardness does not matter.",
    ),
    choice(
      rand,
      "The tool in EDM is made of copper. The die is of hard steel. Why does it work?",
      [
        "Sparks remove the metal without any touch",
        "Copper gets harder in oil",
        "The oil softens the steel",
        "The tool turns very fast",
      ],
      "Tool and work never touch. The copper wears a little too, but much less than the steel.",
    ),
    choice(
      rand,
      "The servo of an EDM machine fails and the tool stands still. What happens?",
      [
        "The gap grows and the sparks stop",
        "The tool melts at once",
        "The hole gets deeper and deeper",
        "The oil begins to burn",
      ],
      "The work goes away under the tool. When the gap is too wide, the voltage can't break through any more.",
    ),
    sort(
      rand,
      "Usual machining or a new process?",
      {
        Usual: ["Turning 500 steel shafts", "A 10 mm hole in mild steel"],
        New: [
          "A tiny hole in a hard turbine blade",
          "A star shaped hole in a hardened die",
        ],
      },
      "New processes are slow and need much energy. They pay off for hard material and difficult shapes.",
    ),
  ],
  written: [
    () => ({
      ask: "Classify the unconventional machining processes. Explain electrical discharge machining with a diagram.",
      guide: [
        [1, "Mechanical, electrochemical, thermal, chemical, with examples"],
        [1, "Diagram: tool −, work +, tank with oil, pulse source, servo"],
        [
          1,
          "Pulse breaks down the oil, the spark melts and boils a small crater",
        ],
        [1, "Oil washes the metal away, the servo keeps the gap"],
        [1, "Only for work that conducts, hardness does not matter"],
      ],
      figure: { label: "Electrical discharge machining.", draw: edm },
    }),
    () => ({
      ask: "Which limits of conventional machining make unconventional processes necessary? Compare both in three points.",
      guide: [
        [1, "The tool has to be harder than the work"],
        [1, "Large forces bend thin parts, heat leaves stress"],
        [1, "Inner corners, tiny and deep holes are not possible"],
        [
          3,
          "Shear against erosion or melting; hard sharp tool against a soft or no tool; fast and cheap against slow with much energy",
        ],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "d54ad418-f6a2-4f88-a04e-fe44c8447ea7",
      "cb64afef-90c8-483f-8338-70b5541be016",
      "512c37f4-24b9-4020-8721-25bb53e769fa",
      "3a46ad31-ce75-495c-bf68-c9c0d092d656",
      "1b6b1ba0-13db-4b23-8080-6c8eeb0b68a5",
      "e6a6b59d-9b24-442d-8845-5e16ec7be195",
    ],
  },
};
export default lesson;
