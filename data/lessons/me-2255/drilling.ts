import { arrow, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, tag, turn, type Point } from "./parts";

/** The edge of a flute: it goes half around the drill in 217 units. */
function flute(from: number) {
  let d = "";
  for (let x = Math.max(from, 250); x <= from + 217; x += 5) {
    const y = 180 - 40 * Math.cos(((x - from) * Math.PI) / 217);
    if (x > 600 - Math.abs(y - 180) * 0.95) break;
    d += `${d ? "L" : "M"}${x} ${y.toFixed(1)}`;
  }
  return d;
}
/** The same for the tip that stands upright, twice as large. */
function steep(from: number) {
  let d = "";
  for (let y = Math.max(from, 20); y <= 170; y += 6)
    d += `${d ? "L" : "M"}${(210 + 80 * Math.cos(((y - from) * Math.PI) / 435)).toFixed(1)} ${y}`;
  return d;
}

/** A twist drill that lies on its side, its tip to the right. */
const drill: Draw = [
  path("M30 162H62V198H30z", { part: "tang" }),
  path("M62 148L220 138V222L62 212z", { part: "shank" }),
  path("M220 152H250V208H220", { part: "neck" }),
  path("M250 140H562L600 180L562 220H250z", { part: "body" }),
  path([70, 140, 287, 357, 504].map(flute).join(""), {
    part: "flutes",
    tone: "action",
  }),
  path("M562 140L600 180L562 220", { part: "lips", tone: "action" }),
  path("M10 180H28M604 180H665", { part: "axis", dashed: true }),
  tag(45, 90, "tang", [45, 110, 45, 170], { part: "tang" }),
  tag(150, 60, "taper shank", [150, 80, 150, 160], { part: "shank" }),
  tag(300, 280, "land", [310, 260, 330, 190], { part: "land" }),
  tag(420, 80, "flute", [418, 100, 400, 168], {
    part: "flutes",
    tone: "action",
  }),
  tag(600, 90, "lip", [600, 108, 582, 160], { part: "lips", tone: "action" }),
  path("M250 340V310M600 340V310", { part: "body" }),
  arrow(370, 325, 254, 325, { part: "body" }),
  arrow(480, 325, 596, 325, { part: "body" }),
  text(425, 325, "body", { part: "body" }),
];

/** The tip from the side, and from below. */
const tip: Draw = [
  path("M130 30V170L210 218L290 170V30", { part: "side" }),
  path(steep(-117) + steep(-10), { part: "helix" }),
  path("M130 170L210 218L290 170", { part: "point", tone: "action" }),
  path("M210 218L310 278M210 218L110 278", { part: "point", dashed: true }),
  turn(210, 218, 78, 149, 31, { part: "point", tone: "action" }),
  text(210, 335, "point 118°", { part: "point", tone: "action" }),
  path("M210 140V-4M210 100L268 0", {
    part: "helix",
    tone: "action",
    dashed: true,
  }),
  turn(210, 100, 72, 270, 300, { part: "helix", tone: "action" }),
  text(355, 40, "helix", { part: "helix", tone: "action" }),
  text(355, 76, "30°", { part: "helix", tone: "action" }),
  // From below
  path(
    "M609 226L538 226Q520 208 512 162A80 80 0 0 0 451 254L522 254Q540 272 548 318A80 80 0 0 0 609 226z",
    { part: "below" },
  ),
  path("M609 226H538M451 254H522", { part: "lips", tone: "action" }),
  path("M538 226L522 254", { part: "chisel", tone: "action" }),
  tag(560, 125, "chisel edge", [560, 145, 531, 238], {
    part: "chisel",
    tone: "action",
  }),
  text(530, 360, "from below", { part: "below" }),
  tag(645, 280, "lip", [636, 262, 592, 228], { part: "lips", tone: "action" }),
];

