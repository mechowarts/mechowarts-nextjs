import {
  arrow,
  circle,
  path,
  text,
  type Draw,
  type Look,
} from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, hatch, rect, turn } from "./parts";

/** A cutter with teeth. It turns clockwise, so the steep sides look that way. */
function cutter(x: number, y: number, r: number, teeth: number, look: Look) {
  const at = (far: number, angle: number) =>
    `${(x + far * Math.sin(angle)).toFixed(1)} ${(y - far * Math.cos(angle)).toFixed(1)}`;
  const step = (2 * Math.PI) / teeth;
  let d = "";
  for (let i = 0; i < teeth; i++)
    d += `${i ? "L" : "M"}${at(r, i * step)}L${at(r - 14, i * step)}`;
  return [
    path(`${d}z`, look),
    circle(x, y, 13, [], { part: look.part, only: look.only }),
  ];
}

const slab: Draw = [
  hatch(
    [
      [
        [40, 230],
        [344, 230],
        [364, 245],
        [390, 256],
        [420, 260],
        [640, 260],
        [640, 330],
        [40, 330],
      ],
    ],
    { part: "work" },
  ),
  path("M40 230H344A110 110 0 0 0 420 260H640", { part: "work" }),
  cutter(420, 150, 110, 12, { part: "cutter" }),
  turn(420, 150, 52, 210, 330, { part: "cutter", tone: "action" }),
  text(292, 62, "N", { part: "cutter", tone: "action" }),
  path("M190 260H400", { part: "depth", dashed: true }),
  arrow(210, 190, 210, 226, { part: "depth", tone: "action" }),
  arrow(210, 300, 210, 264, { part: "depth", tone: "action" }),
  text(180, 200, "d", { part: "depth", tone: "action" }),
  arrow(130, 375, 230, 375, { part: "feed", tone: "action" }),
  text(320, 375, "table feed v", { part: "feed", tone: "action" }),
  text(100, 200, "work", { part: "work" }),
  text(590, 90, "cutter", { part: "cutter" }),
];

/** The way that the cutter has to go, from the first touch to the end. */
const travel: Draw = [
  cut([rect(245, 180, 350, 70)], { part: "work" }),
  cutter(170, 100, 110, 12, { part: "cutter" }),
  path("M170 215V330M245 260V330M595 260V330", { part: "ways" }),
  arrow(190, 310, 174, 310, { part: "approach", tone: "action" }),
  arrow(225, 310, 241, 310, { part: "approach", tone: "action" }),
  text(208, 355, "l_c", { part: "approach", tone: "action" }),
  arrow(390, 310, 249, 310, { part: "length" }),
  arrow(450, 310, 591, 310, { part: "length" }),
  text(420, 310, "L", { part: "length" }),
  path(
    "M595 100m-110 0a110 110 0 0 1 180 -80M595 210a110 110 0 0 1 -110 -110",
    {
      part: "end",
      dashed: true,
    },
  ),
  arrow(320, 100, 440, 100, { part: "ways", tone: "action" }),
];

/** Up milling on the left, down milling on the right. */
const way = (x: number, up: boolean, part: string): Draw => {
  const s = up ? -1 : 1;
  return [
    hatch(
      [
        [
          [x + s * 150, 184],
          [x + s * 73, 184],
          [x + s * 48, 200],
          [x + s * 14, 210],
          [x - s * 130, 210],
          [x - s * 130, 260],
          [x + s * 150, 260],
        ],
      ],
      { part },
    ),
    path(
      `M${x + s * 150} 184H${x + s * 73}A80 80 0 0 ${up ? 0 : 1} ${x + s * 14} 210H${x - s * 130}`,
      { part },
    ),
    cutter(x, 130, 80, 10, { part }),
    turn(x, 130, 38, 200, 340, { part, tone: "action" }),
    path(
      `M${x} 210A80 80 0 0 ${up ? 1 : 0} ${x + s * 59} 184H${x + s * 73}A80 80 0 0 ${up ? 0 : 1} ${x + s * 14} 210z`,
      { part, tone: "action", fill: true },
    ),
    arrow(x + s * 60, 300, x - s * 40, 300, { part, tone: "action" }),
    text(x, 345, "work moves", { part }),
    text(x, 22, up ? "up milling" : "down milling", { part }),
  ];
};

