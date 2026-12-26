import { arrow, circle, coil, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, melt, rect, sand, tag, turn } from "./parts";

const thermit: Draw = [
  // Crucible
  path("M215 20H465L420 140H350V165H330V140H260z", { part: "crucible" }),
  melt(
    [
      [249, 85],
      [431, 85],
      [411, 138],
      [269, 138],
    ],
    { part: "iron" },
  ),
  path("M230 58H450M238 72H444", { part: "slag" }),
  path("M340 168V205", { part: "iron", moves: true }),
  // Mould and rails
  sand(
    [
      [
        [225, 205],
        [325, 205],
        [325, 250],
        [300, 262],
        [300, 372],
        [380, 372],
        [380, 262],
        [355, 250],
        [355, 205],
        [455, 205],
        [455, 390],
        [225, 390],
      ],
      rect(225, 285, 75, 62),
      rect(380, 285, 75, 62),
    ],
    { part: "mould" },
  ),
  path("M225 205H325V250L300 262V372H380V262L355 250V205H455V390H225z", {
    part: "mould",
  }),
  cut([rect(20, 285, 300, 62), rect(360, 285, 300, 62)], { part: "rails" }),
  tag(120, 60, "slag", [158, 60, 262, 66], { part: "slag" }),
  tag(570, 110, "liquid iron", [492, 110, 400, 110], {
    part: "iron",
    tone: "action",
  }),
  text(550, 225, "sand mould", { part: "mould" }),
  text(100, 255, "rail", { part: "rails" }),
  text(590, 255, "rail", { part: "rails" }),
];

