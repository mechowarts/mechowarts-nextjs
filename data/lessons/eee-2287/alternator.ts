import {
  arrow,
  circle,
  coil,
  dot,
  graph,
  line,
  path,
  placeIn,
  resistor,
  text,
  type Draw,
  type Graph,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { arc, around, gap, lamp, magnet, tidy, wire } from "./parts";

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180);

/** How much of the voltage is left when a phase has `m` slots, `beta` apart. */
const spread = (m: number, beta: number) =>
  sin((m * beta) / 2) / (m * sin(beta / 2));

/** The voltages of three slots, tip to tail, and their sum. */
const slots: Draw = (() => {
  const places: [number, number][] = [[90, 350]];
  [10, 30, 50].forEach((degrees, i) =>
    places.push(around(...places[i], 185, degrees)),
  );
  const [a, b, c, d] = places;
  return [
    arrow(...a, ...b, { part: "chain" }),
    arrow(...b, ...c, { part: "chain" }),
    arrow(...c, ...d, { part: "chain" }),
    arrow(...a, ...d, { part: "sum", tone: "action" }),
    text(230, 210, "sum", { part: "sum", tone: "action" }),
    line(...b, ...around(...b, 120, 10), { part: "beta", dashed: true }),
    arc(...b, 90, 10, 30, { part: "beta" }),
    text(416, 292, "β", { part: "beta" }),
    text(210, 366, "slot 1", { part: "chain" }),
    text(438, 250, "2", { part: "chain" }),
    text(556, 140, "3", { part: "chain" }),
  ];
})();

const tests: Graph = {
  at: [80, 50, 520, 300],
  x: [0, 1.1],
  y: [0, 1.15],
  xName: "I_f",
  curves: [
    { f: (x) => Math.tanh(1.7 * x) * 1.05, part: "open" },
    { f: (x) => 0.72 * x, part: "short", tone: "action" },
  ],
};
const mark = 0.75;
const [markX, openY] = placeIn(tests)(mark, Math.tanh(1.7 * mark) * 1.05);
const [, shortY] = placeIn(tests)(mark, 0.72 * mark);

/** Grid, three switches with a lamp across each, and the new machine G. */
const lamps: Draw = [
  text(60, 26, "grid", { part: "grid" }),
  [85, 210, 335].map((y) => [
    dot(60, y, { part: "grid" }),
    line(60, y, 200, y, { part: "grid" }),
    path(`M200 ${y}H290M350 ${y}H440`, { part: "lamps", tone: "action" }),
    lamp(320, y, 30, { part: "lamps", tone: "action" }),
    path(`M200 ${y}V${y + 52}H280M360 ${y + 52}H440V${y}`, { part: "switch" }),
    gap(280, y + 52, 80, { part: "switch" }),
  ]),
  path("M440 85H570V150M440 210H510M440 335H570V270", { part: "machine" }),
  circle(570, 210, 60, "G", { part: "machine" }),
];

