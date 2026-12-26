import { arrow, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, oval, rect, tag } from "./parts";

/** A washer: square sheet with a hole, and the round piece below it. */
const piece = (x: number, part: string, keepsHole: boolean): Draw => [
  cut([rect(x - 130, 60, 260, 170), oval(x, 145, 52)], {
    part,
    tone: keepsHole ? "action" : undefined,
  }),
  arrow(x, 205, x, 268, { part }),
  cut([oval(x, 325, 50)], { part, tone: keepsHole ? undefined : "action" }),
];

const dieSet: Draw = [
  path("M285 -4V28H395V-4", { part: "ram" }),
  cut([rect(200, 28, 280, 38)], { part: "shoes" }),
  cut([rect(262, 66, 156, 18)], { part: "backup", back: true }),
  cut([rect(262, 84, 156, 36)], { part: "plate" }),
  path("M262 84H290V120M418 84H390V120", { part: "plate" }),
  path("M318 120V264H362V120", { part: "punch", tone: "action" }),
  path("M212 66V330M230 66V330M450 66V330M468 66V330", { part: "posts" }),
  path(
    "M250 222H314V240H250zM366 222H430V240H366zM250 240V282M264 240V282M416 240V282M430 240V282",
    {
      part: "stripper",
    },
  ),
  path("M190 270H318M362 270H490M190 276H318M362 276H490", { part: "sheet" }),
  cut(
    [
      [
        [250, 282],
        [316, 282],
        [316, 300],
        [306, 332],
        [250, 332],
      ],
      [
        [430, 282],
        [364, 282],
        [364, 300],
        [374, 332],
        [430, 332],
      ],
    ],
    { part: "die", tone: "action" },
  ),
  cut([rect(200, 332, 106, 30), rect(374, 332, 106, 30)], { part: "shoes" }),
  cut([rect(150, 362, 156, 22), rect(374, 362, 156, 22)], {
    part: "bolster",
    back: true,
  }),
  path("M120 384H306V410M374 410V384H560", { part: "bed" }),
  tag(198, 74, "back-up plate", [204, 75, 270, 75], {
    part: "backup",
    at: "end",
  }),
  tag(180, 112, "punch plate", [186, 108, 276, 102], {
    part: "plate",
    at: "end",
  }),
  tag(180, 172, "punch", [186, 172, 328, 172], { part: "punch", at: "end" }),
  tag(180, 222, "stripper", [186, 222, 262, 231], {
    part: "stripper",
    at: "end",
  }),
  text(180, 273, "sheet", { part: "sheet", at: "end" }),
  text(140, 366, "bolster", { part: "bolster", at: "end" }),
  tag(500, 12, "ram", [494, 12, 385, 12], { part: "ram", at: "start" }),
  tag(500, 52, "upper shoe", [494, 50, 470, 48], {
    part: "shoes",
    at: "start",
  }),
  tag(500, 150, "guide post", [494, 150, 459, 150], {
    part: "posts",
    at: "start",
  }),
  tag(500, 306, "die block", [494, 306, 420, 306], {
    part: "die",
    at: "start",
  }),
  tag(500, 344, "lower shoe", [494, 346, 470, 347], {
    part: "shoes",
    at: "start",
  }),
  text(575, 392, "bed", { part: "bed", at: "start" }),
];

