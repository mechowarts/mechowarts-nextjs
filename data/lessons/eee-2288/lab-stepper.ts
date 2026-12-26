import {
  arrow,
  box,
  circle,
  graph,
  line,
  path,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { pot, tidy } from "./parts";

/** Which coils are on in each step: a row for each step, a letter for A to D. */
const timing = (steps: string[]): Draw => {
  const w = 540 / steps.length;
  return [0, 1, 2, 3].map((coil) => {
    const low = 95 + coil * 90;
    let d = `M100 ${low}`;
    steps.forEach((step, i) => {
      const y = step[coil] === "1" ? low - 50 : low;
      d += `V${y}H${100 + Math.round((i + 1) * w)}`;
    });
    return [
      text(60, low - 25, "ABCD"[coil], { part: "names" }),
      path(d + `V${low}`, { part: "on", tone: "action" }),
    ];
  });
};

const needle = (degrees: number, part: string): Draw => {
  const a = (degrees * Math.PI) / 180;
  const x = 88 * Math.sin(a);
  const y = 88 * Math.cos(a);
  return arrow(210 - x, 210 + y, 210 + x, 210 - y, {
    part,
    only: true,
    tone: "action",
  });
};

const lesson: Lesson = {
  id: "lab-stepper",
  course: "EEE 2288",
  title: "Stepper motor: wave, full and half step",
  topics: ["Control of a stepper motor in full step, wave and half step mode"],
  asked:
    "The last two series did this on the stepper board. The reports count the pulses for one turn in each mode, and explain why half step needs twice as many.",
  recap: "board",
  stages: {
    cut: {
      label:
        "A simple stepper. Four coils A, B, C and D stand around a rotor that is a magnet. The rotor points to the coil that is on.",
      draw: [
        circle(210, 210, 185, []),
        box(180, 30, 60, 70, "A", { part: "A" }),
        box(320, 180, 70, 60, "B", { part: "B" }),
        box(180, 320, 60, 70, "C", { part: "C" }),
        box(30, 180, 70, 60, "D", { part: "D" }),
        circle(210, 210, 12, [], { part: "rotor" }),
        circle(210, 210, 96, [], { part: "rotor" }),
        needle(0, "atA"),
        needle(45, "between"),
        needle(90, "atB"),
        text(550, 100, "one pulse", { part: "pulse" }),
        text(550, 210, "one step", { part: "pulse" }),
        arrow(550, 125, 550, 185, { part: "pulse" }),
      ],
    },
    wave: {
      label: "Wave mode. Only one coil is on: A, then B, then C, then D.",
      draw: timing(["1000", "0100", "0010", "0001"]),
    },
    full: {
      label:
        "Full step mode. Two coils are always on: A and B, B and C, C and D, D and A.",
      draw: timing(["1100", "0110", "0011", "1001"]),
    },
    half: {
      label:
        "Half step mode. One coil and two coils take turns, so there are eight steps.",
      draw: timing([
        "1000",
        "1100",
        "0100",
        "0110",
        "0010",
        "0011",
        "0001",
        "1001",
      ]),
    },
    modes: {
      head: ["Mode", "Coils on", "Pulses per turn"],
      rows: [
        ["Wave", "1", "200"],
        ["Full step", "2", "200"],
        ["Half step", "1 or 2", "400"],
      ],
    },
    rig: {
      label:
        "The board. Pulses come from a push button or from an oscillator with a knob. They go to the driver, and the driver switches the coils of the motor.",
      draw: [
        box(20, 50, 190, 80, "single step", { part: "single" }),
        box(20, 230, 190, 80, "oscillator", { part: "osc" }),
        pot(250, 240, 120, { part: "osc" }),
        text(330, 335, "speed", { part: "osc" }),
        path("M210 90H330V130H396m-14 -8l14 8l-14 8", { part: "single" }),
        path("M210 255H232M300 255H350V170H396m-14 -8l14 8l-14 8", {
          part: "osc",
          dashed: true,
        }),
        box(400, 100, 120, 100, "driver", { part: "driver", tone: "action" }),
        [115, 138, 162, 185].map((y) =>
          line(520, y, 570, y, { part: "driver motor" }),
        ),
        circle(620, 150, 50, "M", { part: "motor" }),
        box(400, 250, 120, 60, "reset", { part: "reset" }),
        box(540, 250, 120, 60, "CW", { part: "turn" }),
        arrow(460, 250, 460, 204, { part: "reset" }),
      ],
    },
    shake: {
      label:
        "How much the motor shakes against the pulse rate. At one rate there is a high peak.",
      draw: [
        graph({
          at: [90, 50, 520, 280],
          x: [0, 10],
          y: [0, 1.1],
          xName: "pulses per second",
          yName: "shaking",
          curves: [
            {
              f: (f) => 0.12 + 0.8 * Math.exp(-((f - 4) ** 2) / 0.5),
              part: "peak",
              tone: "action",
            },
          ],
        }),
        text(385, 90, "resonance", { part: "peak", at: "start" }),
      ],
    },
    steps: {
      steps: [
        "Connect the coils, uni- or bipolar",
        "Choose the mode, then press reset",
        "Single step: count one whole turn",
        "Do the same in the other two modes",
        "Oscillator: turn the knob",
        "Change the direction and watch",
      ],
    },
    board: {
      points: [
        "One pulse, one step. Nothing checks it",
        "Angle: $\\theta = 360°/N$",
        "Speed: $n = 60f/N$",
        "$N$: wave and full 200, half step 400",
        "Two coils on pull stronger than one",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "Here is a motor that you can count. One pulse makes one small step, and then it holds still.",
          cue: "cut:pulse,rotor",
        },
        {
          say: "Look inside. When coil A is on, the magnet of the rotor turns to A and stays there.",
          cue: "cut:A,rotor,atA",
        },
        {
          say: "Now A goes off and B goes on. The rotor moves on to B. That was one step.",
          cue: "cut:B,rotor,atB",
        },
        {
          say: "Our real motor has many small teeth, so its step is much smaller. It needs two hundred of them for one turn.",
          cue: "modes:1",
          formula: "\\theta = \\dfrac{360°}{200} = 1.8°",
        },
      ],
    },
    {
      id: "modes",
      title: "Three ways to switch the coils",
      lines: [
        {
          say: "Wave mode is the simplest. Only one coil is on at a time: A, B, C, D, and again.",
          cue: "wave:on,names",
        },
        {
          say: "In full step mode two neighbours are always on. The step is as big as before, but the motor pulls stronger.",
          cue: "full:on,names",
        },
        {
          say: "When A and B are both on, the rotor stands in the middle between them.",
          cue: "cut:A,B,rotor,between",
        },
        {
          say: "Half step mode uses this trick. One coil, two coils, one coil, two coils. So it can also stop in between.",
          cue: "half:on,names",
        },
        {
          say: "The step is half as big now, so one turn needs twice as many pulses.",
          cue: "modes:3",
          formula: "\\theta = \\dfrac{360°}{400} = 0.9°",
        },
      ],
      stop: {
        question:
          "In half step mode you give 100 pulses. How far does the motor turn?",
        choices: ["180°", "90°", "100°", "45°"],
        answer: 1,
        because:
          "$100 \\times 0.9° = 90°$. In full step mode the same pulses make 180°.",
      },
    },
    {
      id: "bench",
      title: "On the board",
      lines: [
        {
          say: "First connect the single step button to the pulse input. Press reset, mark the shaft, and count until the mark comes back.",
          cue: "rig:single,driver,motor,reset",
        },
        {
          say: "Do this in all three modes. You should count two hundred, two hundred, and four hundred.",
          cue: "steps:4",
        },
        {
          say: "Then take the wire to the oscillator. It gives the pulses by itself, and its knob sets how many in each second.",
          cue: "rig:osc,driver,motor",
        },
        {
          say: "More pulses in a second means more speed. Divide by the pulses of one turn, and multiply by sixty.",
          cue: "rig:osc,motor",
          formula: "n = \\dfrac{60 f}{N}",
        },
      ],
      stop: {
        question:
          "The oscillator gives 200 pulses per second. You change from full step to half step. What happens?",
        choices: [
          "The motor turns half as fast, but smoother",
          "The motor turns twice as fast",
          "The speed stays, only the torque changes",
          "The motor turns back",
        ],
        answer: 0,
        because:
          "$n = 60f/N$. $N$ goes from 200 to 400, so the speed falls from 60 to 30 rpm. The smaller steps run more smoothly.",
      },
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "Turn the knob up slowly. At one certain speed the motor shakes and hums loudly. This is resonance.",
          cue: "shake:peak",
        },
        {
          say: "Go through it quickly, or use half steps. If you stay there, the motor can lose steps.",
          cue: "shake:peak",
        },
        {
          say: "And the driver doesn't notice it. No sensor tells it where the shaft is, so it still believes that all steps were made.",
          cue: "rig:driver,motor",
        },
        {
          say: "If the motor only trembles, two coils are swapped, so the order is wrong. Read the letters on your board. On ours, the neighbours are A, C, B, D.",
          cue: "cut:A,B,C,D",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Write the pulse pattern of the three modes. It is the most likely question.",
          cue: "board:1",
        },
        {
          say: "Work out step angle and speed from the number of pulses.",
          cue: "board:4",
        },
        {
          say: "And say why full step is stronger, and why half step is finer.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const n = rand.of([48, 100, 180, 400]);
    const pulses = rand.of([25, 60, 80, 150]);
    const f = rand.of([100, 250, 400, 500]);
    const rpm = rand.of([30, 45, 90]);
    const half = rand.of([true, false]);
    const turn = half ? 400 : 200;
    return [
      number(
        `A stepper needs ${n} pulses for one turn. What is its step angle?`,
        360 / n,
        "°",
        `$360°/${n} = ${tidy(360 / n)}°$.`,
      ),
      number(
        `Our motor has a full step of 1.8°. It gets ${pulses} pulses in ${half ? "half" : "full"} step mode. How far does it turn?`,
        (pulses * 360) / turn,
        "°",
        `One step is ${360 / turn}°, so $${pulses} \\times ${360 / turn}° = ${tidy((pulses * 360) / turn)}°$.`,
      ),
      number(
        `The oscillator gives ${f} pulses per second in full step mode, with 200 pulses for one turn. What is the speed?`,
        (60 * f) / 200,
        "rpm",
        `$n = 60 \\times ${f}/200 = ${(60 * f) / 200}$ rpm.`,
      ),
      number(
        `The motor should turn with ${rpm} rpm in half step mode. How many pulses per second do you need?`,
        (rpm * 400) / 60,
        "Hz",
        `$f = nN/60 = ${rpm} \\times 400/60 = ${tidy((rpm * 400) / 60, 0)}$ Hz.`,
      ),
      order(
        rand,
        "Half step mode starts with coil A. Put the next steps in order.",
        ["A", "A and B", "B", "B and C", "C", "C and D"],
        "One coil and two coils take turns, and the pattern walks round: A, AB, B, BC, C, CD, D, DA.",
      ),
      sort(
        rand,
        "Which mode is it?",
        {
          Wave: ["One coil on at a time", "The least torque"],
          "Full step": ["Always two coils on"],
          "Half step": [
            "400 pulses for one turn",
            "One and two coils take turns",
          ],
        },
        "Wave and full step have the same step angle. They differ in torque. Half step has half the angle.",
      ),
      choice(
        rand,
        "You sent 200 full steps, but the mark on the shaft stopped 18° too early. What happened?",
        [
          "It lost 10 steps, because the load or the pulse rate was too high",
          "The mode was half step",
          "The motor turned the other way",
          "The step angle changed to 1.6°",
        ],
        "$18°/1.8° = 10$ steps are missing. With half steps it would have stopped after 180°.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is a stepper motor?",
      say: "A motor that turns by a fixed angle with each pulse. So you know its position by counting the pulses.",
    },
    {
      ask: "What is the step angle, and how big is it here?",
      say: "The angle of one step, 360 degrees divided by the pulses of one turn. Here it is 1.8 degrees in full step and 0.9 in half step.",
    },
    {
      ask: "Give the pattern of the wave mode.",
      say: "A, B, C, D, one after the other. Only one coil is on at a time.",
    },
    {
      ask: "Give the pattern of the full step mode.",
      say: "A and B, B and C, C and D, D and A. Two neighbours are always on. On our board the coils stand in the order A, C, B, D, so there it starts with A and C.",
    },
    {
      ask: "Why is full step stronger than wave mode?",
      say: "Two coils pull at the same time. Together they give about 1.4 times the torque of one coil.",
    },
    {
      ask: "Why does half step need twice as many pulses?",
      say: "The rotor also stops between two coils, so each step is half as big. One turn then has 400 steps and not 200.",
    },
    {
      ask: "How do you change the speed?",
      say: "With the number of pulses in each second. The speed is 60 f divided by the pulses of one turn.",
    },
    {
      ask: "How do you change the direction?",
      say: "By sending the same pattern in the opposite order. On the board there is a key for it.",
    },
    {
      ask: "What is the difference between unipolar and bipolar?",
      say: "In unipolar mode the current flows only one way through each half coil. In bipolar mode it flows both ways through the whole coil, and that gives more torque.",
    },
    {
      ask: "What is resonance in a stepper?",
      say: "At a certain pulse rate the steps fit the natural swing of the rotor. It shakes strongly and can lose steps.",
    },
    {
      ask: "Stepper or servo, what is the difference?",
      say: "A stepper runs in an open loop and is cheap. A servo measures its position and corrects it, so it is better at high speed and changing load.",
    },
    {
      ask: "Where are stepper motors used?",
      say: "In 3D printers, scanners, and small CNC machines. They fit where the load is small and well known.",
    },
  ],
};
export default lesson;
