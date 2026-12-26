import {
  arrow,
  box,
  circle,
  coil,
  graph,
  line,
  path,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const lesson: Lesson = {
  id: "lab-dc-motor",
  course: "EEE 2288",
  title: "Separately excited DC motor in Simulink",
  topics: [
    "Simulation of separately excited DC motor characteristics using MATLAB Simulink",
  ],
  asked:
    "This is the first experiment of the lab in the last three series. The lab quiz asks for the formulas, the blocks, and what each curve is called.",
  recap: "board",
  stages: {
    circuit: {
      label:
        "A separately excited motor. One source feeds the armature, a second source feeds the field. A load brakes the shaft.",
      draw: [
        source(60, 90, 240, "V_a", { down: true, part: "arm" }),
        line(60, 90, 100, 90, { part: "arm" }),
        resistor(100, 90, 130, "R_a", { part: "arm" }),
        path("M230 90H290V160M290 250V330H60", { part: "arm" }),
        circle(290, 205, 45, "M", { part: "motor arm" }),
        path("M100 125H200", { part: "arm", only: true, moves: true }),
        text(150, 155, "I_a", { part: "arm", tone: "action" }),
        coil(430, 110, 200, "", { down: true, part: "field" }),
        path("M430 110V90H600M430 310V330H600", { part: "field" }),
        source(600, 90, 240, "V_f", { down: true, part: "field" }),
        text(495, 210, "field", { part: "field" }),
        path("M335 205H372", { part: "load motor" }),
        path("M372 175A32 32 0 0 1 372 235m14 -4l-14 4l5 -15", {
          part: "load",
          tone: "action",
        }),
        text(352, 285, "load", { part: "load", tone: "action" }),
      ],
    },
    model: {
      label:
        "The block diagram. Two sources and a constant feed the DC Machine block. Its output m goes to a bus selector and to the displays.",
      draw: [
        box(230, 130, 170, 170, ["DC", "Machine"], { part: "machine" }),
        box(20, 110, 110, 60, "V_a", { part: "va" }),
        arrow(130, 140, 226, 140, { part: "va" }),
        text(178, 112, "A", { part: "va" }),
        box(20, 260, 110, 60, "V_f", { part: "vf" }),
        arrow(130, 290, 226, 290, { part: "vf" }),
        text(178, 320, "F", { part: "vf" }),
        box(250, 20, 60, 50, "20", { part: "load", tone: "action" }),
        arrow(280, 70, 280, 126, { part: "load", tone: "action" }),
        text(296, 98, "TL", { part: "load", tone: "action", at: "start" }),
        arrow(400, 215, 466, 215, { part: "out" }),
        text(432, 188, "m", { part: "out" }),
        path("M470 120h14v190h-14z", { part: "out", fill: true }),
        arrow(484, 140, 526, 140, { part: "gain out" }),
        path("M530 92V188L624 140z", { part: "gain" }),
        text(562, 140, "9.55", { part: "gain", small: true }),
        arrow(624, 140, 660, 140, { part: "gain" }),
        text(630, 90, "rpm", { part: "gain" }),
        arrow(484, 225, 540, 225, { part: "out" }),
        text(552, 225, "I_a", { part: "out", at: "start" }),
        arrow(484, 290, 540, 290, { part: "out" }),
        text(552, 290, "T", { part: "out", at: "start" }),
        box(230, 350, 170, 50, "powergui", { part: "powergui" }),
      ],
    },
    steps: {
      steps: [
        "DC Machine block: choose a preset",
        "Sources on A and F, a constant on TL",
        "Bus selector, gain 9.55 and displays on m",
        "Add powergui. Set a long stop time",
        "Run. Read $N$, $I_a$ and $T$ when they stand still",
        "Change TL and run again, 5 or 6 times",
      ],
    },
    curves: {
      label:
        "Two graphs. The torque rises in a straight line with the current. The speed falls a little with the torque.",
      draw: [
        graph({
          at: [50, 80, 230, 230],
          x: [0, 1],
          y: [0, 1],
          xName: "I_a",
          yName: "T",
          curves: [{ f: (i) => 0.9 * i, part: "electric", tone: "action" }],
        }),
        text(165, 385, "electrical", { part: "electric" }),
        graph({
          at: [400, 80, 230, 230],
          x: [0, 1],
          y: [0, 1],
          xName: "T",
          yName: "N",
          curves: [
            {
              f: (t) => 0.85 - 0.12 * t,
              part: "mechanical",
              tone: "action",
            },
          ],
        }),
        text(515, 385, "mechanical", { part: "mechanical" }),
      ],
    },
    trace: {
      label:
        "The speed against time. It rises, swings a little, and then settles. Only the flat part counts.",
      draw: [
        graph({
          at: [60, 50, 560, 290],
          x: [0, 1],
          y: [0, 1.2],
          xName: "time",
          yName: "N",
          curves: [
            { f: (t) => 1 - Math.exp(-9 * t), to: 0.42, part: "start" },
            {
              f: (t) => 1 - Math.exp(-9 * t),
              from: 0.42,
              part: "flat",
              tone: "action",
            },
          ],
        }),
        line(295, 60, 295, 340, { dashed: true, part: "start flat" }),
        text(200, 260, "start", { part: "start" }),
        text(460, 140, "read here", { part: "flat", tone: "action" }),
      ],
    },
    board: {
      points: [
        "Own source for the field: $\\Phi$ is constant",
        "$T = K\\Phi I_a$: a straight line",
        "$N \\propto (V_a - I_a R_a)/\\Phi$: falls a little",
        "Speed out in rad/s, times 9.55 is rpm",
        "powergui, and wait until it settles",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "Load a motor, and it slows down. How much, and what does its current do? Here the computer finds out, so nothing can burn.",
          cue: "circuit:load,motor",
        },
        {
          say: "Separately excited means: the field has a source of its own. So the flux stays the same, whatever the armature does.",
          cue: "circuit:field",
        },
        {
          say: "With a constant flux, the torque simply follows the armature current.",
          cue: "circuit:arm,motor",
          formula: "T = K\\Phi\\,I_a",
        },
        {
          say: "More current also means more voltage lost in the armature. Less is left for the back EMF, so the speed falls a little.",
          cue: "circuit:arm",
          formula: "N \\propto \\dfrac{V_a - I_a R_a}{\\Phi}",
        },
      ],
    },
    {
      id: "model",
      title: "Build the model",
      lines: [
        {
          say: "The DC Machine block is our motor. A preset fills in its data, for example five horse power, two hundred and forty volts.",
          text: "The DC Machine block is our motor. A preset fills in its data, for example 5 HP, 240 V.",
          cue: "model:machine",
        },
        {
          say: "It needs two DC sources. One goes to A plus and A minus, the armature. The other goes to F plus and F minus, the field.",
          text: "It needs two DC sources. One goes to A+ and A−, the armature. The other goes to F+ and F−, the field.",
          cue: "model:va,vf",
        },
        {
          say: "T L is the load torque. A constant block sets it, here to twenty newton metres.",
          text: "TL is the load torque. A constant block sets it, here to 20 N·m.",
          cue: "model:load",
        },
        {
          say: "The output m carries all results in one wire. A bus selector picks speed, armature current and torque.",
          cue: "model:out",
        },
        {
          say: "The speed comes in radians per second. A gain turns it into r p m.",
          text: "The speed comes in rad/s. A gain turns it into rpm.",
          cue: "model:gain",
          formula: "\\dfrac{60}{2\\pi} = 9.55",
        },
        {
          say: "Last, put a powergui block in the window. It has no wire, but without it the circuit doesn't run.",
          cue: "model:powergui",
          formula: "",
        },
      ],
      stop: {
        question:
          "The display behind the bus selector shows 157. How fast is the motor?",
        choices: [
          "157 rpm",
          "About 16 rpm",
          "About 1500 rpm",
          "About 9400 rpm",
        ],
        answer: 2,
        because:
          "The block gives rad/s. $157 \\times 9.55 \\approx 1500$ rpm. Without the gain you would write down a speed that is almost ten times too small.",
      },
    },
    {
      id: "run",
      title: "Run and read",
      lines: [
        {
          say: "Run it, and wait until the numbers stand still. Then read speed, current and torque.",
          cue: "steps:5",
        },
        {
          say: "Change the load torque and run again. Five or six loads make a good curve.",
          cue: "steps:6",
        },
        {
          say: "Torque against current is a straight line through zero. It is called the electrical characteristic.",
          cue: "curves:electric",
        },
        {
          say: "Speed against torque falls a little. It is the mechanical characteristic. It tells you what a machine on the shaft will feel.",
          cue: "curves:mechanical",
        },
        {
          say: "How much it falls is the speed regulation. A small one means a stiff motor that hardly slows down.",
          cue: "curves:mechanical",
          formula: "\\dfrac{N_0 - N}{N} \\times 100\\%",
        },
      ],
      stop: {
        question: "You double the load torque. What do current and speed do?",
        choices: [
          "The current doubles, and the speed halves",
          "The current doubles, and the speed falls a little",
          "The current stays, and the speed falls a little",
          "The current halves, and the speed stays",
        ],
        answer: 1,
        because:
          "The flux is constant, so double torque needs double current. The speed only loses the small extra drop $I_a R_a$.",
      },
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "Stop the run too early, and the motor is still speeding up. Make the stop time longer until every curve is flat.",
          cue: "trace:flat",
        },
        {
          say: "An X Y graph draws the start too, so it looks wild. The true curve has one point for each load, after it has settled.",
          text: "An XY graph draws the start too, so it looks wild. The true curve has one point for each load, after it has settled.",
          cue: "trace:start",
        },
        {
          say: "And if you forget the field source, there is no flux. So there is no torque and no back EMF, and the current is huge.",
          cue: "model:vf",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Say what separately excited means, and why the flux is constant.",
          cue: "board:1",
        },
        {
          say: "Draw the two curves, name them, and give the formula behind each.",
          cue: "board:3",
        },
        {
          say: "And explain the blocks: the machine, the selector, the gain, and powergui.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const w = rand.of([105, 146, 178, 188]);
    const k = rand.of([0.9, 1.1, 1.2]);
    const torque = rand.of([12, 18, 24]);
    const ra = rand.of([0.5, 1, 2]);
    const ia = rand.of([10, 15, 20]);
    const loaded = rand.of([1450, 1600, 1750]);
    const drop = rand.of([40, 60, 80]);
    const speed = ((240 - ia * ra) / 1.25) * 9.55;
    return [
      number(
        `The bus selector gives a speed of ${w} rad/s. How many rpm is that?`,
        (w * 60) / (2 * Math.PI),
        "rpm",
        `$${w} \\times 60/(2\\pi) = ${tidy((w * 60) / (2 * Math.PI), 0)}$ rpm.`,
      ),
      number(
        `A motor has $K\\Phi$ = ${k} N·m/A. Which armature current makes a torque of ${torque} N·m?`,
        torque / k,
        "A",
        `$I_a = T/(K\\Phi) = ${torque}/${k} = ${tidy(torque / k, 1)}$ A.`,
      ),
      number(
        `$V_a$ = 240 V, $R_a$ = ${ra} Ω, $K\\Phi$ = 1.25 V·s/rad. The motor takes ${ia} A. What is its speed in rpm?`,
        speed,
        "rpm",
        `$E_b = 240 - ${ia} \\times ${ra} = ${240 - ia * ra}$ V. Divided by 1.25 this is ${tidy((240 - ia * ra) / 1.25, 1)} rad/s, or ${tidy(speed, 0)} rpm.`,
      ),
      number(
        `Without load the motor runs at ${loaded + drop} rpm, with full load at ${loaded} rpm. What is its speed regulation?`,
        (100 * drop) / loaded,
        "%",
        `$${drop}/${loaded} \\times 100 = ${tidy((100 * drop) / loaded)}$%. The speed at full load goes below the line.`,
        3,
      ),
      order(
        rand,
        "Put the work in order.",
        [
          "Choose a preset for the DC Machine block",
          "Connect both sources and the load torque",
          "Pick speed, current and torque from output m",
          "Run until the values stand still, and note them",
          "Change the load torque and run again",
          "Draw the characteristics from the table",
        ],
        "First the model, then one run for each load. The curves need all the runs.",
      ),
      choice(
        rand,
        "In the simulation the motor hardly turns, but it takes a huge armature current. What did you forget?",
        [
          "The source at F+ and F−",
          "The gain of 9.55",
          "The bus selector",
          "The load torque",
        ],
        "Without a field there is no flux. So there is no back EMF to hold the current back, and no torque either.",
      ),
    ];
  },
  viva: [
    {
      ask: "What does separately excited mean?",
      say: "The field winding has its own DC source. It isn’t connected to the armature.",
    },
    {
      ask: "Which characteristics did you find?",
      say: "Torque against armature current, speed against armature current, and speed against torque.",
    },
    {
      ask: "Which one is the electrical and which the mechanical characteristic?",
      say: "Torque against armature current is the electrical one. Speed against torque is the mechanical one.",
    },
    {
      ask: "Why is torque against current a straight line?",
      say: "Torque is K times flux times armature current. The flux is constant here, so the torque is proportional to the current.",
    },
    {
      ask: "Why does the speed fall with load?",
      say: "More load needs more current. Then more voltage drops in the armature, so the back EMF and the speed are smaller.",
    },
    {
      ask: "What is back EMF?",
      say: "The voltage that the turning armature makes itself. It works against the supply, and it is the supply voltage minus the armature drop.",
    },
    {
      ask: "What does the powergui block do?",
      say: "It solves the electrical part of the model. Every model with power blocks needs one.",
    },
    {
      ask: "Why is there a gain of 9.55?",
      say: "The machine block gives its speed in radians per second. 60 divided by 2 pi is 9.55, and that makes it rpm.",
    },
    {
      ask: "What is the bus selector for?",
      say: "The output m holds many signals. The selector takes out the ones we need: speed, current and torque.",
    },
    {
      ask: "How can you change the speed of this motor?",
      say: "With the armature voltage below the rated speed. Above it, by making the field weaker.",
    },
    {
      ask: "What happens if the field of a running motor opens?",
      say: "The flux almost disappears. The current gets very big, and a motor with little load can run away.",
    },
    {
      ask: "Why simulate, and not just measure?",
      say: "You can try any load and any voltage without damage, and see torque and current directly. Then you know what to expect at the bench.",
    },
  ],
};
export default lesson;
