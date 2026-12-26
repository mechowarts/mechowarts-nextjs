import {
  arrow,
  box,
  capacitor,
  coil,
  graph,
  path,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { damper, spring, wall } from "./parts";

const lesson: Lesson = {
  id: "lab-system-models",
  course: "MTE 2210",
  title: "Model a system: from real parts to one equation",
  topics: ["Modeling of mechanical, electrical, fluid and thermal systems"],
  asked:
    "The theory part of nearly every report, and the first questions of the board: what a model is, what a simulation is, and which program you take.",
  recap: "board",
  stages: {
    way: {
      steps: [
        "Draw the system with its parts",
        "Write one law for each part",
        "Join them to one equation",
        "Build it in a program, run it",
        "Compare it with the real system",
      ],
    },
    twins: {
      label:
        "On the left a mass on a spring and a damper, pushed by a force F. On the right a coil, a resistor and a capacitor in a row, driven by a voltage V.",
      draw: [
        wall(30, 100, 210, { part: "machine" }),
        spring(30, 150, 160, { part: "k" }),
        text(110, 108, "k", { part: "k" }),
        damper(30, 250, 160, { part: "c" }),
        text(110, 300, "c", { part: "c" }),
        box(190, 110, 80, 180, "m", { part: "m", tone: "action" }),
        arrow(270, 200, 326, 200, { part: "machine" }),
        text(300, 168, "F", { part: "machine" }),
        source(410, 100, 210, "V", { part: "circuit", down: true }),
        resistor(410, 100, 120, "R", { part: "c" }),
        coil(530, 100, 120, "L", { part: "m", tone: "action" }),
        capacitor(650, 100, 210, "C", { part: "k", down: true, other: true }),
        path("M410 310H650", { part: "circuit" }),
      ],
    },
    kinds: {
      head: ["The part", "Machine", "Circuit"],
      rows: [
        ["Keeps going", "mass", "coil"],
        ["Pushes back", "spring", "capacitor"],
        ["Loses energy", "damper", "resistor"],
        ["Drives it", "force", "voltage"],
        ["We watch", "speed", "current"],
      ],
    },
    tank: {
      label:
        "A tank with a pipe above and a valve below. Water comes in with q in and leaves through the valve. The level is h.",
      draw: [
        path("M180 90V340H460V90", { part: "tank" }),
        path("M180 200q20 -10 40 0t40 0t40 0t40 0t40 0t40 0t40 0", {
          part: "level",
          tone: "action",
        }),
        path("M60 50H260V84M60 74H236V84", { part: "in" }),
        arrow(248, 96, 248, 176, { part: "in", tone: "action" }),
        text(120, 112, "q_{in}", { part: "in", tone: "action" }),
        path("M460 300H500M460 324H500M500 294V330L540 294V330Z", {
          part: "out",
        }),
        arrow(550, 312, 630, 312, { part: "out", tone: "action" }),
        text(590, 350, "h / R", { part: "out", tone: "action" }),
        arrow(400, 248, 400, 212, { part: "level" }),
        arrow(400, 296, 400, 332, { part: "level" }),
        text(400, 272, "h", { part: "level" }),
        text(320, 378, "area A", { part: "tank" }),
      ],
    },
    rise: {
      label:
        "The level against time. It rises fast at first and then slower. After one time constant it has 63 percent of its end value.",
      draw: graph({
        at: [80, 60, 520, 290],
        x: [0, 5],
        y: [0, 1.15],
        xName: "time",
        yName: "level",
        xMarks: [
          [1, "τ"],
          [3, "3τ"],
        ],
        yMarks: [
          [0.632, "63%"],
          [1, "100%"],
        ],
        curves: [
          { f: (t) => 1 - Math.exp(-t), part: "curve", tone: "action" },
          { f: () => 1, part: "end", dashed: true, tone: "soft" },
          { f: () => 0.632, to: 1, part: "tau", dashed: true },
        ],
      }),
    },
    programs: {
      head: ["You study", "Take"],
      rows: [
        ["Circuits and boards", "Proteus"],
        ["Equations and control", "MATLAB"],
        ["Block diagrams", "Simulink"],
        ["Parts in 3D", "SolidWorks"],
        ["Stress and heat", "Ansys"],
      ],
    },
    board: {
      points: [
        "**Model:** equations that act alike",
        "**Simulation:** the program solves them",
        "**Twins:** $m$ and $L$, $c$ and $R$, $k$ and $1/C$",
        "**Tank and heat:** in minus out is stored",
        "**Time constant:** 63% after one $\\tau$",
        "**Last step:** compare with the real one",
      ],
    },
  },
  scenes: [
    {
      id: "why",
      title: "Model and simulation",
      lines: [
        {
          say: "How far will a machine swing if you push it? You can build it and see, or you can calculate it first.",
          cue: "twins:machine,m,k,c",
        },
        {
          say: "A model is a set of equations that acts like the real system. We only keep what matters.",
          cue: "way:3",
        },
        {
          say: "A simulation solves these equations in small steps of time and draws the result.",
          cue: "way:4",
        },
        {
          say: "It is cheap and safe, and you can change a value in a second. But compare it with a real measurement at the end.",
          cue: "way:5",
        },
      ],
      stop: {
        question:
          "You change the spring in your equations and run the program again. What was that?",
        choices: [
          "Two models, no simulation",
          "A changed model and a new simulation",
          "A test of the real machine",
          "A comparison with a measurement",
        ],
        answer: 1,
        because:
          "The equations are the model. Running them is the simulation. Nothing was measured yet.",
      },
    },
    {
      id: "twins",
      title: "Machines and circuits are twins",
      lines: [
        {
          say: "Almost every part does one of three things. It keeps going, it pushes back, or it loses energy.",
          cue: "kinds:3",
        },
        {
          say: "A mass keeps moving, and a coil keeps its current. Both don't like a quick change.",
          cue: "twins:m",
        },
        {
          say: "A spring pushes back when it is pressed. A capacitor pushes back when it is charged.",
          cue: "twins:k",
        },
        {
          say: "A damper and a resistor turn energy into heat.",
          cue: "twins:c",
        },
        {
          say: "Add up the forces on the mass, and you get this equation.",
          cue: "twins:machine,m,k,c",
          formula: "m\\ddot{x} + c\\dot{x} + kx = F",
        },
        {
          say: "Add up the voltages in the loop. It is the same equation with other letters. So one simulation can show both.",
          cue: "twins:circuit,m,k,c",
          formula: "L\\ddot{q} + R\\dot{q} + \\dfrac{q}{C} = V",
        },
      ],
      stop: {
        question:
          "A machine swings too long. You want the same cure in the circuit. What do you make bigger?",
        choices: ["$L$", "$R$", "$C$", "$V$"],
        answer: 1,
        because:
          "The machine needs more damping. The twin of the damper is the resistor, because both take energy out.",
      },
    },
    {
      id: "tank",
      title: "Tanks and heat",
      lines: [
        {
          say: "For a tank, use one sentence: what comes in, minus what goes out, is what stays.",
          cue: "tank:in,out,level",
          formula: "A\\,\\dfrac{dh}{dt} = q_{in} - \\dfrac{h}{R}",
        },
        {
          say: "A is the area of the tank, and R says how hard it is to get through the valve.",
          text: "$A$ is the area of the tank, and $R$ says how hard it is to get through the valve.",
          cue: "tank:tank,out",
          formula: "A\\,\\dfrac{dh}{dt} = q_{in} - \\dfrac{h}{R}",
        },
        {
          say: "The level rises fast and then slower. After one time constant it has sixty three percent of its way.",
          cue: "rise:curve,tau,end",
          formula: "\\tau = R\\,A",
        },
        {
          say: "A heated room is the same. Heat comes in, some leaves through the wall, and the rest makes it warmer.",
          cue: "rise:curve",
          formula: "C\\,\\dfrac{dT}{dt} = q_{in} - \\dfrac{T - T_{out}}{R}",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "First they ask for the program. Take the one that is made for your problem.",
          cue: "programs:5",
        },
        {
          say: "A model is the equations. A simulation is what happens when a program solves them.",
          cue: "board:2",
        },
        {
          say: "Know the twins: mass and coil, damper and resistor, spring and capacitor.",
          cue: "board:3",
        },
        {
          say: "For a tank or for heat, in minus out is stored. And it takes one time constant to get to sixty three percent.",
          cue: "board:5",
        },
        {
          say: "At the end, always compare with the real system.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const area = rand.of([0.5, 1.5, 2]);
    const valve = rand.of([40, 60, 100]);
    const m = rand.of([2, 4]);
    const c = rand.of([6, 10]);
    const k = rand.of([50, 80]);
    const v = 2;
    const x = 0.1;
    const F = 60;
    return [
      sort(
        rand,
        "Which parts are twins of each other?",
        {
          "Keeps going": ["Mass", "Coil"],
          "Pushes back": ["Spring", "Capacitor"],
          "Loses energy": ["Damper", "Resistor"],
        },
        "Mass and coil store energy of motion. Spring and capacitor store it in their state. Damper and resistor turn it into heat.",
      ),
      number(
        `A tank has an area of ${area} m², and its valve has $R = ${valve}$ s/m². What is the time constant?`,
        area * valve,
        "s",
        `$\\tau = RA = ${valve} \\times ${area} = ${area * valve}$ s. After this time the level has 63% of its end value.`,
      ),
      order(
        rand,
        "You have to simulate a new machine. Put the steps in order.",
        [
          "Draw it with its parts",
          "Write a law for each part",
          "Join the laws to one equation",
          "Build it in the program",
          "Run it",
          "Compare with a measurement",
        ],
        "The program can only solve what you give it. So the equation comes before the program, and the check comes last.",
      ),
      number(
        `A mass of ${m} kg moves at ${v} m/s, and it is ${x} m away from its rest. $F = ${F}$ N, $c = ${c}$ N s/m, $k = ${k}$ N/m. What is its acceleration?`,
        (F - c * v - k * x) / m,
        "m/s²",
        `$\\frac{F - cv - kx}{m} = \\frac{${F} - ${c * v} - ${k * x}}{${m}} = ${(F - c * v - k * x) / m}$ m/s².`,
      ),
      choice(
        rand,
        "The simulation of a pump looks perfect, but the real pump is 30% slower. What do you do?",
        [
          "Look for what the model left out, like friction",
          "Trust the model, because it has no noise",
          "Run it again with smaller steps only",
          "Change the measured values",
        ],
        "The real system is right. A model without friction is always too fast.",
      ),
      choice(
        rand,
        "You want to test a circuit with a microcontroller before you solder it. Which program do you take?",
        ["Proteus", "Ansys", "SolidWorks", "Excel"],
        "Proteus simulates the circuit together with the program of the microcontroller, and it can make the board as well.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is the difference between modeling and simulation?",
      say: "Modeling means finding equations that act like the system. Simulation means solving them with a program to see what happens.",
    },
    {
      ask: "Why do we simulate before we build?",
      say: "It is cheaper, faster and safer. I can try many values, and nothing breaks.",
    },
    {
      ask: "What is a dynamic system?",
      say: "A system that needs time to answer, because it stores energy. Its output depends on the past as well.",
    },
    {
      ask: "Why is a mass like a coil?",
      say: "Both keep going. The force on a mass changes its speed, and the voltage on a coil changes its current.",
    },
    {
      ask: "What is the twin of a damper, and why?",
      say: "The resistor. Both take energy out of the system and turn it into heat.",
    },
    {
      ask: "What is a transfer function?",
      say: "The output over the input, written in the variable s, when the system starts at rest.",
    },
    {
      ask: "What is a time constant?",
      say: "The time after which a first order system has done sixty three percent of its way.",
    },
    {
      ask: "Why is a tank a first order system?",
      say: "It has only one store, the water. So its equation has only a first derivative.",
    },
    {
      ask: "Which laws do you use for a circuit and for a machine?",
      say: "For a circuit, the laws of Kirchhoff. For a machine, the law of Newton: the sum of the forces is mass times acceleration.",
    },
    {
      ask: "How do you know that a model is good?",
      say: "I compare it with a measurement of the real system. If they agree in the range I need, the model is good enough.",
    },
    {
      ask: "What is the difference between MATLAB and Simulink?",
      say: "In MATLAB I write commands. In Simulink I join blocks to a diagram, and it solves the diagram over time.",
    },
  ],
};
export default lesson;
