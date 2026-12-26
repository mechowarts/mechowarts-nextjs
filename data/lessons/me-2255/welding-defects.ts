import { arrow, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, oval, rect, tag, type Point } from "./parts";

/** A butt weld cut across, with its middle at x and the plate top at y. */
const bead = (x: number, y: number, part: string, name: string): Draw => {
  const plate = (side: 1 | -1): Point[] => [
    [x + side * 135, y],
    [x + side * 50, y],
    [x + side * 14, y + 74],
    [x + side * 135, y + 74],
  ];
  return [
    cut([plate(-1), plate(1)], { part }),
    path(
      `M${x - 50} ${y}Q${x} ${y - 30} ${x + 50} ${y}L${x + 14} ${y + 74}H${x - 14}z`,
      { part, tone: "action" },
    ),
    text(x, y + 104, name, { part }),
  ];
};

const defects: Draw = [
  bead(165, 45, "porosity", "porosity"),
  [
    [140, 55, 6],
    [165, 42, 5],
    [186, 60, 6],
    [158, 74, 7],
    [176, 88, 5],
    [162, 102, 5],
  ].map(([x, y, r]) =>
    path(
      `M${oval(x, y, r)
        .map((point) => point.join(" "))
        .join("L")}z`,
      {
        part: "porosity",
        fill: true,
      },
    ),
  ),
  bead(515, 45, "fusion", "no fusion"),
  path("M563 45L528 119H538L573 45z", { part: "fusion", fill: true }),
  bead(165, 245, "hot", "hot crack"),
  path("M165 232L170 250L160 266L168 284L161 302L166 316", { part: "hot" }),
  path("M167 232L173 250L163 266L171 284L164 302L168 316", { part: "hot" }),
  bead(515, 245, "slag", "slag"),
  path("M496 266l18 -7l12 9l-14 9zM508 296l12 -4l7 8l-12 5z", {
    part: "slag",
    fill: true,
  }),
];

const bend: Draw = [
  // Across the weld
  path("M30 20H310V145H30z", { part: "across", dashed: true }),
  path("M30 37H310V128H30z", { part: "across" }),
  path("M30 78H310V88H30z", { part: "across", tone: "action", fill: true }),
  arrow(100, 48, 100, 72, { part: "across", tone: "action" }),
  arrow(100, 118, 100, 94, { part: "across", tone: "action" }),
  text(170, 172, "narrower", { part: "across" }),
  // Along the weld
  path("M365 20H665V145H365z", { part: "along", dashed: true }),
  path("M385 20H645V145H385z", { part: "along" }),
  path("M385 78H645V88H385z", { part: "along", tone: "action", fill: true }),
  arrow(400, 110, 470, 110, { part: "along", tone: "action" }),
  arrow(630, 110, 560, 110, { part: "along", tone: "action" }),
  text(515, 172, "shorter", { part: "along" }),
  // Angular
  path("M30 270L148 304L154 326L24 290zM310 270L192 304L186 326L316 290z", {
    part: "angle",
  }),
  path("M148 304Q170 292 192 304L186 326H154z", {
    part: "angle",
    tone: "action",
    fill: true,
  }),
  path("M20 326H320", { part: "angle", dashed: true }),
  text(170, 372, "angular", { part: "angle" }),
  // Bowing
  path("M370 270Q515 335 660 270L666 290Q515 357 364 290z", { part: "bow" }),
  path("M370 268Q515 333 660 268", { part: "bow", tone: "action" }),
  path("M364 326H666", { part: "bow", dashed: true }),
  text(515, 372, "bowing", { part: "bow" }),
];

