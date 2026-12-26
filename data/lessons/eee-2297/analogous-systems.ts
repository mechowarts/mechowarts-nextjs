import {
  arrow,
  box,
  coil,
  dot,
  line,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { condenser, damper, motion, spring, wall } from "./parts";

/** A mass that is held by a spring and a damper. */
const swinging = (names: { m: string; b: string; k: string }) => [
  wall(60, 70, 270),
  spring(60, 140, 320, names.k, { part: "spring" }),
  damper(60, 270, 320, names.b, { part: "damper" }),
  box(380, 90, 130, 230, names.m, { part: "mass" }),
  arrow(514, 205, 610, 205, { part: "force", tone: "action" }),
  text(635, 205, "f", { part: "force", tone: "action" }),
  motion(420, 50, "x", { part: "move" }),
];

const lesson: Lesson = {
  id: "analogous-systems",
  course: "EEE 2297",
  title: "Analogous systems: force like voltage, force like current",
  topics: ["Electrical", "Mechanical and Electro-Mechanical systems"],
  asked:
    "In seven of the nine finals, for 2 to 4 marks, and in two class tests. State D'Alembert's principle, explain the two analogies, and say why both are needed.",
  recap: "write",
  stages: {
    mech: {
      label:
        "A mass is held to a wall by a spring and a damper. A force f pulls it to the right, and x counts how far it moves.",
      draw: swinging({ m: "M", b: "B", k: "K" }),
    },
    series: {
      label:
        "One loop: a source e, a coil L, a resistor R and a capacitor C, all in series, with the current i.",
      draw: [
        source(90, 90, 240, "e", { down: true, part: "force" }),
        coil(90, 90, 220, "L", { part: "mass" }),
        resistor(310, 90, 220, "R", { part: "damper" }),
        condenser(530, 90, 240, "C", { part: "spring" }),
        line(90, 330, 530, 330),
        arrow(240, 210, 380, 210, { part: "move", tone: "action" }),
        text(310, 180, "i", { part: "move", tone: "action" }),
      ],
    },
    free: {
      label:
        "The mass alone. The force f pulls to the right. Three forces hold against it to the left: K x, B times the speed, and M times the acceleration.",
      draw: [
        box(300, 80, 150, 260, "M", { part: "mass" }),
        arrow(454, 210, 580, 210, { part: "force", tone: "action" }),
        text(610, 210, "f", { part: "force", tone: "action" }),
        arrow(296, 120, 190, 120, { part: "spring" }),
        text(170, 120, "K x", { part: "spring", at: "end" }),
        arrow(296, 210, 190, 210, { part: "damper" }),
        text(170, 210, "B dx/dt", { part: "damper", at: "end" }),
        arrow(296, 300, 190, 300, { part: "inertia" }),
        text(170, 300, "M d^2x/dt^2", { part: "inertia", at: "end" }),
      ],
    },
    parallel: {
      label:
        "A current source, a capacitor, a resistor and a coil, all side by side between the same two wires. The voltage across them is e.",
      draw: [
        source(80, 90, 240, "i", { down: true, part: "force" }),
        condenser(230, 90, 240, "C", { part: "mass" }),
        resistor(370, 90, 240, "R", { down: true, part: "damper" }),
        coil(510, 90, 240, "L", { down: true, part: "spring" }),
        line(80, 90, 600, 90, { part: "move", tone: "action" }),
        line(80, 330, 600, 330),
        dot(600, 90, { part: "move", tone: "action" }),
        dot(600, 330),
        text(625, 210, "e", { part: "move", tone: "action" }),
      ],
    },
    both: {
      head: ["Mechanical", "$f$-$v$", "$f$-$i$"],
      rows: [
        ["force $f$", "voltage $e$", "current $i$"],
        ["speed $\\dot{x}$", "current $i$", "voltage $e$"],
        ["mass $M$", "$L$", "$C$"],
        ["damper $B$", "$R$", "$1/R$"],
        ["spring $K$", "$1/C$", "$1/L$"],
      ],
    },
    turn: {
      head: ["Straight", "Turning"],
      rows: [
        ["force $f$", "torque $T$"],
        ["$x$ and $\\dot{x}$", "$\\theta$ and $\\omega$"],
        ["mass $M$", "moment of inertia $J$"],
        ["${f = B\\dot{x}}$", "${T = B\\omega}$"],
        ["${f = Kx}$", "${T = K\\theta}$"],
      ],
    },
    limits: {
      points: [
        "Only linear systems: no dry friction",
        "One direction of motion for each circuit",
        "In $f$-$i$, a mass always has one end at ground",
        "Only the equations match. Size and wear don't show",
      ],
    },
    write: {
      steps: [
        "Analogous: equations of the same form",
        "$f - M\\ddot{x} - B\\dot{x} - Kx = 0$",
        "$f$-$v$, series: ${M, B, K \\to L, R, \\frac{1}{C}}$",
        "$f$-$i$, parallel: ${M, B, K \\to C, \\frac{1}{R}, \\frac{1}{L}}$",
        "Why, and two limits",
      ],
    },
  },
  scenes: [
    {
      id: "same",
      title: "Two worlds, one equation",
      lines: [
        {
          say: "Pull this mass, and let it go. It swings a few times, and the damper brings it to rest.",
          cue: "mech",
        },
        {
          say: "A coil, a resistor and a capacitor in one loop do the same with their charge.",
          cue: "series",
        },
        {
          say: "Look at the two equations. They have the same form. Such systems are called analogous.",
          cue: "series",
          formula:
            "\\begin{gathered}f = M\\ddot{x} + B\\dot{x} + Kx \\\\ e = L\\ddot{q} + R\\dot{q} + \\tfrac{1}{C}q\\end{gathered}",
        },
        {
          say: "So you can build a small, cheap circuit and measure it, before you build the machine. And all the rules for circuits help you.",
          cue: "mech:mass,spring,damper",
        },
      ],
    },
    {
      id: "force",
      title: "All forces on the mass",
      lines: [
        {
          say: "To get the equation, draw the mass alone, with every force on it.",
          cue: "free",
        },
        {
          say: "The spring pulls back with the distance, and the damper with the speed. The mass itself resists the acceleration.",
          cue: "free:spring,damper,inertia",
        },
        {
          say: "D'Alembert's principle says: outside forces and resisting forces add up to zero, at every moment.",
          cue: "free",
          formula: "f - M\\ddot{x} - B\\dot{x} - Kx = 0",
        },
      ],
      stop: {
        question:
          "A mass moves at a constant speed. Which of its three forces is zero?",
        choices: [
          "The spring force $Kx$",
          "The inertia force $M\\ddot{x}$",
          "The damper force $B\\dot{x}$",
          "None of them",
        ],
        answer: 1,
        because:
          "At constant speed there is no acceleration. The damper still feels the speed, and the spring still feels the distance.",
      },
    },
    {
      id: "voltage",
      title: "Force like voltage",
      lines: [
        {
          say: "Compare it with the series circuit. There the voltages add up, like our forces. So force is like voltage, and speed is like current.",
          cue: "series:force,move",
          formula:
            "e = L\\dfrac{di}{dt} + Ri + \\dfrac{1}{C}\\displaystyle\\int i\\,dt",
        },
        {
          say: "The mass becomes a coil: both don't want to change quickly. The damper becomes a resistor: both turn energy into heat.",
          cue: "series:mass,damper",
        },
        {
          say: "The spring becomes a capacitor of one over K. A stiff spring is a small capacitor.",
          cue: "series:spring",
          formula: "K = \\dfrac{1}{C}",
        },
      ],
    },
    {
      id: "current",
      title: "Force like current",
      lines: [
        {
          say: "In a parallel circuit the currents add up. So you can also say: force is like current, and speed is like voltage.",
          cue: "parallel:force,move",
          formula:
            "i = C\\dfrac{de}{dt} + \\dfrac{e}{R} + \\dfrac{1}{L}\\displaystyle\\int e\\,dt",
        },
        {
          say: "Now the mass is a capacitor, and the spring is a coil. This table is worth learning by heart.",
          cue: "both",
        },
        {
          say: "Why a second one? Here parts that move together lie side by side, as in the machine. So you can draw the circuit straight from it.",
          cue: "parallel:mass,damper,spring,move",
        },
        {
          say: "It also fits motors and loudspeakers, where the force is proportional to the current.",
          cue: "parallel:force",
          formula: "f \\propto i \\qquad e \\propto \\dot{x}",
        },
        {
          say: "The two circuits are duals. Series and parallel, voltage and current, L and C change places.",
          formula: "",
          cue: "both",
        },
      ],
      stop: {
        question:
          "A spring has $K$ = 200 N/m. What is it in the force-current analogy?",
        choices: [
          "A capacitor of 5 mF",
          "A coil of 200 H",
          "A resistor of 5 mΩ",
          "A coil of 5 mH",
        ],
        answer: 3,
        because:
          "$K \\to 1/L$, so $L = 1/200 = 0.005$ H. A capacitor of 5 mF is right for the force-voltage analogy.",
      },
    },
    {
      id: "limits",
      title: "Turning, and the limits",
      lines: [
        {
          say: "Parts that turn follow the same equation. Torque stands for force, and moment of inertia for mass.",
          cue: "turn",
        },
        {
          say: "The analogy has limits, and exams ask for them. It needs a linear system, and one direction of motion.",
          cue: "limits",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Define analogous systems, and give the mass and the circuit as an example, with both equations.",
          cue: "write:1",
        },
        {
          say: "State D'Alembert's principle in words, then as this equation.",
          cue: "write:2",
        },
        {
          say: "For each analogy, name its circuit and what becomes of the three parts. A table does it best.",
          cue: "write:4",
        },
        {
          say: "If they ask why both, write: force current keeps the layout of the machine, and suits magnetic devices.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const k = rand.of([100, 200, 250, 500]);
    const b = rand.of([2, 4, 5, 20]);
    const k2 = rand.of([40, 50, 80, 125]);
    const [m, w] = rand.of([
      [2, 5],
      [1, 10],
      [4, 3],
      [5, 4],
    ]);
    const mass = rand.of([2, 3]);
    const drag = rand.of([4, 6]);
    const stiff = rand.of([20, 30]);
    return [
      number(
        `Force-voltage analogy: a spring has $K$ = ${k} N/m. How big is the capacitor, in mF?`,
        1000 / k,
        "mF",
        `$C = 1/K = 1/${k}$ F $= ${1000 / k}$ mF.`,
      ),
      number(
        `Force-current analogy: a damper has $B$ = ${b} N s/m. How big is the resistor, in ohms?`,
        1 / b,
        "Ω",
        `$B$ stands for $1/R$, so $R = 1/${b} = ${1 / b}$ Ω. A strong damper is a small resistor here.`,
      ),
      number(
        `Force-current analogy: a spring has $K$ = ${k2} N/m. How big is the coil, in mH?`,
        1000 / k2,
        "mH",
        `$L = 1/K = 1/${k2}$ H $= ${1000 / k2}$ mH.`,
      ),
      sort(
        rand,
        "Which analogy is it?",
        {
          "Force-voltage": ["The mass is a coil", "The circuit is in series"],
          "Force-current": [
            "The mass is a capacitor",
            "The circuit is in parallel",
          ],
        },
        "Forces add up. In series the voltages add up, and in parallel the currents do. The parts follow from that.",
      ),
      choice(
        rand,
        `A mass of ${mass} kg, a damper of ${drag} N s/m and a spring of ${stiff} N/m are pulled by $f$. Which equation is right?`,
        [
          `$f = ${mass}\\ddot{x} + ${drag}\\dot{x} + ${stiff}x$`,
          `$f = ${mass}\\ddot{x} + ${stiff}\\dot{x} + ${drag}x$`,
          `$f = ${mass}\\ddot{x} - ${drag}\\dot{x} - ${stiff}x$`,
          `$f = ${mass}\\dot{x} + ${drag}x + ${stiff}\\int x\\,dt$`,
        ],
        "The mass goes with the acceleration, the damper with the speed, the spring with the distance. All three hold against $f$.",
      ),
      number(
        `A mass of ${m} kg hangs on a spring of ${m * w * w} N/m. Its circuit swings with $\\omega = 1/\\sqrt{LC}$. How big is $\\omega$, in rad/s?`,
        w,
        "rad/s",
        `$L = ${m}$ and $C = 1/${m * w * w}$, so $\\omega = \\sqrt{${m * w * w}/${m}} = ${w}$ rad/s. The mass swings just as fast.`,
      ),
      choice(
        rand,
        "A flywheel has the moment of inertia $J$. What is it in the analogy of torque and voltage?",
        ["A coil", "A capacitor", "A resistor", "A voltage source"],
        "$J$ stands for the mass, and with torque like voltage the mass is a coil. A capacitor is right when torque is like current.",
      ),
    ];
  },
  written: [
    (rand) => {
      const mass = rand.of([2, 3, 5]);
      const drag = rand.of([4, 5, 10]);
      const stiff = rand.of([50, 100, 200]);
      return {
        ask: "State D'Alembert's principle, and write the equation of this system. Draw its force-voltage and its force-current circuit, with all values.",
        guide: [
          [
            1,
            "The outside forces and the resisting forces on a body add up to zero at every moment",
          ],
          [1, `$f - ${mass}\\ddot{x} - ${drag}\\dot{x} - ${stiff}x = 0$`],
          [
            1,
            `Series circuit: $e = f$, $L = ${mass}$ H, $R = ${drag}$ Ω, $C = 1/${stiff} = ${1 / stiff}$ F`,
          ],
          [
            1,
            `Parallel circuit: $i = f$, $C = ${mass}$ F, $R = 1/${drag} = ${1 / drag}$ Ω, $L = 1/${stiff} = ${1 / stiff}$ H`,
          ],
        ],
        figure: {
          label: `A mass of ${mass} kilograms is held to a wall by a spring of ${stiff} newtons per metre and a damper of ${drag} newton seconds per metre. A force f pulls it.`,
          draw: swinging({
            m: `${mass} kg`,
            b: `${drag} N s/m`,
            k: `${stiff} N/m`,
          }),
        },
      };
    },
    () => ({
      ask: "The force-voltage analogy already exists. Why do we also need the force-current analogy? What are the limits of such analogies?",
      guide: [
        [
          1,
          "Force-current keeps the layout: parts that move together stay side by side, and each mass becomes a node",
        ],
        [
          1,
          "It suits magnetic devices (motor, loudspeaker), where the force goes with the current, and the voltage with the speed",
        ],
        [1, "Limits: only linear systems with constant parts"],
        [
          1,
          "One more limit: one direction of motion for each circuit, or a mass always needs one end at ground",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "3c44e4b6-09e9-4260-b25f-4a1cc38c9e28",
      "8316caef-7109-4daa-8fe7-87b7a3e6ed49",
    ],
    final: [
      "3bf94a81-704b-4b60-b2a3-658fd1e28c46",
      "b9c34bbc-a8cd-474c-8d2b-f4416cb0dc9f",
      "6a15ff4c-6dbf-41d6-9949-4c2583a656ad",
      "7aeefa21-fa83-4dfd-8f8e-a491e939fddc",
      "7fc62e4f-2910-47ad-bfe8-82f102b263fc",
      "0d08893e-99d8-4394-bf4d-b5b54c531f7b",
    ],
  },
};
export default lesson;
