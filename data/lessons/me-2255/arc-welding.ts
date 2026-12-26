import { arrow, box, circle, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, edge, melt, rect, sand, tag } from "./parts";

/** Two upright plates with the pool between them, seen from the front. */
const slagWeld: Draw = [
  cut([rect(120, 60, 150, 300), rect(380, 60, 150, 300)], { part: "plates" }),
  cut([rect(272, 250, 106, 110)], { part: "weld", back: true }),
  melt(rect(272, 205, 106, 45), { part: "metal" }),
  path(
    "M272 130H378V205H272zM285 150h24M322 150h24M300 170h24M338 170h24M285 190h24M322 190h24",
    {
      part: "slag",
    },
  ),
  path("M319 -5V160M331 -5V160", { part: "wire", tone: "action" }),
  arrow(300, 0, 300, 50, { part: "wire", tone: "action" }),
  tag(60, 130, "slag", [94, 130, 284, 170], { part: "slag" }),
  tag(60, 230, "metal", [102, 230, 290, 228], { part: "metal" }),
  tag(60, 320, "weld", [98, 320, 300, 310], { part: "weld" }),
  text(400, 22, "wire", { part: "wire", at: "start", tone: "action" }),
  arrow(605, 330, 605, 120, { part: "up", tone: "action" }),
  text(605, 85, "rises", { part: "up", tone: "action" }),
  text(330, 392, "copper shoes in front and behind", { part: "shoes" }),
];

const tig: Draw = [
  cut([rect(40, 300, 270, 50), rect(350, 300, 290, 50)], { part: "plates" }),
  path("M308 300C320 288 342 288 352 300L344 350H316z", {
    part: "pool",
    tone: "action",
    fill: true,
  }),
  path("M262 60V200L290 235M398 60V200L370 235M262 60H290M398 60H370", {
    part: "nozzle",
  }),
  path("M320 20H340V232L330 256L320 232z", { part: "tungsten", fill: true }),
  path("M282 70V215L300 288M378 70V215L360 288", { part: "gas", moves: true }),
  path("M330 258L322 292H338z", { part: "arc", tone: "action", fill: true }),
  path("M560 180L362 288M566 192L370 296", { part: "rod" }),
  tag(480, 24, "tungsten", [410, 24, 342, 50], { part: "tungsten" }),
  tag(130, 110, "argon", [175, 110, 276, 130], { part: "gas" }),
  text(590, 160, "filler rod", { part: "rod" }),
  tag(180, 236, "arc", [212, 240, 318, 278], { part: "arc" }),
  text(180, 390, "aluminium", { part: "plates" }),
];

/** Flux powder on both sides of the wire, with a hollow for the arc. */
const heap: Parameters<typeof sand>[0] = [
  [
    [225, 240],
    [285, 165],
    [388, 165],
    [388, 232],
    [362, 246],
    [350, 284],
    [300, 258],
  ],
  [
    [408, 165],
    [510, 165],
    [570, 289],
    [462, 289],
    [440, 248],
    [408, 232],
  ],
];