const lesson: Lesson = {
  id: "welding-defects",
  course: "ME 2255",
  title: "Welding defects and distortion",
  topics: ["Welding"],
  asked:
    "Three of the last five finals had a part on it for 3 or 4 marks, and one class test for 9: causes and remedies of a few defects.",
  recap: "write",
  stages: {
    good: {
      label:
        "A good butt weld cut across. The weld fills the groove between two plates and is joined to both.",
      draw: [
        cut(
          [
            [
              [40, 150],
              [270, 150],
              [322, 270],
              [40, 270],
            ],
            [
              [640, 150],
              [410, 150],
              [358, 270],
              [640, 270],
            ],
          ],
          { part: "plate" },
        ),
        path("M270 150Q340 105 410 150L358 270H322z", {
          part: "weld",
          tone: "action",
          fill: true,
        }),
        path("M225 150L300 270M455 150L380 270", {
          part: "zone",
          dashed: true,
        }),
        text(340, 70, "weld", { part: "weld", tone: "action" }),
        text(130, 320, "plate", { part: "plate" }),
        tag(500, 330, "heated zone", [470, 312, 410, 225], { part: "zone" }),
      ],
    },
    defects: {
      label:
        "Four bad welds cut across. One is full of small round holes. One has an open gap along the side of the groove. One has a crack down its middle. One holds pieces of slag.",
      draw: defects,
    },
    under: {
      label:
        "A butt weld cut across. On both sides of the weld a small groove is left in the plate, right beside the edge of the weld.",
      draw: [
        cut(
          [
            [
              [40, 150],
              [232, 150],
              [252, 182],
              [278, 168],
              [322, 270],
              [40, 270],
            ],
            [
              [640, 150],
              [448, 150],
              [428, 182],
              [402, 168],
              [358, 270],
              [640, 270],
            ],
          ],
          { part: "plate" },
        ),
        path("M278 168Q340 90 402 168L358 270H322z", {
          part: "weld",
          tone: "action",
          fill: true,
        }),
        path("M232 150L252 182L278 168M448 150L428 182L402 168", {
          part: "groove",
          tone: "action",
        }),
        tag(130, 60, "undercut", [165, 78, 252, 164], {
          part: "groove",
          tone: "action",
        }),
        text(340, 75, "weld", { part: "weld" }),
        text(130, 320, "plate", { part: "plate" }),
      ],
    },
    cures: {
      head: ["Defect", "Cause", "Remedy"],
      rows: [
        ["Porosity", "damp, dirt", "clean, dry"],
        ["No fusion", "low current", "more heat"],
        ["Slag", "not cleaned", "chip it off"],
        ["Undercut", "high current", "less, slower"],
        ["Hot crack", "held, sulphur", "preheat"],
      ],
    },
    tear: {
      label:
        "A plate stands on a thick plate and is welded on both sides. The welds pull upward, and the thick plate opens in steps along its layers.",
      draw: [
        cut([rect(60, 230, 560, 120)], { part: "plate", gap: 26 }),
        cut([rect(300, 30, 80, 200)], { part: "upper", back: true }),
        path("M300 170V230H240zM380 170V230H440z", {
          part: "weld",
          tone: "action",
          fill: true,
        }),
        path("M225 262H290V276H350V262H410V278H460", {
          part: "tear",
        }),
        path("M225 266H286V280H354V266H406V282H460", {
          part: "tear",
        }),
        arrow(210, 215, 210, 130, { part: "pull", tone: "action" }),
        arrow(470, 215, 470, 130, { part: "pull", tone: "action" }),
        text(570, 170, "shrinks", { part: "pull", tone: "action" }),
        text(340, 390, "opens in steps", { part: "tear" }),
      ],
    },
    bend: {
      label:
        "Four kinds of distortion. The plates get narrower across the weld. They get shorter along it. They tilt up on both sides. A long plate bends like a bow.",
      draw: bend,
    },
    write: {
      points: [
        "Porosity: gas holes. Clean, dry, shield",
        "No fusion: weld only lies there. More heat",
        "Hot crack: tears while it freezes. Preheat",
        "Lamellar tear: plate opens in steps",
        "Distortion: narrower, shorter, angular, bowing",
      ],
    },
  },
  scenes: [
    {
      id: "why",
      title: "Why welds go wrong",
      lines: [
        {
          say: "A good weld fills the groove, and is one piece with both plates. It is a tiny casting, made in a few seconds.",
          cue: "good:weld,plate",
        },
        {
          say: "So it has the troubles of a casting: gas, dirt, shrinking. And the cold plates around it hold it tight.",
          cue: "good:zone,plate,weld",
        },
      ],
    },
    {
      id: "holes",
      title: "Holes and gaps",
      lines: [
        {
          say: "Porosity means small round gas holes. Air, damp electrodes, oil or rust brought gas into the pool.",
          cue: "defects:porosity",
        },
        {
          say: "The remedy: clean the edges, dry the electrodes, and keep the gas shield still.",
          cue: "cures:1",
        },
        {
          say: "Incomplete fusion is worse, since you can't see it. The weld metal lies on the plate, but it never melted together with it.",
          cue: "defects:fusion",
        },
        {
          say: "The current was too low, or the torch moved too fast. Use more current, a wider groove, and aim at the side walls.",
          cue: "cures:2",
        },
        {
          say: "Slag stays inside when a pass is welded over an old one that nobody has cleaned.",
          cue: "defects:slag",
        },
        {
          say: "An undercut is a groove beside the weld. The arc melted the plate there, and no metal filled it. Use less current, and move slower.",
          cue: "under:groove,plate",
        },
      ],
      stop: {
        question:
          "A weld looks fine from above but breaks off along the side of the groove. What was it?",
        choices: [
          "Porosity",
          "Incomplete fusion",
          "Hot cracking",
          "Slag in the middle",
        ],
        answer: 1,
        because:
          "The weld metal was only lying on the wall of the groove. Nothing held the two together.",
      },
    },
    {
      id: "cracks",
      title: "Cracks",
      lines: [
        {
          say: "A hot crack runs down the middle of the weld. The last metal is still liquid when the weld shrinks, and it is pulled apart.",
          cue: "defects:hot",
        },
        {
          say: "Sulphur makes it worse, and so does a tight clamp. Preheat the plates, use a better filler, and make a thicker first pass.",
          cue: "cures:5",
        },
        {
          say: "Lamellar tearing is in the plate, not in the weld. Rolled plate has thin layers of dirt inside it.",
          cue: "tear:plate,tear",
        },
        {
          say: "When a weld pulls across these layers, the plate opens in steps. Use cleaner steel, or a joint that pulls along the plate.",
          cue: "tear:pull,weld,tear",
        },
      ],
    },
    {
      id: "bend",
      title: "Distortion",
      lines: [
        {
          say: "Even a sound weld shrinks. In a butt joint the plates come closer together. That is transverse shrinkage.",
          cue: "bend:across",
        },
        {
          say: "The weld also gets shorter along its length, and long thin plates may then become wavy.",
          cue: "bend:along",
        },
        {
          say: "A groove is wider at the top, so the top shrinks more. The plates tilt up. This is angular distortion.",
          cue: "bend:angle",
        },
        {
          say: "And a long part can bend like a bow, because the weld pulls only on one side.",
          cue: "bend:bow",
        },
        {
          say: "To fight it, weld from both sides, clamp the plates, or tilt them the other way before you start.",
          cue: "bend",
        },
      ],
      stop: {
        question:
          "Why does a groove on both sides of the plate reduce angular distortion?",
        choices: [
          "It needs no filler metal",
          "It makes the plates hotter",
          "It lets the gas go out faster",
          "Both sides pull with the same force",
        ],
        answer: 3,
        because:
          "The top pulls the plates up and the bottom pulls them down. The two tilts cancel.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw a small section for each defect. Then give two causes and two remedies.",
          cue: "write",
        },
        {
          say: "Gas makes porosity. Too little heat makes incomplete fusion.",
          cue: "write:2",
        },
        {
          say: "Shrinking makes hot cracks, and it opens dirty plate in steps.",
          cue: "write:4",
        },
        {
          say: "And distortion has four forms: narrower, shorter, angular, and bowing.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    sort(
      rand,
      "What is the cause?",
      {
        Porosity: [
          "The electrodes had stood in the rain",
          "Wind blew the shielding gas away",
        ],
        "Incomplete fusion": ["The current was too low for this plate"],
        "Hot crack": ["Steel with much sulphur was clamped tightly"],
        Slag: ["The first pass was not chipped clean"],
      },
      "Water and air bring gas. Too little heat leaves the wall solid. Shrinking opens a crack.",
    ),
    choice(
      rand,
      "What is the difference between porosity and incomplete fusion?",
      [
        "Porosity is gas in the weld, incomplete fusion is a weld that did not join the plate",
        "Porosity is a crack in the plate, incomplete fusion is a crack in the weld",
        "Porosity comes from too much current, incomplete fusion from too much gas",
        "Porosity is only seen at the surface, incomplete fusion is only seen in the middle",
      ],
      "One is a hole in the metal. The other is a boundary where nothing holds.",
    ),
    choice(
      rand,
      "Which change helps against lamellar tearing?",
      [
        "A joint that pulls along the plate and not across its layers",
        "A thicker upper plate with bigger welds",
        "A faster weld with less heat in the plate",
        "Electrodes with a thicker coating",
      ],
      "The plate is weak only across its rolled layers. Bigger welds would pull even harder.",
    ),
    sort(
      rand,
      "Which form of distortion is it?",
      {
        Transverse: ["The gap between the plates has closed"],
        Longitudinal: ["The seam is shorter than before"],
        Angular: ["Both plates stand up like shallow wings"],
        Bowing: ["A long beam is no longer straight"],
      },
      "Across, along, tilted or curved: look at the direction in which the weld pulls.",
    ),
    order(
      rand,
      "How does a hot crack form?",
      [
        "The weld begins to freeze from the sides",
        "A thin film of liquid stays in the middle",
        "The weld shrinks, but the plates hold it",
        "The liquid film is pulled apart",
      ],
      "The middle freezes last. At that moment it has no strength at all.",
    ),
    choice(
      rand,
      "How do you keep two plates from tilting while you weld them from one side?",
      [
        "Set them at a small angle the other way before welding",
        "Make the groove wider at the top",
        "Use one very large pass with a lot of heat",
        "Cool the weld quickly with water",
      ],
      "The weld then pulls the plates into line. A wider top would shrink even more.",
    ),
  ],
  written: [
    () => ({
      ask: "Give the causes and the remedies of porosity, incomplete fusion and hot cracking. Sketch each one.",
      guide: [
        [1, "Porosity: gas holes in the frozen weld"],
        [1, "Cause: damp or dirty edges and rods, air at the pool"],
        [1, "Remedy: clean, dry, better shield, slower cooling"],
        [1, "Incomplete fusion: weld metal not joined to the wall"],
        [1, "Cause: low current, fast travel, narrow groove, dirt"],
        [1, "Remedy: more current, right angle of the torch, wider groove"],
        [1, "Hot crack: crack along the middle while it freezes"],
        [1, "Cause: tight clamping, sulphur, small first pass"],
        [1, "Remedy: preheat, larger first pass, better filler"],
      ],
      figure: {
        label: "Four bad welds: porosity, no fusion, a hot crack and slag.",
        draw: defects,
      },
    }),
    () => ({
      ask: "Describe the main forms of distortion in a welded butt joint. How can they be reduced?",
      guide: [
        [1, "Transverse and longitudinal shrinkage, with sketches"],
        [1, "Angular distortion: the top of the V shrinks more. Bowing"],
        [
          1,
          "Weld from both sides, set the plates at an opposite angle, clamp, use fewer and smaller passes",
        ],
      ],
      figure: {
        label: "Four kinds of distortion of a butt weld.",
        draw: bend,
      },
    }),
  ],
  past: {
    test: ["9afdab1e-e670-4be0-a28e-15f5b016f1e3"],
    final: [
      "b62e4b67-2358-4a3a-bd68-11e43c705d03",
      "fb68d1a6-3451-4803-a458-d23728fcd510",
      "94a5f207-d379-4319-9201-1f0ae9956815",
    ],
  },
};
export default lesson;