/** A block with a hole, cut open. `side` is the right edge of the left half. */
const hole = (x: number, side: Point[], part: string, half = 105): Draw => {
  const left: Point[] = [...side.map(([dx, y]): Point => [x - dx, y])];
  const right: Point[] = [...side.map(([dx, y]): Point => [x + dx, y])];
  const top = side[0][1];
  const bottom = side[side.length - 1][1];
  return cut(
    [
      [[x - half, top], ...left, [x - half, bottom]],
      [[x + half, top], ...right, [x + half, bottom]],
    ],
    { part, gap: 16 },
  );
};
const zig = (x: number, from: number, to: number, way: number) => {
  let d = `M${x} ${from}`;
  for (let y = from; y + 12 <= to; y += 12) d += `l${8 * way} 6l${-8 * way} 6`;
  return d;
};

const holes: Draw = [
  // Drilling
  cut(
    [
      [
        [15, 75],
        [98, 75],
        [98, 122],
        [120, 135],
        [142, 122],
        [142, 75],
        [225, 75],
        [225, 155],
        [15, 155],
      ],
    ],
    { part: "drilling", gap: 16 },
  ),
  path(
    "M100 8V120L120 132L140 120V8M140 30L100 52M140 58L100 80M140 86L100 108",
    {
      part: "drilling",
      tone: "action",
    },
  ),
  text(120, 182, "drilling", { part: "drilling" }),
  // Reaming
  hole(
    450,
    [
      [24, 75],
      [24, 155],
    ],
    "reaming",
  ),
  path("M428 8V165H472V8M439 20V165M450 20V165M461 20V165", {
    part: "reaming",
    tone: "action",
  }),
  text(605, 40, "reaming", { part: "reaming" }),
  // Boring
  hole(
    120,
    [
      [40, 285],
      [40, 325],
      [24, 325],
      [24, 365],
    ],
    "boring",
  ),
  path("M108 215V345H132V215M132 316L158 322L132 330z", {
    part: "boring",
    tone: "action",
  }),
  text(120, 392, "boring", { part: "boring" }),
  // Tapping
  hole(
    450,
    [
      [26, 285],
      [26, 365],
    ],
    "tapping",
  ),
  path(
    `M433 215V285M467 215V285${zig(433, 285, 360, -1)}M467 285${zig(467, 285, 360, 1).slice(1 + "467 285".length)}M433 357H467`,
    {
      part: "tapping",
      tone: "action",
    },
  ),
  text(605, 250, "tapping", { part: "tapping" }),
];

const seats: Draw = [
  hole(
    112,
    [
      [44, 170],
      [44, 225],
      [16, 225],
      [16, 310],
    ],
    "bore",
  ),
  path("M98 60V120H70V221H98V262H126V221H154V120H126V60", {
    part: "bore",
    tone: "action",
  }),
  text(112, 345, "counterbore", { part: "bore" }),
  hole(
    340,
    [
      [50, 170],
      [16, 215],
      [16, 310],
    ],
    "sink",
  ),
  path("M326 60V120H292V170L326 214H354L388 170V120H354V60", {
    part: "sink",
    tone: "action",
  }),
  text(340, 345, "countersink", { part: "sink" }),
  hole(
    568,
    [
      [56, 170],
      [56, 182],
      [16, 182],
      [16, 310],
    ],
    "face",
  ),
  path("M554 60V120H514V179H554V230H582V179H622V120H582V60", {
    part: "face",
    tone: "action",
  }),
  text(568, 345, "spot face", { part: "face" }),
];