const lesson: Lesson = {
  id: "arc-welding",
  course: "ME 2255",
  title: "Arc welding: electrodes, TIG, MIG and thick plates",
  topics: ["Arc", "TIG", "MIG", "Submerged"],
  asked:
    "Finals ask one part of 4 to 6 marks: arc against gas, TIG for aluminium, or a very thick plate. A class test asked about electrodes that don't melt.",
  recap: "write",
  stages: {
    arc: {
      label:
        "A power source is connected to a plate and to an electrode. Between the tip of the electrode and the plate burns an arc, and a pool of metal lies below it.",
      draw: [
        box(30, 130, 130, 110, ["power"], { part: "source" }),
        path("M95 130V60H430V80M95 240V345H250", { part: "source" }),
        cut([rect(250, 320, 370, 55)], { part: "plate" }),
        path("M418 80H442V230H418z", { part: "electrode" }),
        path("M424 232L400 318H460L436 232z", {
          part: "arc",
          tone: "action",
          fill: true,
        }),
        path("M380 320C390 342 470 342 480 320z", {
          part: "pool",
          tone: "action",
          fill: true,
        }),
        text(535, 150, "electrode", { part: "electrode" }),
        text(530, 262, "6000 °C", { part: "arc", tone: "action" }),
        text(340, 262, "arc", { part: "arc", tone: "action" }),
        text(435, 400, "plate", { part: "plate" }),
      ],
    },
    stick: {
      label:
        "A coated electrode seen close. Its wire melts and drops into the pool. The coating makes gas around the arc and a layer of slag on the finished weld.",
      draw: [
        cut([rect(40, 290, 600, 70)], { part: "plate" }),
        path("M40 292V268C120 252 250 256 330 292z", { part: "weld" }),
        path(
          "M40 266V248C130 232 260 236 345 288L330 290C250 252 120 250 40 266z",
          {
            part: "slag",
            fill: true,
          },
        ),
        path("M330 292C350 330 420 330 440 292z", {
          part: "pool",
          tone: "action",
          fill: true,
        }),
        path("M440 60L382 220L402 228L462 68z", { part: "wire" }),
        path("M424 54L366 214L382 220L440 60zM462 68L402 228L418 234L478 74z", {
          part: "coating",
          fill: true,
        }),
        path("M384 232L372 292H402L398 236z", {
          part: "arc",
          tone: "action",
          fill: true,
        }),
        path(
          "M360 218C318 250 310 270 312 286M424 238C458 262 470 276 470 288",
          {
            part: "gas",
            moves: true,
          },
        ),
        tag(290, 60, "coating", [345, 66, 412, 90], { part: "coating" }),
        text(530, 120, "wire", { part: "wire" }),
        text(560, 250, "gas", { part: "gas", tone: "action" }),
        text(130, 200, "slag", { part: "slag" }),
        text(400, 392, "pool", { part: "pool" }),
      ],
    },
    electrodes: {
      head: ["Melts away", "Does not melt"],
      rows: [
        ["stick, MIG, submerged", "TIG, plasma, carbon"],
        ["is its own filler", "separate filler rod"],
        ["fast, thick plate", "slow, thin sheet"],
        ["more heat, more filler", "heat without filler"],
      ],
    },
    tig: {
      label:
        "A TIG torch. A tungsten electrode in the middle, argon flowing around it, an arc to the aluminium, and a filler rod that comes from the side.",
      draw: tig,
    },
    mig: {
      label:
        "A MIG torch. A wire runs from a reel between two rollers, through the torch, and melts in the arc. Gas flows around it.",
      draw: [
        cut([rect(40, 310, 270, 50), rect(350, 310, 290, 50)], {
          part: "plates",
        }),
        path("M308 310C320 296 342 296 352 310L344 360H316z", {
          part: "pool",
          tone: "action",
          fill: true,
        }),
        circle(560, 90, 62, [], { part: "reel" }),
        circle(560, 90, 12, [], { part: "reel" }),
        path("M560 28C480 20 330 0 330 90V280", {
          part: "wire",
          tone: "action",
        }),
        circle(312, 120, 17, [], { part: "rollers" }),
        circle(348, 120, 17, [], { part: "rollers" }),
        path("M272 160V225L300 258M388 160V225L360 258", { part: "nozzle" }),
        path("M290 165V230L304 298M370 165V230L356 298", {
          part: "gas",
          moves: true,
        }),
        path("M330 282L320 304H340z", {
          part: "arc",
          tone: "action",
          fill: true,
        }),
        text(560, 185, "wire reel", { part: "reel" }),
        text(200, 120, "rollers", { part: "rollers" }),
        text(200, 205, "gas", { part: "gas", tone: "action" }),
      ],
    },
    sub: {
      label:
        "Submerged arc welding. A bare wire goes down into a heap of flux powder on the plate. The arc and the pool are hidden under it. Behind them lies the weld with a layer of slag.",
      draw: [
        cut([rect(40, 290, 600, 70)], { part: "plate" }),
        path("M40 292V268C120 252 250 256 330 292z", { part: "weld" }),
        path(
          "M40 266V248C130 232 260 236 345 288L330 290C250 252 120 250 40 266z",
          { part: "slag", fill: true },
        ),
        path("M330 292C350 330 440 330 460 292z", {
          part: "pool",
          tone: "action",
          fill: true,
        }),
        sand(heap, { part: "flux" }),
        edge(heap, { part: "flux" }),
        path("M390 10V248H406V10", { part: "wire", tone: "action" }),
        arrow(365, 40, 365, 105, { part: "wire", tone: "action" }),
        path("M392 254L376 290H420L404 254z", {
          part: "arc",
          tone: "action",
          fill: true,
        }),
        text(455, 40, "wire", { part: "wire", tone: "action" }),
        text(605, 190, "flux", { part: "flux" }),
        tag(150, 110, "arc, hidden", [225, 126, 384, 276], {
          part: "arc",
          tone: "action",
        }),
        text(110, 205, "slag", { part: "slag" }),
        text(395, 392, "pool", { part: "pool" }),
        text(110, 392, "weld", { part: "weld" }),
      ],
    },
    thick: {
      label:
        "Electroslag welding. Two thick plates stand upright with a gap. A wire goes into a bath of hot slag. Under it lies liquid metal, and under that the finished weld. Everything moves up.",
      draw: slagWeld,
    },
    versus: {
      head: ["", "Arc", "Gas"],
      rows: [
        ["Heat", "6000 °C", "3100 °C"],
        ["Speed", "fast", "slow"],
        ["Bending", "less", "more"],
        ["Best for", "thick plate", "thin, repair"],
      ],
    },
    write: {
      points: [
        "Arc: hot, fast, narrow. Gas: slow, wide heat",
        "TIG: tungsten stays, separate filler, argon",
        "Aluminium: argon and AC beat its oxide",
        "MIG: wire is electrode and filler",
        "75 mm in one pass: electroslag, upright",
      ],
    },
  },
  scenes: [
    {
      id: "arc",
      title: "Heat from an arc",
      lines: [
        {
          say: "Touch a plate with an electrode, and lift it a little. The current jumps the gap, and an arc burns there.",
          cue: "arc:source,electrode,arc",
        },
        {
          say: "The arc has about six thousand degrees. It melts the plate below it at once, in a small spot.",
          cue: "arc:arc,pool,plate",
        },
        {
          say: "With a stick electrode, the wire melts too, and drops into the pool. So it is also the filler.",
          cue: "stick:wire,pool,arc",
        },
        {
          say: "Its coating burns to gas, which keeps the air away. The rest becomes slag, a cover for the hot weld.",
          cue: "stick:coating,gas,slag",
        },
        {
          say: "Compare it with gas welding. The arc is hotter and faster, and bends the plates less. The flame is slower, but fine for thin sheet.",
          cue: "versus",
        },
      ],
    },
    {
      id: "tig",
      title: "TIG, the clean one",
      lines: [
        {
          say: "An electrode of tungsten doesn't melt. Then the filler comes from a separate rod, and argon keeps the air away. This is TIG welding.",
          cue: "tig:tungsten,rod,gas",
        },
        {
          say: "The welder controls the heat and the filler separately. The weld is clean, with no slag, even on thin sheet.",
          cue: "electrodes",
        },
        {
          say: "Why is it the best for aluminium? Aluminium has a skin of oxide that melts at about two thousand degrees. The metal itself melts at six hundred and sixty.",
          cue: "tig:plates,pool",
        },
        {
          say: "Alternating current breaks this skin, and argon stops a new one. No flux is needed that could eat the metal later.",
          cue: "tig:arc,gas,plates",
        },
      ],
      stop: {
        question: "What is the price of an electrode that does not melt?",
        choices: [
          "A slow weld, with a separate filler rod",
          "A thick layer of slag on the weld",
          "Much more spatter around the weld",
          "It can only join thick plates",
        ],
        answer: 0,
        because:
          "Nothing is added by the electrode, so the second hand has to feed a rod. That takes time and skill.",
      },
    },
    {
      id: "mig",
      title: "MIG, the fast one",
      lines: [
        {
          say: "For thicker plates that is too slow. In MIG welding a thin wire is the electrode. Rollers push new wire in as fast as it melts.",
          cue: "mig:reel,rollers,wire",
        },
        {
          say: "Gas protects the arc here too. There is no slag and no change of sticks, so a robot can do it.",
          cue: "mig:gas,arc,wire",
        },
        {
          say: "In submerged arc welding, the bare wire burns under a thick layer of flux powder. You see no light, and nothing sprays.",
          cue: "sub:flux,wire,arc",
        },
        {
          say: "The flux near the arc melts to slag. This is for long, straight welds on thick plates that lie flat.",
          cue: "sub:slag,weld,pool,plate",
        },
      ],
      stop: {
        question: "Which part does two jobs in MIG welding?",
        choices: [
          "The gas, it cools and it melts",
          "The nozzle, it holds and it feeds",
          "The rollers, they push and they heat",
          "The wire, it is electrode and filler",
        ],
        answer: 3,
        because:
          "The arc burns from the end of the wire, and the wire melts into the pool.",
      },
    },
    {
      id: "thick",
      title: "A very thick plate",
      lines: [
        {
          say: "How do you join plates of seventy five millimetres in one single pass? Stand them upright, with a gap, and use electroslag welding.",
          cue: "thick:plates",
        },
        {
          say: "An arc starts it and melts flux to slag. Then the arc goes out. The current now flows through the slag, and heats it like a resistor.",
          cue: "thick:slag,wire",
          formula: "H = I^2Rt",
        },
        {
          say: "The hot slag melts the wire and the edges. The metal sinks down and freezes, while the wire and two copper shoes move up.",
          cue: "thick:metal,weld,up,shoes",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Arc against gas: write heat, speed, bending and use.",
          cue: "write:1",
        },
        {
          say: "For TIG, draw the torch. Name the tungsten, the argon and the separate rod. Then give the reasons for aluminium.",
          cue: "write:3",
        },
        {
          say: "In MIG the wire does both jobs.",
          cue: "write:4",
        },
        {
          say: "And for a very thick plate, write electroslag: upright, slag bath, copper shoes, one pass.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    sort(
      rand,
      "Does the electrode melt?",
      {
        "It melts": ["Stick welding", "MIG welding", "Submerged arc welding"],
        "It stays": ["TIG welding", "Carbon arc welding", "Plasma arc welding"],
      },
      "Tungsten and carbon stay. A steel wire or stick melts into the weld.",
    ),
    choice(
      rand,
      "Why is TIG preferred for aluminium sheet?",
      [
        "The arc breaks the oxide skin, and argon stops a new one",
        "The tungsten mixes with the aluminium and makes it strong",
        "The slag protects the soft metal while it cools",
        "The flame is cool enough for a metal that melts at 660 °C",
      ],
      "The oxide melts at about 2050 °C. If it stays on the pool, the edges can't run together.",
    ),
    sort(
      rand,
      "TIG or MIG?",
      {
        TIG: [
          "The filler rod is held in the other hand",
          "Thin stainless sheet, very clean",
        ],
        MIG: ["A robot welds car frames quickly", "Rollers push the wire"],
      },
      "TIG is slow and clean. MIG is fast, because its own wire fills the gap.",
    ),
    order(
      rand,
      "Electroslag welding of a thick plate. Put it in order.",
      [
        "Set the plates upright with a gap",
        "Strike an arc under the flux",
        "Slag melts, and the arc goes out",
        "The hot slag melts wire and edges",
        "Wire and copper shoes move up",
      ],
      "The arc is only the start. After that the resistance of the slag makes the heat.",
    ),
    choice(
      rand,
      "What does the coating of a stick electrode do?",
      [
        "It makes gas and slag that keep the air away",
        "It carries the current to the plate",
        "It makes the wire melt later than the plate",
        "It fills the gap instead of the wire",
      ],
      "Oxygen and nitrogen from the air would make the weld full of holes and brittle.",
    ),
    choice(
      rand,
      "A cracked pipe in a village has to be repaired, and there is no electricity. What do you take?",
      [
        "Gas welding, because it needs only two bottles",
        "TIG welding, because it is the cleanest",
        "MIG welding, because it is the fastest",
        "Electroslag welding, because one pass is enough",
      ],
      "All the others need a strong source of current. The flame is slow, but it works everywhere.",
    ),
  ],
  written: [
    () => ({
      ask: "Why is TIG welding preferred for aluminium? Draw the torch and give your reasons.",
      guide: [
        [
          1,
          "Sketch: tungsten electrode, gas nozzle, argon, arc, separate filler rod",
        ],
        [
          1,
          "Oxide melts at about 2050 °C, aluminium at 660 °C. AC breaks the oxide and cleans the pool",
        ],
        [1, "Argon keeps the air away, so no new oxide and no gas holes"],
        [
          1,
          "No flux to eat the metal, heat is easy to control, so thin sheet does not burn through",
        ],
      ],
      figure: {
        label:
          "A TIG torch over two aluminium plates with tungsten, argon, arc and filler rod.",
        draw: tig,
      },
    }),
    () => ({
      ask: "Two plates of 80 mm have to be butt welded in one pass. Choose a process and explain it with a sketch.",
      guide: [
        [
          1,
          "Electroslag welding. An ordinary arc would need many passes for this thickness",
        ],
        [
          1,
          "Plates upright, square edges, a gap of about 25 to 35 mm, starting block below",
        ],
        [1, "Copper shoes, cooled by water, close the front and the back"],
        [1, "The arc melts flux to slag, and then the slag puts it out"],
        [
          1,
          "$H = I^2Rt$ in the slag melts the wire and the edges; metal sinks and freezes from below",
        ],
        [1, "Sketch with wire, slag, liquid metal, weld and shoes"],
      ],
      figure: {
        label:
          "Electroslag welding with plates, wire, slag, liquid metal and weld.",
        draw: slagWeld,
      },
    }),
  ],
  past: {
    test: ["3b1d8214-969d-4b7c-82df-99b4aca7044c"],
    final: [
      "215b92fa-2a77-4cb7-a221-f1a2f539ff57",
      "8b5df6b7-50bc-4524-a06b-fbb060cd96a6",
      "895be5a9-5425-42ce-9890-e67058130adb",
    ],
  },
};
export default lesson;
