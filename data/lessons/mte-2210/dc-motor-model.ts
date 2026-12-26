import {
  box,
  circle,
  coil,
  dot,
  graph,
  path,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { fraction, gain, stepBlock, sum, wire } from "./parts";

const lesson: Lesson = {
  id: "lab-dc-motor-model",
  course: "MTE 2210",
  title: "DC motor model in Simulink",
  topics: ["Modeling and simulation of an electromechanical system"],
  asked:
    "The syllabus has electromechanical systems, and the DC motor is their standard example. The board asks for its two equations and for the loop with the back EMF.",
  recap: "board",
  stages: {
    motor: {
      label:
        "On the left the circuit of the motor with voltage V, resistance R, coil L and the back EMF E. On the right the shaft with its rotor J, which turns with the speed omega against the friction b.",
      draw: [
        source(60, 110, 200, "V", { part: "circuit", down: true }),
        resistor(60, 110, 140, "R", { part: "circuit" }),
        coil(200, 110, 140, "L", { part: "circuit" }),
        path("M340 110V174M340 246V310H60", { part: "circuit" }),
        circle(340, 210, 36, "E", { part: "emf", tone: "action" }),
        path("M376 204H470M376 216H470", { part: "shaft" }),
        box(470, 150, 90, 120, "J", { part: "shaft" }),
        path("M560 204H610M560 216H610", { part: "shaft" }),
        path(
          "M590 178H630M590 242H630M596 178l-8 -14M610 178l-8 -14M624 178l-8 -14M596 256l-8 -14M610 256l-8 -14M624 256l-8 -14",
          {
            part: "shaft",
          },
        ),
        text(618, 284, "b", { part: "shaft" }),
        path("M470 120Q515 84 560 120M560 120L554 102M560 120L542 118", {
          part: "speed",
          tone: "action",
        }),
        text(515, 70, "ω", { part: "speed", tone: "action" }),
        text(210, 210, "i", { part: "current", tone: "action" }),
        path("M150 180H270M270 180L256 173M270 180L256 187", {
          part: "current",
          tone: "action",
        }),
      ],
    },
    diagram: {
      label:
        "The Simulink diagram. The voltage minus the back EMF goes into 1 over L s plus R, which gives the current. The gain K t gives the torque. The block 1 over J s plus b gives the speed. The speed goes back through K e to the minus sign.",
      draw: [
        stepBlock(4, 127, { part: "voltage" }),
        text(32, 78, "V", { part: "voltage" }),
        wire(
          [
            [60, 127],
            [100, 127],
          ],
          { part: "voltage" },
        ),
        sum(100, 127, "+-", { part: "sum", tone: "action" }),
        wire(
          [
            [144, 150],
            [184, 150],
          ],
          { part: "sum" },
        ),
        fraction(184, 150, 120, "1", "Ls + R", { part: "circuit" }),
        wire(
          [
            [304, 150],
            [356, 150],
          ],
          { part: "circuit" },
        ),
        text(328, 120, "i", { part: "circuit" }),
        gain(356, 150, "K_{t}", { part: "torque" }),
        wire(
          [
            [446, 150],
            [490, 150],
          ],
          { part: "torque" },
        ),
        text(466, 120, "T", { part: "torque" }),
        fraction(490, 150, 120, "1", "Js + b", { part: "shaft" }),
        wire(
          [
            [610, 150],
            [672, 150],
          ],
          { part: "shaft" },
        ),
        text(644, 120, "ω", { part: "shaft" }),
        dot(636, 150, { part: "emf", tone: "action" }),
        wire(
          [
            [636, 150],
            [636, 300],
            [420, 300],
          ],
          { part: "emf", tone: "action" },
        ),
        gain(330, 300, "K_{e}", { back: true, part: "emf", tone: "action" }),
        wire(
          [
            [330, 300],
            [76, 300],
            [76, 173],
            [100, 173],
          ],
          { part: "emf", tone: "action" },
        ),
        text(200, 268, "back EMF", { part: "emf", tone: "action" }),
      ],
    },
    speed: {
      label:
        "The speed after 24 volts are switched on. It rises to 200 radians per second and has 63 percent of it after half a second.",
      draw: graph({
        at: [90, 60, 530, 290],
        x: [0, 3],
        y: [0, 230],
        xName: "s",
        yName: "ω in rad/s",
        xMarks: [0.5, 1, 2],
        yMarks: [
          [126, "63%"],
          [200, "200"],
        ],
        curves: [
          {
            f: (t) => 200 * (1 - Math.exp(-t / 0.5)),
            part: "curve",
            tone: "action",
          },
          { f: () => 200, part: "end", dashed: true, tone: "soft" },
          { f: () => 126.4, to: 0.5, part: "tau", dashed: true },
        ],
      }),
    },
    current: {
      label:
        "The current after 24 volts are switched on. It jumps to nearly 12 amperes and falls to 2 amperes while the motor gets faster.",
      draw: graph({
        at: [90, 60, 530, 290],
        x: [0, 3],
        y: [0, 14],
        xName: "s",
        yName: "i in A",
        xMarks: [1, 2],
        yMarks: [2, 12],
        curves: [
          {
            f: (t) =>
              (2 + 10 * Math.exp(-t / 0.5)) * (1 - Math.exp(-t / 0.002)),
            part: "curve",
            tone: "action",
          },
          { f: () => 2, part: "end", dashed: true, tone: "soft" },
        ],
      }),
    },
    board: {
      points: [
        "**Circuit:** $L\\,di/dt + Ri = V - K_e\\omega$",
        "**Shaft:** $J\\,d\\omega/dt + b\\omega = K_t i$",
        "**Links:** torque $K_t i$, back EMF $K_e\\omega$",
        "**Start:** big current, only $R$ stops it",
        "**Load:** less speed, more current",
        "**Unit:** rad/s, times 9.55 is rpm",
      ],
    },
  },
  scenes: [
    {
      id: "two",
      title: "Two systems in one",
      lines: [
        {
          say: "A DC motor is a circuit and a turning shaft. Two things join them.",
          cue: "motor:circuit,emf,shaft",
        },
        {
          say: "First, the current makes a torque. Twice the current gives twice the torque.",
          cue: "motor:current,shaft,speed",
          formula: "T = K_t\\, i",
        },
        {
          say: "Second, a turning motor is also a generator. Its voltage works against the source. We call it back EMF.",
          cue: "motor:emf,speed",
          formula: "E = K_e\\, \\omega",
        },
        {
          say: "So the motor finds its speed by itself. The faster it runs, the less current is left to push it.",
          cue: "motor:emf,speed,current",
          formula: "E = K_e\\, \\omega",
        },
      ],
      stop: {
        question:
          "The motor stands still, and you switch it on. What limits the current?",
        choices: [
          "The back EMF",
          "The resistance R",
          "The friction of the shaft",
          "The mass of the rotor",
        ],
        answer: 1,
        because:
          "At zero speed there is no back EMF. After a few milliseconds only $R$ is left, so the start current is about $V/R$.",
      },
    },
    {
      id: "build",
      title: "Build the diagram",
      lines: [
        {
          say: "Start with a sum. The source is plus, and the back EMF is minus.",
          cue: "diagram:voltage,sum",
        },
        {
          say: "The circuit turns this voltage into a current. That is a transfer function with L and R.",
          text: "The circuit turns this voltage into a current. That is a transfer function with $L$ and $R$.",
          cue: "diagram:sum,circuit",
          formula: "L\\,\\dfrac{di}{dt} + R\\,i = V - K_e\\,\\omega",
        },
        {
          say: "A gain makes the torque. Then the shaft turns torque into speed, with its inertia J and its friction b.",
          text: "A gain makes the torque. Then the shaft turns torque into speed, with its inertia $J$ and its friction $b$.",
          cue: "diagram:torque,shaft",
          formula: "J\\,\\dfrac{d\\omega}{dt} + b\\,\\omega = K_t\\, i",
        },
        {
          say: "Now lead the speed back through K e to the minus sign. This wire is the most forgotten one.",
          text: "Now lead the speed back through $K_e$ to the minus sign. This wire is the most forgotten one.",
          cue: "diagram:emf,sum",
          formula: "E = K_e\\, \\omega",
        },
        {
          say: "Use letters in the blocks, and give their values in a script. Then you change a motor in one place.",
          cue: "diagram:circuit,torque,shaft,emf",
          formula: "",
        },
      ],
      stop: {
        question:
          "You forget the wire of the back EMF. What does the simulation show?",
        choices: [
          "The motor doesn't start",
          "The motor gets much too fast",
          "The motor turns backwards",
          "Nothing changes",
        ],
        answer: 1,
        because:
          "Nothing works against the source, so the current stays at $V/R$. Only friction holds the speed, and it gets far too high.",
      },
    },
    {
      id: "read",
      title: "Read the two scopes",
      lines: [
        {
          say: "Switch on twenty four volts. Our motor climbs to two hundred radians in each second.",
          text: "Switch on 24 V. Our motor climbs to 200 rad/s.",
          cue: "speed:curve,end",
          formula: "\\omega = \\dfrac{K_t V}{R b + K_t K_e}",
        },
        {
          say: "People like turns in a minute more. Multiply by sixty, and divide by two pi.",
          text: "People like turns in a minute more. Multiply by 60, and divide by $2\\pi$.",
          cue: "speed:curve,tau,end",
          formula: "200 \\times \\dfrac{60}{2\\pi} \\approx 1910\\ \\text{rpm}",
        },
        {
          say: "Now the current. It jumps to nearly twelve amperes, and then it falls to two, as the speed goes up.",
          text: "Now the current. It jumps to nearly 12 A, and then it falls to 2 A, as the speed goes up.",
          cue: "current:curve,end",
          formula:
            "i_{start} \\approx \\dfrac{V}{R} = \\dfrac{24}{2} = 12\\ \\text{A}",
        },
        {
          say: "What if a load brakes the shaft? It gets slower, the back EMF falls, and more current flows.",
          cue: "motor:shaft,emf,current,speed",
          formula: "i = \\dfrac{V - K_e\\,\\omega}{R}",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Write both equations, one for the circuit and one for the shaft.",
          cue: "board:2",
        },
        {
          say: "Say what joins them. The current makes torque, and the speed makes back EMF.",
          cue: "board:3",
        },
        {
          say: "Explain the start. Without speed there is no back EMF, so the current is big.",
          cue: "board:4",
        },
        {
          say: "With a load the motor gets slower. Then the back EMF is smaller, and more current flows.",
          cue: "board:5",
        },
        {
          say: "And say your units. The model gives radians in each second.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const V = rand.of([12, 24, 48]);
    const R = rand.of([1.5, 2, 4]);
    const speed = rand.of([100, 150, 200]);
    const K = rand.of([0.05, 0.1]);
    const v2 = rand.of([24, 30]);
    const back = Math.round(K * speed * 100) / 100;
    const amps = Math.round(((v2 - back) / 2) * 100) / 100;
    const J = rand.of([0.003, 0.006]);
    return [
      number(
        `A motor has $R = ${R}$ Ω, and you switch on ${V} V. How big is the current while the shaft still stands?`,
        V / R,
        "A",
        `There is no back EMF yet, so $i = V/R = ${V}/${R} = ${V / R}$ A.`,
      ),
      number(
        `$K_e = ${K}$ V s, $R = 2$ Ω. At ${v2} V the motor turns with ${speed} rad/s. How big is the current?`,
        amps,
        "A",
        `The back EMF is $${K} \\times ${speed} = ${back}$ V. So $i = \\frac{${v2} - ${back}}{2} = ${amps}$ A.`,
      ),
      number(
        `With a small $L$, the time constant of the motor is $\\dfrac{JR}{Rb + K_t K_e}$. Take $J = ${J}$, $R = 2$, $b = 0.001$ and $K_t = K_e = 0.1$. How long is it?`,
        (J * 2) / 0.012,
        "s",
        `$\\frac{${J} \\times 2}{0.002 + 0.01} = ${(J * 2) / 0.012}$ s. A heavy rotor needs longer.`,
      ),
      order(
        rand,
        "Follow the signal through the diagram.",
        ["Voltage minus back EMF", "Current", "Torque", "Speed", "Back EMF"],
        "The circuit makes current, $K_t$ makes torque, the shaft makes speed, and $K_e$ sends it back.",
      ),
      sort(
        rand,
        "Does it belong to the circuit or to the shaft?",
        {
          Circuit: ["Resistance R", "Coil L", "Back EMF"],
          Shaft: ["Inertia J", "Friction b", "Torque"],
        },
        "The circuit works with volts and amperes. The shaft works with torque and speed.",
      ),
      choice(
        rand,
        "You put a load on the shaft. The voltage stays the same. What happens?",
        [
          "The speed falls and the current rises",
          "The speed and the current fall",
          "The speed rises and the current falls",
          "Only the speed changes",
        ],
        "A slower shaft makes less back EMF. So more current flows, and it makes the torque for the load.",
      ),
    ];
  },
  viva: [
    {
      ask: "Why is a DC motor called an electromechanical system?",
      say: "It has an electrical part, the circuit, and a mechanical part, the shaft. Torque and back EMF join them.",
    },
    {
      ask: "Write the two equations of the motor.",
      say: "V is equal to R i, plus L times the change of i, plus K e times omega. And J times the change of omega, plus b omega, is equal to K t times i.",
    },
    {
      ask: "What is back EMF?",
      say: "The voltage that the turning motor makes itself. It grows with the speed and works against the source.",
    },
    {
      ask: "Why is the start current so big?",
      say: "At the start nothing turns, so there is no back EMF. Only the small resistance limits the current.",
    },
    {
      ask: "Why does the current rise when you put on a load?",
      say: "The motor gets slower, so its back EMF falls. Then more current flows, and that gives the torque for the load.",
    },
    {
      ask: "Are K t and K e the same?",
      say: "Yes, in basic units they have the same number, because electrical power turns into mechanical power without a loss.",
    },
    {
      ask: "Which order has the full model?",
      say: "Second order, because it stores energy in the coil and in the rotor. If the coil is small, we can leave it out and get first order.",
    },
    {
      ask: "What do you change to make the motor faster?",
      say: "The voltage. Without a load, the speed goes up with it in the same ratio.",
    },
    {
      ask: "Where does a load go in the diagram?",
      say: "Into a sum in front of the shaft block, with a minus sign. It takes torque away.",
    },
    {
      ask: "How do you turn radians per second into turns per minute?",
      say: "Multiply by sixty and divide by two pi. That is about nine point five five.",
    },
  ],
};
export default lesson;