const lesson: Lesson = {
  id: "resistance-thermit-welding",
  course: "ME 2255",
  title: "Resistance welding and thermit welding",
  topics: ["Resistance", "Thermit"],
  asked:
    "Thermit welding came in two finals and a class test, for 3 to 5 marks. Resistance welding came in a final for 4 and in a class test for 10.",
  recap: "write",
  stages: {
    spot: {
      label:
        "Two sheets lie between two copper electrodes. A transformer sends a large current through them. A small melted spot forms where the sheets touch.",
      draw: [
        coil(70, 130, 160, "", { down: true, part: "source" }),
        path("M70 130V70H400V110M70 290V350H400V310", { part: "source" }),
        path(
          "M370 110H430V165L415 190H385L370 165zM370 310H430V255L415 230H385L370 255z",
          {
            part: "electrodes",
          },
        ),
        cut([rect(210, 190, 380, 20)], { part: "sheets" }),
        cut([rect(210, 210, 380, 20)], { part: "sheets", back: true }),
        path("M364 210Q400 190 436 210Q400 230 364 210z", {
          part: "spot",
          tone: "action",
          fill: true,
        }),
        path("M400 75V345", { part: "current", moves: true }),
        arrow(480, 90, 480, 165, { part: "press", tone: "action" }),
        arrow(480, 330, 480, 255, { part: "press", tone: "action" }),
        text(560, 120, "force", { part: "press", tone: "action" }),
        text(210, 130, "low voltage", { part: "source" }),
        text(570, 270, "sheets", { part: "sheets" }),
        text(290, 270, "spot", { part: "spot", tone: "action" }),
      ],
    },
    seam: {
      label:
        "Two sheets pass between two turning copper wheels. The spots lie so close that they overlap, and make one tight line.",
      draw: [
        circle(420, 105, 85, [], { part: "wheels" }),
        circle(420, 315, 85, [], { part: "wheels" }),
        turn(420, 105, 50, 40, 150, { part: "wheels" }),
        turn(420, 315, 50, 320, 210, { part: "wheels" }),
        cut([rect(60, 190, 560, 20)], { part: "sheets" }),
        cut([rect(60, 210, 560, 20)], { part: "sheets", back: true }),
        [0, 1, 2, 3, 4, 5].map((i) => {
          const x = 420 - i * 48;
          return path(
            `M${x - 32} 210Q${x} 190 ${x + 32} 210Q${x} 230 ${x - 32} 210z`,
            { part: "spots", tone: "action", fill: true },
          );
        }),
        arrow(240, 265, 120, 265, { part: "sheets" }),
        text(180, 300, "sheets move", { part: "sheets" }),
        text(200, 145, "spots overlap", { part: "spots", tone: "action" }),
        text(590, 105, "wheel", { part: "wheels" }),
      ],
    },
    kinds: {
      head: ["Kind", "How", "For"],
      rows: [
        ["Spot", "single spots", "car body"],
        ["Seam", "two wheels", "fuel tank"],
        ["Projection", "small bumps", "weld nuts"],
        ["Flash", "end to end", "bars, wire"],
      ],
    },
    thermit: {
      label:
        "Thermit welding of a rail. A crucible with liquid iron and slag on top stands above a sand mould. The iron runs into the gap between two rail ends.",
      draw: thermit,
    },
    steps: {
      steps: [
        "Clean the ends, leave a gap",
        "Put wax in the gap, ram sand around",
        "Heat: wax runs out, ends get red",
        "Light the thermit in the crucible",
        "Iron sinks, slag floats: tap the iron",
        "Cool slowly, break the mould, grind",
      ],
    },
    write: {
      points: [
        "$H = I^2Rt$, most $R$ is where the sheets touch",
        "Low voltage, large current, force",
        "Gas tight: seam welding, spots overlap",
        "$8Al + 3Fe_3O_4 \\to 9Fe + 4Al_2O_3$",
        "Thermit: rails, shafts, no power line",
      ],
    },
  },
  scenes: [
    {
      id: "spot",
      title: "Heat where they touch",
      lines: [
        {
          say: "Two thin sheets of steel lie between two copper electrodes. Press them together, and send a very large current through.",
          cue: "spot:electrodes,sheets,press",
        },
        {
          say: "Current makes heat where the resistance is high. That is the place where the sheets touch, since the contact is poor.",
          cue: "spot:current,spot",
          formula: "H = I^2Rt",
        },
        {
          say: "So the metal melts just there, in a spot. The force squeezes it into one piece, and it freezes at once.",
          cue: "spot:spot,press",
        },
        {
          say: "A transformer gives only a few volts, but ten thousand amperes or more, for a part of a second. No filler and no flux are needed.",
          cue: "spot:source,electrodes",
        },
      ],
      stop: {
        question:
          "The current is doubled, and the time stays the same. What happens to the heat?",
        choices: [
          "It stays the same",
          "It doubles",
          "It becomes four times as much",
          "It becomes half",
        ],
        answer: 2,
        because:
          "The current is squared in $H = I^2Rt$. Twice the current gives $2^2 = 4$ times the heat.",
      },
    },
    {
      id: "seam",
      title: "A joint that holds gas",
      lines: [
        {
          say: "Single spots hold a car body together. But gas would leak between them. How do you make a tight joint?",
          cue: "spot:spot,sheets",
        },
        {
          say: "Use wheels for electrodes. The sheets run between them, and pulses of current make spots that overlap. This is seam welding.",
          cue: "seam:wheels,spots,sheets",
        },
        {
          say: "The spots become one closed line. So fuel tanks and cans are made like this, from sheets up to about three millimetres.",
          cue: "seam:spots",
        },
        {
          say: "Two more kinds: small bumps on a sheet can take many spots at once, and bars can be joined end to end.",
          cue: "kinds",
        },
      ],
      stop: {
        question: "Why is a row of spot welds not good for a petrol tank?",
        choices: [
          "The spots are too strong",
          "The sheets get too hot",
          "Petrol melts the spots",
          "Petrol leaks out between the spots",
        ],
        answer: 3,
        because:
          "Between two spots the sheets only lie on each other. Overlapping spots close this path.",
      },
    },
    {
      id: "thermit",
      title: "Thermit: heat from powder",
      lines: [
        {
          say: "Now think of a broken rail, far from any power line. The heat must come out of a powder.",
          cue: "thermit:rails",
        },
        {
          say: "Thermit is a mix of aluminium powder and iron oxide. Aluminium wants oxygen more than iron does, so it takes it away.",
          cue: "thermit:crucible",
          formula: "8Al + 3Fe_3O_4 \\to 9Fe + 4Al_2O_3",
        },
        {
          say: "This gives so much heat that the iron comes out liquid, at up to three thousand degrees. The oxide floats on it as slag.",
          cue: "thermit:iron,slag",
        },
        {
          say: "The iron runs into a sand mould around the gap. It melts the ends of the rail, and fills the gap as well.",
          cue: "thermit:iron,mould,rails",
        },
        {
          say: "So the steps are close to casting. Wax gives the shape of the gap, sand goes around it, and the wax is melted out.",
          cue: "steps:3",
        },
        {
          say: "Then light the powder, let the slag float, tap the iron, and cool it slowly.",
          cue: "steps:6",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For resistance welding, write the heat equation, and say where the resistance is highest.",
          cue: "write:1",
        },
        {
          say: "Then the machine: low voltage, large current, short time, and force.",
          cue: "write:2",
        },
        {
          say: "For a gas tight joint, choose seam welding, because the spots overlap.",
          cue: "write:3",
        },
        {
          say: "For thermit, write the reaction, the steps, and the uses: rails, and big broken shafts.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const amps = rand.of([8, 10, 12]);
    const time = rand.of([0.1, 0.2, 0.25]);
    const ohms = rand.of([100, 150, 200]);
    const heat = (amps * 1000) ** 2 * ohms * 1e-6 * time;
    const mass = rand.of([5, 8, 12, 20]);
    return [
      number(
        `A spot weld uses ${amps} kA for ${time} s. The resistance at the contact is ${ohms} µΩ. How much heat is made there?`,
        heat,
        "J",
        `$H = I^2Rt = (${amps * 1000})^2 \\times ${ohms} \\times 10^{-6} \\times ${time} = ${Number(heat.toFixed(0))}$ J.`,
      ),
      choice(
        rand,
        "Why does the spot melt between the sheets, and not at the copper electrodes?",
        [
          "The contact between the sheets has the highest resistance",
          "The current is larger between the sheets",
          "The force is only felt between the sheets",
          "Copper melts at a higher heat than steel",
        ],
        "The current is the same all the way. Copper carries it easily and is cooled by water, so little heat is made there.",
      ),
      sort(
        rand,
        "Which kind of welding do you choose?",
        {
          Seam: ["The seam of a fuel tank"],
          Spot: ["Sheets of a car body"],
          Thermit: [
            "A broken rail far from a power line",
            "A thick ship shaft that has cracked",
          ],
        },
        "Tight means overlapping spots. Far from power, or very thick, means thermit.",
      ),
      order(
        rand,
        "A rail is welded with thermit. Put the steps in order.",
        [
          "Fill the gap with wax and ram sand around it",
          "Heat the mould so that the wax runs out",
          "Light the thermit in the crucible",
          "Wait until the slag floats on the iron",
          "Let the iron run into the gap",
        ],
        "The slag has to separate first. If you tap too early, oxide gets into the weld.",
      ),
      number(
        `Of the magnetite mix, 23.7 % is aluminium. How much aluminium is in ${mass} kg of thermit?`,
        0.237 * mass,
        "kg",
        `$0.237 \\times ${mass} = ${(0.237 * mass).toFixed(2)}$ kg. The rest is iron oxide.`,
      ),
      choice(
        rand,
        "Where does the heat of thermit welding come from?",
        [
          "Aluminium takes the oxygen from the iron oxide",
          "Current flows through the powder",
          "Iron powder burns in the air",
          "Wax burns inside the mould",
        ],
        "Aluminium holds oxygen much more strongly than iron. The difference in energy leaves as heat.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "What is thermit? Describe the principle and the steps of thermit welding with a sketch. Name two uses.",
      guide: [
        [1, "Thermit: a mix of aluminium powder and iron oxide"],
        [1, "$8Al + 3Fe_3O_4 \\to 9Fe + 4Al_2O_3$ + heat, up to about 3000 °C"],
        [
          1,
          "Gap with wax, sand mould, wax melted out, ends preheated; thermit lit, slag floats, iron tapped into the gap",
        ],
        [1, "Sketch: crucible, slag, iron, mould, rail ends"],
        [1, "Uses: rails, large shafts, frames, places without power"],
      ],
      figure: {
        label:
          "A crucible with iron and slag above a sand mould around two rail ends.",
        draw: thermit,
      },
    }),
    () => ({
      ask: "Two thin sheets have to be joined so that no gas can leak. Choose a process, give the reason, and describe it.",
      guide: [
        [1, "Resistance seam welding"],
        [2, "Overlapping spots make one closed line, so gas can't pass"],
        [2, "Principle: $H = I^2Rt$, heat at the contact of the sheets"],
        [
          3,
          "Copper wheels press and turn, current comes in pulses, water cools the wheels",
        ],
        [2, "Sketch with wheels, sheets, spots, transformer"],
      ],
    }),
  ],
  past: {
    test: [
      "bb25b46c-c1f6-4939-9e84-a678248d3d9d",
      "321e3025-a6c4-4f1b-99cd-f97dc92964b6",
    ],
    final: [
      "321e3025-a6c4-4f1b-99cd-f97dc92964b6",
      "992af7d6-ccd9-42df-a130-a062174bb304",
      "ba3caf21-2f33-44aa-9438-8c74c02689a3",
    ],
  },
};
export default lesson;