const lesson: Lesson = {
  id: "drilling",
  course: "ME 2255",
  title: "Drilling: the twist drill and its jobs",
  topics: ["Drilling"],
  asked:
    "The twist drill came in three finals for 3 or 4 marks, and the operations came in three finals and a class test.",
  recap: "write",
  stages: {
    drill: {
      label:
        "A twist drill. From the left: the flat tang, the taper shank, and the body with two spiral flutes. At the tip on the right are the lips.",
      draw: drill,
    },
    tip: {
      label:
        "The tip of a drill. From the side you see the point angle of 118 degrees and the helix angle. From below you see two lips, joined by the short chisel edge.",
      draw: tip,
    },
    angles: {
      head: ["Angle", "Usual", "Between"],
      rows: [
        ["Point", "118°", "the lips"],
        ["Helix", "30°", "flute, axis"],
        ["Clearance", "12°", "heel, work"],
        ["Chisel edge", "120° to 135°", "it, the lip"],
      ],
    },
    holes: {
      label:
        "Four jobs cut open. Drilling makes a hole, reaming makes it smooth and exact, boring makes it larger, tapping cuts a thread into it.",
      draw: holes,
    },
    seats: {
      label:
        "Three jobs at the mouth of a hole. A counterbore is a wide step with a flat bottom, a countersink is a cone, a spot face is only a shallow flat ring.",
      draw: seats,
    },
    write: {
      points: [
        "Tang, shank, body, flutes, land, lips",
        "Lips cut, the chisel edge only pushes",
        "Point 118°, helix 30°, clearance 12°",
        "Drill, ream, bore, tap",
        "Counterbore, countersink, spot face",
      ],
    },
  },
  scenes: [
    {
      id: "drill",
      title: "The twist drill",
      lines: [
        {
          say: "A twist drill does two jobs at once. The tip cuts, and the body carries the chips out of the hole.",
          cue: "drill:body,lips,flutes",
        },
        {
          say: "The shank sits in the machine. A cone holds by friction. The flat tang at its end lets you push the drill out again.",
          cue: "drill:shank,tang",
        },
        {
          say: "Two spiral grooves run up the body. These flutes lift the chips out, and let the coolant in.",
          cue: "drill:flutes",
        },
        {
          say: "Between the flutes are the lands. Only their narrow edge, the margin, touches the wall. It guides the drill.",
          cue: "drill:land,body",
        },
        {
          say: "Now look at the tip from below. Two lips do the cutting. The short chisel edge joins them, and it only pushes the metal aside.",
          cue: "tip:lips,chisel,below",
        },
      ],
      stop: {
        question: "Which part of the drill does not really cut?",
        choices: [
          "The chisel edge",
          "The left lip",
          "The right lip",
          "Both lips",
        ],
        answer: 0,
        because:
          "In the middle the speed is almost zero, and the edge is blunt. It pushes the metal aside and takes much of the force.",
      },
    },
    {
      id: "angles",
      title: "Its angles",
      lines: [
        {
          say: "The angle between the two lips is the point angle. For mild steel it is a hundred and eighteen degrees.",
          cue: "tip:point",
        },
        {
          say: "Hard metal wants a flatter tip, because the lips are then shorter and stronger. Soft plastic wants a sharper one.",
          cue: "tip:point,side",
        },
        {
          say: "The helix angle lies between the flute and the axis. It works like the rake of a tool, and moves the chips up.",
          cue: "tip:helix",
        },
        {
          say: "Behind each lip the metal falls away by about twelve degrees. This is the lip clearance, or the drill would only rub.",
          cue: "angles",
        },
      ],
    },
    {
      id: "jobs",
      title: "More than making holes",
      lines: [
        {
          say: "A drilled hole is a little too large and rough. A reamer takes off a last thin layer, and makes it exact and smooth.",
          cue: "holes:drilling,reaming",
        },
        {
          say: "Boring makes a hole larger with one single edge, and it also corrects its position. A tap cuts a thread.",
          cue: "holes:boring,tapping",
        },
        {
          say: "Three more jobs give a screw its seat. A counterbore is a wide step with a flat bottom. The screw head goes into it.",
          cue: "seats:bore",
        },
        {
          say: "A countersink is a cone, for a screw with a conical head.",
          cue: "seats:sink",
        },
        {
          say: "On a rough casting a washer would not lie flat. So you only clean a small ring around the hole. This is spot facing.",
          cue: "seats:face",
        },
      ],
      stop: {
        question:
          "A hole must be exactly 20 mm, and very smooth. What do you do?",
        choices: [
          "Drill it with 20 mm, very slowly",
          "Drill it a little smaller, then ream it",
          "Ream it, then drill it with 20 mm",
          "Drill it a little smaller, then countersink it",
        ],
        answer: 1,
        because:
          "A reamer can only take off a thin layer. The drill leaves a few tenths of a millimetre for it.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the drill lying on its side, and name the parts from the tang to the lips.",
          cue: "write:1",
        },
        {
          say: "Describe each part by its job. The lips cut, the flutes lift the chips, the land guides.",
          cue: "write:2",
        },
        {
          say: "Give the angles with their usual values.",
          cue: "write:3",
        },
        {
          say: "For the operations, draw a small cut through each hole. The shape of the hole explains the job.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    sort(
      rand,
      "Which seat does the screw need?",
      {
        Counterbore: ["A cylindrical head that must not stick out"],
        Countersink: ["A conical head, flush with a thin plate"],
        "Spot face": [
          "A washer on a rough casting",
          "A nut on a slightly curved surface",
        ],
      },
      "Flat step for a cylindrical head, cone for a conical head, and a clean flat ring for washers and nuts.",
    ),
    order(
      rand,
      "A thread M10 with a cone at its mouth goes into a steel block. Put the steps in order.",
      [
        "Mark the centre with a punch",
        "Drill the hole for the thread",
        "Countersink the mouth",
        "Cut the thread with a tap",
      ],
      "The hole for the tap is smaller than the thread. The cone comes before the tap, so the tap starts straight.",
    ),
    sort(
      rand,
      "Which part of the drill has this job?",
      {
        Flutes: ["Carry the chips out", "Bring the coolant down"],
        Lips: ["Cut the metal"],
        Land: ["Guides the drill in the hole"],
        Tang: ["Helps to push the drill out"],
      },
      "Each element of the drill has one job. In the exam, write this job behind its name.",
    ),
    choice(
      rand,
      rand.of([
        "What is the point angle of a drill for mild steel?",
        "Which point angle do most drills in a shop have?",
      ]),
      ["118°", "90°", "60°", "150°"],
      "118° is the common value. Hard metals get 130° to 140°, soft plastics 60° to 90°.",
    ),
    choice(
      rand,
      "A drill rubs and gets blue, but it does not cut. Which angle is wrong?",
      [
        "The lip clearance is too small",
        "The helix angle is too large",
        "The point angle is 118°",
        "The taper of the shank is too flat",
      ],
      "Without clearance the metal behind the lip touches the work first. The lip can't get in.",
    ),
    choice(
      rand,
      "Why does a large drill often follow a small one?",
      [
        "The small hole makes room for the chisel edge",
        "The small hole cools the large drill",
        "The large drill has no lips",
        "The large drill can't carry chips",
      ],
      "The chisel edge needs most of the force. In a small hole it has nothing to push.",
    ),
  ],
  written: [
    () => ({
      ask: "Sketch a twist drill, name its elements, and give the job of each.",
      guide: [
        [1, "Sketch with tang, shank, body, flutes, tip"],
        [1, "Shank: held in the machine. Tang: to push the drill out"],
        [1, "Flutes: carry chips out, let coolant in. Land: guides the drill"],
        [1, "Lips: cut. Chisel edge: joins the lips and pushes metal aside"],
      ],
      figure: { label: "A twist drill from the side.", draw: drill },
    }),
    () => ({
      ask: "Name six operations of a drilling machine, and explain them with small sketches.",
      guide: [
        [1, "Drilling: a hole in solid metal. Reaming: exact and smooth"],
        [1, "Boring: larger, with a single edge. Tapping: a thread"],
        [1, "Counterboring: flat step. Countersinking: cone"],
        [1, "Spot facing: a flat ring. Sketches with the shape of the hole"],
      ],
      figure: { label: "Counterbore, countersink and spot face.", draw: seats },
    }),
  ],
  past: {
    test: ["f0c2cf90-f14c-4542-95a5-32c1c3f57eaf"],
    final: [
      "94aa0283-6b43-4a2a-b756-ca7c72b22562",
      "c60fc816-9d5f-45fa-b678-101837b02183",
      "38386fd1-3259-45a8-8d3d-9bb5bf3c4b28",
      "43a8cf9c-5e97-4a35-af99-664dbf4d9692",
    ],
  },
};
export default lesson;