const lesson: Lesson = {
  id: "press-working",
  course: "ME 2255",
  title: "Press working: cutting sheet with a die",
  topics: ["Dies", "Forming and Blanking operations"],
  asked:
    "The die set with its parts came in a final and two class tests. Blanking against punching came in three papers, for 3 marks.",
  recap: "write",
  stages: {
    shear: {
      label:
        "A punch presses into a sheet that lies on a die. Cracks run from the edge of the punch to the edge of the die. Between the two edges there is a small gap.",
      draw: [
        path("M240 24V182H440V24", { part: "punch" }),
        text(340, 100, "punch", { part: "punch" }),
        cut(
          [
            [
              [70, 170],
              [240, 170],
              [240, 182],
              [440, 182],
              [440, 170],
              [610, 170],
              [610, 230],
              [456, 230],
              [456, 240],
              [224, 240],
              [224, 230],
              [70, 230],
            ],
          ],
          { part: "sheet", gap: 26 },
        ),
        cut([rect(70, 230, 154, 130), rect(456, 230, 154, 130)], {
          part: "die",
          back: true,
          gap: 26,
        }),
        path(
          "M240 182L234 205L230 214L224 230M440 182L446 205L450 214L456 230",
          {
            part: "crack",
            tone: "action",
          },
        ),
        path("M224 240V385M240 240V385", { part: "gap", dashed: true }),
        arrow(170, 376, 222, 376, { part: "gap", tone: "action" }),
        arrow(294, 376, 242, 376, { part: "gap", tone: "action" }),
        text(345, 378, "gap c", { part: "gap", tone: "action" }),
        arrow(340, -2, 340, 60, { part: "force", tone: "action" }),
        text(380, 30, "F", { part: "force", tone: "action" }),
        text(140, 140, "sheet", { part: "sheet" }),
        text(635, 300, "die", { part: "die", at: "start" }),
        tag(530, 90, "crack", [512, 106, 450, 200], {
          part: "crack",
          tone: "action",
        }),
      ],
    },
    set: {
      label:
        "A die set cut through the middle. From the top: ram, upper shoe, back-up plate, punch plate, punch, stripper, sheet, die block, lower shoe, bolster plate and bed. Guide posts join the two shoes.",
      draw: dieSet,
    },
    two: {
      label:
        "Left, blanking: the round piece is kept. Right, punching: the sheet with the hole is kept.",
      draw: [
        piece(180, "blanking", false),
        piece(500, "punching", true),
        text(180, 28, "blanking", { part: "blanking" }),
        text(500, 28, "punching", { part: "punching" }),
        text(285, 325, "keep", { part: "blanking", tone: "action" }),
        text(602, 325, "scrap", { part: "punching" }),
        text(75, 260, "scrap", { part: "blanking" }),
        text(605, 260, "keep", { part: "punching", tone: "action" }),
      ],
    },
    sizes: {
      head: ["Job", "Punch", "Die"],
      rows: [
        ["Blanking", "$D_b - 2c$", "$D_b$"],
        ["Punching", "$D_h$", "$D_h + 2c$"],
      ],
    },
    jobs: {
      head: ["Cutting", "Forming"],
      rows: [
        ["Blanking", "Bending"],
        ["Punching", "Drawing"],
        ["Notching", "Squeezing"],
        ["Trimming", ""],
        ["Shaving", ""],
      ],
    },
    write: {
      points: [
        "A press cuts or forms sheet, no chips",
        "Die set: punch, die, guide posts",
        "Blanking keeps the piece, punching the hole",
        "$c = a\\,t$: blank from the die, hole from the punch",
        "$F = S\\,t\\,L$, $L$ is the length of the cut",
        "Cutting: over the ultimate strength",
      ],
    },
  },
  scenes: [
    {
      id: "shear",
      title: "How a sheet is cut",
      lines: [
        {
          say: "How do you cut a round piece out of sheet metal in one stroke? Lay it on a die, and push a punch through.",
          cue: "shear:punch,sheet,die,force",
        },
        {
          say: "The punch presses in a little. Then cracks start at its edge and at the edge of the die. They meet, and the piece falls.",
          cue: "shear:crack,punch,die",
        },
        {
          say: "They only meet when the gap between punch and die is right. We call this gap the clearance.",
          cue: "shear:gap",
        },
        {
          say: "It grows with the thickness of the sheet. For soft steel it is six percent of the thickness, for hard steel a bit more.",
          cue: "shear:gap,sheet",
          formula: "c = a\\,t",
        },
      ],
      stop: {
        question: "The gap is much too large. What do you see on the piece?",
        choices: [
          "Two shiny bands on the edge",
          "A big burr, the sheet was pulled into the gap",
          "The piece is thicker than the sheet",
          "A clean and square edge",
        ],
        answer: 1,
        because:
          "With a large gap the metal is pulled down between the edges before it breaks. Two shiny bands come from a gap that is too small.",
      },
    },
    {
      id: "set",
      title: "The tool in the press",
      lines: [
        {
          say: "Now the whole tool. The punch goes down with the ram. The die block lies below, and its hole gets wider, so that the piece drops out.",
          cue: "set:ram,punch,die",
        },
        {
          say: "The punch plate holds the punch. Behind it, the back up plate spreads the force, so that the soft shoe is not crushed.",
          cue: "set:plate,backup",
        },
        {
          say: "Two shoes carry the two halves. Guide posts keep them in line, or the punch would hit the die.",
          cue: "set:shoes,posts",
        },
        {
          say: "On the way up, the sheet sticks to the punch. The stripper holds it down and pulls it off.",
          cue: "set:stripper,sheet",
        },
        {
          say: "All of it stands on the bolster plate, and this lies on the bed of the press.",
          cue: "set:bolster,bed",
        },
      ],
    },
    {
      id: "two",
      title: "Blanking or punching?",
      lines: [
        {
          say: "The same cut has two names. In blanking you want the piece that falls out, and the sheet is scrap.",
          cue: "two:blanking",
        },
        {
          say: "In punching you want the sheet with the hole. Now the piece is scrap, and we call it a slug.",
          cue: "two:punching",
        },
        {
          say: "This decides the sizes. A blank is as big as the hole in the die. So the die gets the size, and the punch is made smaller.",
          cue: "sizes:1",
          formula: "c = a\\,t",
        },
        {
          say: "A hole is as big as the punch. So the punch gets the size, and the die is made larger.",
          cue: "sizes:2",
        },
      ],
      stop: {
        question:
          "You need holes of exactly 20 mm, and the gap is 0.1 mm. Which punch and die?",
        choices: [
          "Punch 19.8 mm, die 20 mm",
          "Punch 20 mm, die 20 mm",
          "Punch 20 mm, die 20.2 mm",
          "Punch 20.2 mm, die 20 mm",
        ],
        answer: 2,
        because:
          "The hole takes its size from the punch. The gap is on both sides, so the die is $2 \\times 0.1$ mm larger.",
      },
    },
    {
      id: "force",
      title: "How strong must the press be?",
      lines: [
        {
          say: "The force has to shear the cut area. That is the length of the cut times the thickness, times the shear strength.",
          cue: "shear:force,crack",
          formula: "F = S\\,t\\,L",
        },
        {
          say: "For a round piece the length is pi times the diameter. If you only know the tensile strength, take half of it for the shear strength.",
          cue: "shear:force,sheet",
          formula: "L = \\pi D \\qquad S \\approx 0.5\\,TS",
        },
        {
          say: "All cutting jobs go over the ultimate strength, so the metal breaks. In forming jobs the stress stays below it, and only the shape changes.",
          cue: "jobs",
          formula:
            "\\text{cut: }\\sigma > \\sigma_u \\quad \\text{form: }\\sigma < \\sigma_u",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Define it first. In press working, a press pushes a punch into a die, and so sheet metal is cut or formed without chips.",
          cue: "write:1",
        },
        {
          say: "Draw the die set, and name ten parts, from the ram down to the bed.",
          cue: "write:2",
        },
        {
          say: "Blanking keeps the piece, punching keeps the hole. Say which tool gets the size.",
          cue: "write:4",
        },
        {
          say: "For the force, find the length of the cut first, all the way around.",
          cue: "write:5",
        },
        {
          say: "And cutting goes over the ultimate strength, forming stays below.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const D = rand.of([30, 40, 50, 60]);
    const t = rand.of([1, 1.5, 2, 2.5]);
    const S = rand.of([250, 300, 350]);
    const a = rand.of([0.045, 0.06, 0.075]);
    const force = (S * t * Math.PI * D) / 1000;
    const punch = D - 2 * a * t;
    const [w, h] = rand.of([
      [40, 20],
      [60, 30],
      [80, 50],
    ]);
    const TS = rand.of([400, 500]);
    return [
      number(
        `A round blank of ${D} mm is cut from ${t} mm sheet. The shear strength is ${S} N/mm². Which force is needed?`,
        force,
        "kN",
        `$L = \\pi \\times ${D} = ${(Math.PI * D).toFixed(1)}$ mm. $F = ${S} \\times ${t} \\times ${(Math.PI * D).toFixed(1)} = ${(force * 1000).toFixed(0)}$ N.`,
      ),
      number(
        `The blank is ${D} mm, the sheet ${t} mm thick, and $a = ${a}$. What is the diameter of the punch?`,
        punch,
        "mm",
        `$c = ${a} \\times ${t} = ${Number((a * t).toFixed(4))}$ mm. A blank takes its size from the die, so the punch is $${D} - 2c = ${punch.toFixed(3)}$ mm.`,
        0.05,
      ),
      sort(
        rand,
        "Does the metal break, or does it only change its shape?",
        {
          Cutting: [
            "A notch in the edge of a sheet",
            "Extra metal cut off a pressed cup",
            "Many small holes for a sieve",
          ],
          Forming: ["A sheet bent to an L", "A cup drawn from a disc"],
        },
        "Notching, trimming and perforating are cutting. Bending and drawing only form the sheet.",
      ),
      choice(
        rand,
        "Without the stripper, what goes wrong first?",
        [
          "The sheet goes up with the punch",
          "The punch bends the ram",
          "The blank stays in the die",
          "The gap gets larger",
        ],
        "The sheet grips the punch. The stripper stops the sheet while the punch goes up.",
      ),
      number(
        `A rectangle of ${w} × ${h} mm is punched out of 2 mm sheet. Only the tensile strength is known: ${TS} N/mm². Take half of it for the shear strength. Find the force.`,
        (0.5 * TS * 2 * 2 * (w + h)) / 1000,
        "kN",
        `$L = 2(${w} + ${h}) = ${2 * (w + h)}$ mm. $F = 0.5 \\times ${TS} \\times 2 \\times ${2 * (w + h)} = ${0.5 * TS * 2 * 2 * (w + h)}$ N. Some books take 0.7 instead of 0.5, so write down what you took.`,
      ),
      order(
        rand,
        "One stroke of the press. Put it in order.",
        [
          "The punch touches the sheet and presses in",
          "Cracks start at both edges",
          "The cracks meet and the blank falls",
          "The punch goes up and the sheet sticks to it",
          "The stripper pulls the sheet off",
        ],
        "The metal first yields, then cracks. The stripper works on the way up.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Sketch a die set for a simple cutting operation, name its parts, and give the job of the punch plate, the stripper and the guide posts.",
      guide: [
        [2, "Sketch with punch above, die block below, sheet between them"],
        [
          2,
          "Ram, upper shoe, back-up plate, punch plate, punch, stripper, die block, lower shoe, bolster, bed",
        ],
        [1, "Punch plate: holds the punch in its place"],
        [1, "Stripper: pulls the sheet off the punch"],
        [1, "Guide posts: keep the two halves in line"],
      ],
      figure: { label: "A die set cut through the middle.", draw: dieSet },
    }),
    () => ({
      ask: "A washer has 40 mm outside and 20 mm inside. The sheet is 2 mm, $a = 0.06$ and $S = 300$ N/mm². Find the sizes of both punches and dies, and the total force.",
      guide: [
        [1, "$c = 0.06 \\times 2 = 0.12$ mm"],
        [1, "Outside is blanking: die 40 mm, punch 39.76 mm"],
        [1, "Hole is punching: punch 20 mm, die 20.24 mm"],
        [1, "$L = \\pi(40 + 20) = 188.5$ mm"],
        [1, "$F = 300 \\times 2 \\times 188.5 = 113\\,100$ N $= 113.1$ kN"],
      ],
    }),
  ],
  past: {
    test: [
      "d26583f2-38ff-4321-946c-607bd66951bd",
      "863a9e88-4a5e-4cfa-91bf-175210edef7f",
      "cf44397f-f608-4e2e-a0ae-31e24bc153a8",
    ],
    final: [
      "d26583f2-38ff-4321-946c-607bd66951bd",
      "cf44397f-f608-4e2e-a0ae-31e24bc153a8",
      "d4d95545-4bf3-42ad-abae-f4fcb19cb50b",
      "804da6bf-9301-4b6b-ac3f-c381b274ecc2",
    ],
  },
};
export default lesson;