const lesson: Lesson = {
  id: "alternator",
  course: "EEE 2287",
  title: "Alternator and synchronization",
  topics: [
    "Operation of alternator",
    "Equivalent circuit and method of synchronization",
  ],
  asked:
    "In three of the eight finals, for 2 to 5 marks a part. The paper of 2018 asked five parts: the fixed armature, the distribution factor and the synchronous reactance.",
  recap: "write",
  stages: {
    machine: {
      label:
        "A cut through an alternator. A magnet turns inside a ring, and the wires of the coils sit in the ring.",
      draw: [
        circle(340, 210, 190, [], { part: "frame" }),
        circle(340, 210, 122, [], { part: "frame" }),
        [90, 150, 210, 270, 330, 30].map((degrees, i) =>
          wire(...around(340, 210, 156, degrees), i % 2 === 0, {
            part: "coils",
          }),
        ),
        magnet(340, 210, 200, 70, 60, { part: "rotor", tone: "action" }),
        arc(340, 210, 100, 80, 130, {
          part: "rotor",
          tone: "action",
          tip: true,
        }),
        text(590, 60, "coils", { part: "coils" }),
        line(552, 66, 496, 110, { part: "coils" }),
      ],
    },
    wave: {
      label:
        "Voltage in one turn of the rotor. With two poles there is one full wave, with four poles there are two.",
      draw: [
        graph({
          at: [70, 50, 560, 300],
          x: [0, 1],
          y: [-1.2, 1.2],
          curves: [
            { f: (x) => sin(360 * x), part: "two" },
            { f: (x) => sin(720 * x), part: "four", tone: "action" },
          ],
        }),
        text(90, 24, "E", { at: "start" }),
        text(560, 386, "one turn"),
        text(330, 60, "2 poles", { part: "two" }),
        text(540, 60, "4 poles", { part: "four", tone: "action" }),
      ],
    },
    why: {
      steps: [
        "High voltage is easy to insulate",
        "Big current leaves by fixed wires",
        "Two small slip rings are enough",
        "The rotor is light and runs fast",
      ],
    },
    slots: {
      label:
        "Three arrows, tip to tail, each turned by beta from the one before. The arrow of their sum is a little shorter than the three together.",
      draw: slots,
    },
    circuit: {
      label:
        "A voltage E feeds a resistance R a, a reactance X s and then the load, with the voltage V.",
      draw: [
        circle(100, 230, 44, "E", { part: "source" }),
        path("M100 186V90H150", { part: "source" }),
        resistor(150, 90, 150, "R_a", { part: "ohms" }),
        coil(310, 90, 170, "", { part: "react" }),
        text(395, 44, "X_s", { part: "react" }),
        line(300, 90, 310, 90, { part: "ohms" }),
        path("M480 90H580V130M580 330V370H100V274", { part: "load" }),
        resistor(580, 130, 200, "", { down: true, part: "load" }),
        text(530, 230, "V", { part: "load" }),
        arrow(500, 64, 560, 64, { part: "load", tone: "action" }),
        text(530, 36, "I", { part: "load", tone: "action" }),
      ],
    },
    tests: {
      label:
        "Open circuit voltage and short circuit current against the field current. The first one bends, the second one is straight. A dashed line marks both at one field current.",
      draw: [
        graph(tests),
        text(560, 48, "E_{oc}", { part: "open" }),
        text(600, 200, "I_{sc}", { part: "short", tone: "action" }),
        line(markX, 350, markX, openY, { part: "both", dashed: true }),
        dot(markX, openY, { part: "both" }),
        dot(markX, shortY, { part: "both", tone: "action" }),
      ],
    },
    twins: {
      head: ["", "Alternator", "Motor"],
      rows: [
        ["Input", "A turbine", "The grid"],
        ["Output", "Electricity", "Motion"],
        ["Rotor", "Ahead", "Behind"],
        ["$V$ is", "$E - IZ_s$", "$E + IZ_s$"],
        ["Start", "Turbine", "Needs help"],
      ],
    },
    four: {
      steps: [
        "The same voltage",
        "The same frequency",
        "The same phase sequence",
        "The same phase",
      ],
    },
    lamps: {
      label:
        "Three wires from the grid to a machine G. Each has an open switch, and a lamp across it.",
      draw: lamps,
    },
    write: {
      steps: [
        "Rotor: DC field. Stator: three coils",
        "$f = \\dfrac{PN}{120}$",
        "$k_d = \\dfrac{\\sin(m\\beta/2)}{m\\sin(\\beta/2)}$",
        "$Z_s = E_{oc}/I_{sc}$, per phase",
        "Same $V$, $f$, sequence and phase",
      ],
    },
  },
  scenes: [
    {
      id: "make",
      title: "A field that turns",
      lines: [
        {
          say: "Behind almost every power station there is an alternator. Direct current makes a magnet of its rotor, and a turbine turns it.",
          cue: "machine:rotor,frame",
        },
        {
          say: "The coils stand still in the stator. When a north pole passes, the voltage goes one way. When a south pole passes, it goes the other way.",
          cue: "machine:coils,frame,rotor",
        },
        {
          say: "So one pair of poles gives one wave in each turn, and two pairs give two. This sets the frequency.",
          cue: "wave:two,four",
          formula: "f = \\dfrac{PN}{120}",
        },
        {
          say: "Why does the small field turn, and the big winding stand still? It is much easier to insulate high voltage in a part that doesn't move.",
          cue: "why:1",
          formula: "",
        },
        {
          say: "The big current then leaves by fixed wires. Only the small field current needs slip rings, and the rotor stays light.",
          cue: "why:4",
        },
      ],
      stop: {
        question:
          "A water turbine turns at 250 rpm. How many poles does its alternator need for 50 Hz?",
        choices: ["12", "6", "24", "4"],
        answer: 2,
        because:
          "$P = 120f/N = 120 \\times 50/250 = 24$. Slow turbines need many poles.",
      },
    },
    {
      id: "slots",
      title: "Spread the coils",
      lines: [
        {
          say: "The wires of one phase don't sit in one slot. They are spread over a few. So the wave gets closer to a sine, and the heat spreads too.",
          cue: "slots:chain",
        },
        {
          say: "But each slot is a little behind the last one. Beta is this angle. One pole covers a hundred and eighty degrees.",
          cue: "slots:beta,chain",
          formula: "\\beta = \\dfrac{180^\\circ}{\\text{slots per pole}}",
        },
        {
          say: "So the arrows don't lie in one line, and their sum is a bit shorter. This share is the distribution factor. Here, m is the slots of a phase in one pole.",
          text: "So the arrows don't lie in one line, and their sum is a bit shorter. This share is the distribution factor. Here, $m$ is the slots of a phase in one pole.",
          cue: "slots:sum,chain",
          formula: "k_d = \\dfrac{\\sin(m\\beta/2)}{m\\sin(\\beta/2)}",
        },
      ],
    },
    {
      id: "inside",
      title: "What is inside",
      lines: [
        {
          say: "On paper, one phase is a voltage, a small resistance, and the synchronous reactance. Under load, the voltage outside is not the one inside.",
          cue: "circuit:source,ohms,react,load",
          formula: "V = E - I(R_a + jX_s)",
        },
        {
          say: "Two tests give you this reactance. First, run the machine open, at its full speed. Raise the field current, and read the voltage.",
          cue: "tests:open",
          formula: "",
        },
        {
          say: "Then short the machine through ammeters, start again from a small field, and read the current.",
          cue: "tests:short",
        },
        {
          say: "Now take both at the same field current. Voltage of one phase over current: that is the impedance. Then take out the resistance.",
          cue: "tests:both,open,short",
          formula:
            "Z_s = \\dfrac{E_{oc}}{I_{sc}} \\qquad X_s = \\sqrt{Z_s^2 - R_a^2}",
        },
        {
          say: "A synchronous motor is the same machine, the other way round. Here a turbine pushes the rotor ahead of the field. In a motor, the load holds it back.",
          cue: "twins",
          formula: "",
        },
      ],
      stop: {
        question:
          "A star machine gives 693 V between its lines when it is open, and 200 A when it is shorted, at the same field. What is its impedance per phase?",
        choices: ["2 Ω", "3.46 Ω", "6 Ω", "1.15 Ω"],
        answer: 0,
        because:
          "Use the voltage of one phase: $693/\\sqrt 3 = 400$ V, and $400/200 = 2$ Ω. The answer 3.46 forgets the root.",
      },
    },
    {
      id: "grid",
      title: "Join the grid",
      lines: [
        {
          say: "A new machine has to join a grid that is alive. Four things must agree first, or a huge current flows between the two.",
          cue: "four:4",
        },
        {
          say: "The old way needs only three lamps, one across each pole of the open switch. Each lamp sees the difference of the two voltages.",
          cue: "lamps:lamps,switch,grid,machine",
        },
        {
          say: "Suppose the frequencies differ a little. Then all three lamps get bright and dark together. The slower they do it, the closer you are.",
          cue: "lamps:lamps",
          formula: "f_{lamp} = |f_{grid} - f|",
        },
        {
          say: "Do they light up one after the other? Then the phase sequence is wrong. Swap two of the wires.",
          cue: "lamps:lamps,machine",
          formula: "",
        },
        {
          say: "Now turn the speed, until the lamps change very slowly. Close the switch in the middle of a dark time.",
          cue: "lamps:switch,lamps,grid,machine",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For the operation, name the field, the turbine and the fixed coils. End with the frequency.",
          cue: "write:2",
        },
        {
          say: "For the distribution factor, find beta and m first.",
          text: "For the distribution factor, find $\\beta$ and $m$ first.",
          cue: "write:3",
        },
        {
          say: "For the reactance, describe the two tests, draw both curves, and use one field current.",
          cue: "write:4",
        },
        {
          say: "For the grid, list the four conditions, then draw the lamps and say when you close the switch.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const p = rand.of([6, 8, 10, 12, 16]);
    const m = rand.of([2, 3, 4]);
    const poles = rand.of([4, 6, 8]);
    const beta = 60 / m;
    const kd = spread(m, beta);
    const amps = rand.of([150, 200, 250]);
    const volts = rand.of([520, 600, 780, 900]);
    const ra = rand.of([0.2, 0.3, 0.4]);
    const zs = volts / Math.sqrt(3) / amps;
    const xs = Math.sqrt(zs * zs - ra * ra);
    const off = rand.of([3, 6, 9, 12]);
    return [
      number(
        `An alternator has ${p} poles. How fast must it turn for 50 Hz, in rpm?`,
        6000 / p,
        "rpm",
        `$N = 120f/P = 6000/${p} = ${tidy(6000 / p)}$ rpm.`,
      ),
      number(
        `A three phase alternator has ${poles} poles and ${3 * m * poles} slots. What is its distribution factor?`,
        kd,
        "",
        `${3 * m} slots per pole, so $\\beta = 180°/${3 * m} = ${beta}°$ and $m = ${m}$. $k_d = \\sin 30°/(${m}\\sin ${beta / 2}°) = ${tidy(kd, 3)}$.`,
        1,
      ),
      sort(
        rand,
        "Where is it in a big alternator?",
        {
          "In the stator": ["The high voltage", "The coils of three phases"],
          "In the rotor": ["The direct current", "The field winding"],
        },
        "The strong part stands still, and the weak part turns.",
      ),
      number(
        `A star connected alternator is tested at one field current. Open: ${volts} V between the lines. Shorted: ${amps} A. Its resistance is ${ra} Ω per phase. How big is $X_s$?`,
        xs,
        "Ω",
        `$Z_s = ${volts}/(\\sqrt 3 \\times ${amps}) = ${tidy(zs, 3)}$ Ω, so $X_s = \\sqrt{${tidy(zs, 3)}^2 - ${ra}^2} = ${tidy(xs, 3)}$ Ω.`,
      ),
      order(
        rand,
        "How do you bring a new alternator onto the grid?",
        [
          "Turn it at almost its full speed",
          "Set the field for the voltage of the grid",
          "See that all lamps get bright and dark together",
          "Trim the speed until they change very slowly",
          "Close the switch while they are dark",
        ],
        "The phase comes last, because it keeps changing until the frequencies are equal.",
      ),
      choice(
        rand,
        "The three lamps light up one after the other. What do you do?",
        [
          "Swap two wires of the new machine",
          "Raise its field current",
          "Close the switch at once",
          "Give the turbine more steam",
        ],
        "They would all change together if the phases came in the same order.",
      ),
      number(
        `The grid has 50 Hz. A 4 pole alternator turns at ${1500 + off} rpm. How many times a minute do the lamps go dark?`,
        off * 2,
        "times",
        `$f = 4 \\times ${1500 + off}/120 = ${tidy(50 + off / 30, 2)}$ Hz. The difference is ${tidy(off / 30, 2)} Hz, and times 60 it is ${off * 2} a minute.`,
        1,
      ),
    ];
  },
  written: [
    (rand) => {
      const kva = rand.of([500, 600, 1000]);
      const v = rand.of([1100, 2200, 3300]);
      const share = rand.of([0.35, 0.4, 0.45]);
      const amps = (kva * 1000) / (Math.sqrt(3) * v);
      const open = v * share;
      const zs = open / Math.sqrt(3) / amps;
      const ra = tidy(zs * 0.1, 2);
      return {
        ask: `How do you find the synchronous reactance of an alternator? Use your method for a ${kva} kVA, ${v} V star connected machine. At one field current it gives its rated current when shorted, and ${tidy(open)} V between the lines when open. $R_a = ${ra}$ Ω per phase.`,
        guide: [
          [
            1,
            "Open test at full speed: line voltage against field current. Divide by $\\sqrt 3$",
          ],
          [
            1,
            "Short test: current against field current, a straight line. Take both at the same field current",
          ],
          [
            1,
            `Rated current $${kva}000/(\\sqrt 3 \\times ${v}) = ${tidy(amps)}$ A`,
          ],
          [
            1,
            `$Z_s = ${tidy(open / Math.sqrt(3))}/${tidy(amps)} = ${tidy(zs, 3)}$ Ω and $X_s = \\sqrt{Z_s^2 - R_a^2} = ${tidy(Math.sqrt(zs * zs - ra * ra), 3)}$ Ω`,
          ],
        ],
      };
    },
    () => ({
      ask: "What is the synchronization of an alternator? Give the conditions for it, and explain the method with three dark lamps.",
      guide: [
        [
          0.5,
          "Joining an alternator to a live grid, without a rush of current",
        ],
        [1, "Same voltage, same frequency, same phase sequence, same phase"],
        [1, "Sketch: a lamp across each pole of the open switch"],
        [
          1,
          "Lamps bright and dark together: the sequence is right. One after the other: swap two wires",
        ],
        [
          0.5,
          "Trim the speed until they change slowly. Close in the middle of the dark time",
        ],
      ],
      figure: {
        label: "Grid and machine, with a switch and a lamp in each wire.",
        draw: lamps,
      },
    }),
  ],
  past: {
    test: [],
    final: [
      "7ed91b0e-0410-4ad0-a39e-232e0a4991a4",
      "b919113c-4178-47bd-a5e6-88a037877655",
      "93a7a633-5c67-44f1-ba45-60e08cc95a20",
      "d10d9785-175f-4b8e-820f-2025b5703288",
      "289b593f-b0f0-48f7-8a97-1aa66cbbaa1b",
      "948f3657-9e5e-4c9a-967e-80b88bc1397f",
    ],
  },
};
export default lesson;