const lesson: Lesson = {
  id: "milling",
  course: "ME 2255",
  title: "Milling: removal, time, up and down",
  topics: ["Milling"],
  asked:
    "Milling came in three finals, mostly as a problem with rate, torque and time, for 3 to 5 marks each.",
  recap: "write",
  stages: {
    slab: {
      label:
        "A round cutter with many teeth turns over a block. The table feeds the block towards it, and the cutter takes off a layer with the depth d.",
      draw: slab,
    },
    travel: {
      label:
        "The cutter touches the edge of the block while its centre is still a distance before it. So it travels this distance and the length of the block.",
      draw: travel,
    },
    worked: {
      head: ["Find", "Work"],
      rows: [
        ["Feed", "$0.2 \\times 10 \\times 90 = 180$"],
        ["Rate", "$60 \\times 4 \\times 180 = 43\\,200$"],
        ["Torque", "$150 \\times 40 = 6000$ N mm"],
        ["Time", "$(200 + 17.4)/180 = 1.2$ min"],
      ],
    },
    ways: {
      label:
        "Left, up milling: the teeth at the bottom move against the work. Right, down milling: they move the same way as the work.",
      draw: [way(170, true, "up"), way(510, false, "down")],
    },
    compare: {
      head: ["", "Up", "Down"],
      rows: [
        ["Teeth", "against feed", "with feed"],
        ["Chip", "thin to thick", "thick to thin"],
        ["Force", "lifts work", "presses it"],
        ["Surface", "rougher", "smoother"],
        ["Needs", "strong clamp", "no loose nut"],
      ],
    },
    kinds: {
      label:
        "Three kinds of milling. Slab milling: the axis lies along the surface. Face milling: the axis stands on the surface. End milling: a slim cutter makes a slot.",
      draw: [
        cut([rect(20, 230, 190, 90)], { part: "slab" }),
        path(
          "M45 150H185V230H45zM70 150L45 190M105 150L55 230M140 150L90 230M175 150L125 230M185 190L160 230",
          {
            part: "slab",
            tone: "action",
          },
        ),
        path("M20 190H45M185 190H210", { part: "slab", dashed: true }),
        text(115, 360, "slab", { part: "slab" }),
        cut([rect(245, 230, 190, 90)], { part: "face" }),
        path(
          "M325 80V165H270V212L278 230L292 212L306 230L320 212L334 230L348 212L362 230L376 212L390 230L410 212V165H355V80",
          {
            part: "face",
            tone: "action",
          },
        ),
        path("M340 60V160", { part: "face", dashed: true }),
        text(340, 360, "face", { part: "face" }),
        cut(
          [
            [
              [470, 230],
              [545, 230],
              [545, 285],
              [585, 285],
              [585, 230],
              [660, 230],
              [660, 320],
              [470, 320],
            ],
          ],
          { part: "end" },
        ),
        path(
          "M548 80V283H582V80M582 150L548 185M582 195L548 230M582 240L548 275",
          {
            part: "end",
            tone: "action",
          },
        ),
        path("M565 60V145", { part: "end", dashed: true }),
        text(565, 360, "end", { part: "end" }),
      ],
    },
    write: {
      points: [
        "$N = 1000\\,V/(\\pi D)$, $V$ in m/min",
        "$v = f\\,n\\,N$, mm per tooth, teeth, rpm",
        "$MRR = w\\,d\\,v$, torque $= F D/2$",
        "$t = (L + l_c)/v$, $l_c = \\sqrt{d(D-d)}$",
        "Face or end mill: $t = (L + D)/v$",
        "Up: against feed. Down: with feed",
      ],
    },
  },
  scenes: [
    {
      id: "slab",
      title: "A wheel full of tools",
      lines: [
        {
          say: "A lathe tool is always in the metal, and gets hot. A milling cutter has many teeth, and each one cuts only for a moment.",
          cue: "slab:cutter",
        },
        {
          say: "Here the work moves and the cutter turns in its place. The table feeds the block against the teeth.",
          cue: "slab:work,feed",
        },
        {
          say: "How fast may the table go? Each tooth takes a small bite. So multiply the bite by the teeth, and by the turns in a minute.",
          cue: "slab:feed,cutter",
          formula: "v = f\\,n\\,N",
        },
      ],
      stop: {
        question:
          "A cutter with 8 teeth turns with 100 rpm. Each tooth takes 0.2 mm. What is the table feed?",
        choices: ["20 mm/min", "1.6 mm/min", "160 mm/min", "800 mm/min"],
        answer: 2,
        because: "$v = 0.2 \\times 8 \\times 100 = 160$ mm/min.",
      },
    },
    {
      id: "time",
      title: "Rate, torque and time",
      lines: [
        {
          say: "The layer that goes away is as wide as the block and as deep as the cut. Times the feed, this is the removal rate.",
          cue: "slab:depth,work,feed",
          formula: "MRR = w\\,d\\,v",
        },
        {
          say: "The force acts at the edge of the cutter, so the torque is the force times half of the diameter.",
          cue: "slab:cutter",
          formula: "\\text{torque} = F \\cdot \\frac{D}{2}",
        },
        {
          say: "For the time, many forget one thing. The cutter touches the block before its centre is there. This is the approach.",
          cue: "travel:approach,cutter,work",
          formula: "l_c = \\sqrt{d(D-d)} \\approx \\sqrt{dD}",
        },
        {
          say: "So the way is the length plus the approach. Divide it by the feed of the table.",
          cue: "travel:length,approach,ways,end",
          formula: "t = \\frac{L + l_c}{v}",
        },
        {
          say: "Try it with a block of two hundred by sixty, four deep. The cutter has eighty millimetres, ten teeth, and ninety turns.",
          cue: "worked",
        },
      ],
    },
    {
      id: "ways",
      title: "Up or down?",
      lines: [
        {
          say: "In up milling the teeth move against the work. A tooth starts with a thin chip and rubs first, then it cuts thicker.",
          cue: "ways:up",
        },
        {
          say: "It pulls the work up, so clamp it well. But it is safe on an old machine, because the table can't be pulled along.",
          cue: "ways:up",
        },
        {
          say: "In down milling the teeth move with the work. A tooth starts thick and ends thin, so the surface gets smooth.",
          cue: "ways:down",
        },
        {
          say: "It presses the work on the table. But it may pull the table into the cutter, if the feed nut is loose.",
          cue: "compare",
        },
      ],
      stop: {
        question:
          "A thin plate is hard to clamp from above. The machine is new, without play. What do you choose?",
        choices: [
          "Up milling, it presses the plate down",
          "Up milling, it starts with a thick chip",
          "Down milling, it lifts the plate",
          "Down milling, it presses the plate down",
        ],
        answer: 3,
        because:
          "The teeth come from above and push the plate on the table. Without play in the feed nut, the table is not pulled in.",
      },
    },
    {
      id: "kinds",
      title: "Three kinds of milling",
      lines: [
        {
          say: "In slab milling, the axis lies along the surface, and the teeth sit around the cutter.",
          cue: "kinds:slab",
        },
        {
          say: "In face milling, the axis stands upright on the surface. An end mill is slim, and makes slots and steps.",
          cue: "kinds:face,end",
        },
        {
          say: "Such a cutter has to come in and to go out completely. So add half of its diameter before the block, and half behind it.",
          cue: "kinds:face,end",
          formula: "t = \\frac{L + D/2 + D/2}{v}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "In a problem, find the table feed first. If only the cutting speed is given, the turns come before that.",
          cue: "write:2",
          formula: "N = \\frac{1000\\,V}{\\pi D}",
        },
        {
          say: "Then the removal rate, the torque, and the time with the approach.",
          cue: "write:5",
          formula: "",
        },
        {
          say: "For up and down milling, draw both, and mark how the teeth and the work move.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const f = rand.of([0.1, 0.2, 0.3]);
    const n = rand.of([8, 12, 16]);
    const N = rand.of([80, 110, 150]);
    const v = f * n * N;
    const w = rand.of([40, 70, 80]);
    const d = rand.of([2, 2.5, 4]);
    const D = rand.of([60, 75, 90]);
    const L = rand.of([180, 250, 320]);
    const F = rand.of([120, 160, 200]);
    const approach = Math.sqrt(d * (D - d));
    const time = (L + approach) / v;
    const feed = rand.of([60, 90, 120]);
    const wide = rand.of([100, 125, 160]);
    return [
      number(
        `A cutter with ${n} teeth turns with ${N} rpm, and each tooth takes ${f} mm. What is the table feed?`,
        v,
        "mm/min",
        `$v = ${f} \\times ${n} \\times ${N} = ${Number(v.toFixed(1))}$ mm/min.`,
      ),
      number(
        `A block ${w} mm wide is slab milled ${d} mm deep, with a table feed of ${feed} mm/min. Find the removal rate.`,
        w * d * feed,
        "mm³/min",
        `$MRR = ${w} \\times ${d} \\times ${feed} = ${w * d * feed}$ mm³/min.`,
      ),
      number(
        `The cutter has ${D} mm, the cut is ${d} mm deep, the block ${L} mm long, and the table feed ${Number(v.toFixed(1))} mm/min. How long does the cut take?`,
        time,
        "min",
        `$l_c = \\sqrt{${d}(${D} - ${d})} = ${approach.toFixed(1)}$ mm. $t = (${L} + ${approach.toFixed(1)})/${Number(v.toFixed(1))} = ${time.toFixed(2)}$ min.`,
      ),
      number(
        `A face cutter of ${wide} mm goes over a block ${L} mm long. It comes in and goes out completely, half of its diameter each time. The table feed is ${feed} mm/min. How long does it take?`,
        (L + wide) / feed,
        "min",
        `$t = (${L} + ${wide / 2} + ${wide / 2})/${feed} = ${((L + wide) / feed).toFixed(2)}$ min.`,
      ),
      number(
        `The cutting force is ${F} N, and the cutter has a diameter of ${D} mm. What is the torque?`,
        (F * D) / 2000,
        "N m",
        `$${F} \\times ${D}/2 = ${(F * D) / 2}$ N mm.`,
      ),
      sort(
        rand,
        "Up milling or down milling?",
        {
          Up: [
            "The chip starts thin",
            "The work is lifted",
            "Fits an old machine with play",
          ],
          Down: [
            "The work is pressed on the table",
            "Teeth and work move the same way",
          ],
        },
        "In up milling the tooth comes from below and moves against the feed. In down milling it comes from above.",
      ),
      choice(
        rand,
        "Why is the time longer than length divided by feed?",
        [
          "The cutter touches the work before its centre reaches it",
          "The cutter turns slower in the metal",
          "Each tooth cuts twice",
          "The table goes back during the cut",
        ],
        "The cutter is round. It has to go the approach as well as the length.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "A block of 200 × 60 mm is slab milled with $f = 0.2$ mm/tooth and $d = 4$ mm. The cutter has 80 mm, 10 teeth and 90 rpm. The cutting force is 150 N. Find the removal rate, the torque and the time.",
      guide: [
        [1, "$v = 0.2 \\times 10 \\times 90 = 180$ mm/min"],
        [1, "$MRR = 60 \\times 4 \\times 180 = 43\\,200$ mm³/min"],
        [1, "Torque $= 150 \\times 0.04 = 6$ N m"],
        [
          1,
          "$l_c = \\sqrt{4 \\times 76} = 17.4$ mm (or $\\sqrt{4 \\times 80} = 17.9$ mm)",
        ],
        [1, "$t = (200 + 17.4)/180 = 1.21$ min"],
      ],
    }),
    () => ({
      ask: "Compare up milling and down milling with a sketch, in four points.",
      guide: [
        [1, "Sketch with both directions of motion"],
        [1, "Up: teeth against the feed, chip from thin to thick"],
        [1, "Down: teeth with the feed, chip from thick to thin"],
        [
          1,
          "Up lifts the work, down presses it. Down is smoother, but needs a feed without play",
        ],
      ],
      figure: {
        label: "Up milling on the left, down milling on the right.",
        draw: [way(170, true, "up"), way(510, false, "down")],
      },
    }),
  ],
  past: {
    test: ["4adb812d-e7ee-4881-84f8-bd127cc579b3"],
    final: [
      "4adb812d-e7ee-4881-84f8-bd127cc579b3",
      "371ae4e1-d3ec-49c7-9f0d-3296d565b6c7",
      "30e5d32b-fc1b-477f-96b5-8f4d87d21b1b",
      "e2e4a325-6007-421a-9b46-c131db35217c",
      "7115ffe6-7ebd-432e-97e6-62d54f749bc2",
      "45cbc60d-3bf9-4ef9-8332-d2c537eb025c",
    ],
  },
};
export default lesson;
