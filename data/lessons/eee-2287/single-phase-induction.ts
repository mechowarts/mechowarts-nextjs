import {
  arrow,
  capacitor,
  circle,
  coil,
  dot,
  graph,
  line,
  path,
  placeIn,
  text,
  type Draw,
  type Graph,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { arc, gap, phasor, pull, secondCoil, tidy } from "./parts";

const forward = (x: number) => pull(1 - x, 0.22);
const backward = (x: number) => -pull(1 + x, 0.22);

/** The supply with the main coil M, and the branch of the second coil A. */
const circuit: Draw = [
  circle(80, 210, 34, "V", { part: "main" }),
  path("M80 176V70H280M80 244V370H280", { part: "main" }),
  line(280, 70, 280, 140, { part: "main" }),
  coil(280, 140, 160, "", { down: true, part: "main" }),
  line(280, 300, 280, 370, { part: "main" }),
  text(240, 220, "M", { part: "main" }),
  line(280, 70, 330, 70, { part: "second" }),
  gap(330, 70, 80, { part: "switch second", tone: "action" }),
  path("M410 70H500V90", { part: "second" }),
  capacitor(500, 90, 90, "", { down: true, part: "cap second" }),
  text(545, 135, "C", { part: "cap second" }),
  coil(500, 180, 160, "", { down: true, part: "second" }),
  path("M500 340V370H280", { part: "second" }),
  text(545, 260, "A", { part: "second" }),
  text(370, 24, "switch", { part: "switch", tone: "action" }),
];

const size: Graph = {
  at: [80, 50, 540, 300],
  x: [40, 700],
  y: [0, 1.12],
  xName: "C",
  curves: [{ f: (c) => secondCoil(c).torque, part: "curve" }],
};
const square = placeIn(size)(199, secondCoil(199).torque);
const top = placeIn(size)(367, 1);

const lesson: Lesson = {
  id: "single-phase-induction",
  course: "EEE 2287",
  title: "Single phase induction motor",
  topics: [
    "Starting",
    "Braking and speed control of single and 3 phase induction motor",
  ],
  asked:
    "In five of the eight finals, for 4 to 5 marks a part: why it does not start by itself, the two field theory, and the starting capacitor. It was in two class tests too.",
  recap: "write",
  stages: {
    fields: {
      label:
        "Two arrows of the same length turn in opposite directions. Their sum always points up or down, along the axis of the coil.",
      draw: [
        path("M340 20V400", { part: "axis", dashed: true }),
        path("M340 50V370", { part: "pulse", moves: true, only: true }),
        phasor(340, 210, 128, 130, "Φ/2", { part: "ahead", away: 34 }),
        phasor(340, 210, 128, 50, "Φ/2", {
          part: "back",
          tone: "action",
          away: 34,
        }),
        arc(340, 210, 78, 140, 200, { part: "ahead", tip: true }),
        arc(340, 210, 78, 40, -20, {
          part: "back",
          tone: "action",
          tip: true,
        }),
        arrow(340, 210, 340, 14, { part: "sum" }),
        text(362, 26, "sum", { part: "sum", at: "start" }),
        text(222, 262, "ahead", { part: "ahead" }),
        text(460, 262, "back", { part: "back", tone: "action" }),
      ],
    },
    torque: {
      label:
        "Torque against speed. One curve is for the field that turns ahead, one for the field that turns back. Their sum is zero at standstill.",
      draw: [
        graph({
          at: [40, 40, 600, 330],
          x: [-1, 1],
          y: [-1.15, 1.15],
          curves: [
            { f: forward, part: "ahead", from: -1, to: 1 },
            { f: backward, part: "back", from: -1, to: 1 },
            {
              f: (x) => forward(x) + backward(x),
              part: "sum",
              tone: "action",
              from: -1,
              to: 1,
            },
          ],
        }),
        text(440, 52, "ahead", { part: "ahead" }),
        text(240, 356, "back", { part: "back" }),
        text(505, 179, "sum", { part: "sum", tone: "action" }),
        dot(340, 205, { part: "zero", tone: "action" }),
        text(352, 229, "T = 0", { part: "zero", tone: "action", at: "start" }),
      ],
    },
    circuit: {
      label:
        "A supply V feeds the main coil M. Next to it, a second branch has a switch, a capacitor C and a second coil A.",
      draw: circuit,
    },
    angle: {
      label:
        "The voltage points to the right. The main current lags it. The second current of a split phase motor lags a little. With a capacitor it leads, and is at a right angle to the main current.",
      draw: [
        phasor(150, 210, 400, 0, "V"),
        phasor(150, 210, 250, -40, "I_m", { part: "main" }),
        phasor(150, 210, 220, -14, "I_a", { part: "split", only: true }),
        arc(150, 210, 110, -38, -16, { part: "split", only: true }),
        text(470, 340, "about 30°", { part: "split", only: true }),
        phasor(150, 210, 190, 50, "I_a", {
          part: "cap",
          tone: "action",
          only: true,
        }),
        arc(150, 210, 70, -38, 48, {
          part: "cap",
          tone: "action",
          only: true,
        }),
        text(470, 60, "about 90°", {
          part: "cap",
          tone: "action",
          only: true,
        }),
      ],
    },
    size: {
      label:
        "Starting torque against the capacitor. It rises, passes the point where the currents are at a right angle, reaches a top a little later, and falls slowly.",
      draw: [
        graph(size),
        text(110, 20, "torque", { at: "start" }),
        dot(square[0], square[1], { part: "right", tone: "action" }),
        text(square[0] + 22, square[1] + 30, "α = 90°", {
          part: "right",
          tone: "action",
          at: "start",
        }),
        dot(top[0], top[1], { part: "top", tone: "action" }),
        text(top[0], top[1] - 32, "highest", { part: "top", tone: "action" }),
      ],
    },
    types: {
      head: ["Motor", "Angle", "Start"],
      rows: [
        ["Split phase", "About 30°", "Low"],
        ["Capacitor start", "About 90°", "High"],
        ["Shaded pole", "Small", "Very low"],
      ],
    },
    against: {
      head: ["", "Single phase", "Three phase"],
      rows: [
        ["Start", "Needs help", "By itself"],
        ["Torque", "Pulses", "Steady"],
        ["Efficiency", "Lower", "Higher"],
        ["Size", "Bigger", "Smaller"],
      ],
    },
    write: {
      steps: [
        "Pulsing flux is two halves, $\\Phi_m/2$ each",
        "Their slips are $s$ and $2 - s$",
        "At $s = 1$ they are equal: $T = 0$",
        "$T_{st} = kI_mI_a\\sin\\alpha$",
        "$X_C = X_a + R_a\\tan(90° - \\phi_m)$",
        "The switch opens at 75% of $N_s$",
      ],
    },
  },
  scenes: [
    {
      id: "two",
      title: "Two half fields",
      lines: [
        {
          say: "The fan at home has only one phase. One coil gives a flux that grows, shrinks and turns over, but always along the same axis. It doesn't rotate.",
          cue: "fields:pulse,axis",
        },
        {
          say: "Here is a trick. You can replace this flux by two fields, each with half of its size. They turn at the same speed, one ahead and one back.",
          cue: "fields:ahead,back",
        },
        {
          say: "Add the two arrows at any moment. The sideways parts cancel, and the sum stays on the axis. This is the double revolving field theory.",
          cue: "fields:sum,axis,ahead,back",
          formula:
            "2 \\cdot \\dfrac{\\Phi_m}{2}\\cos\\omega t = \\Phi_m\\cos\\omega t",
        },
      ],
    },
    {
      id: "torque",
      title: "No start",
      lines: [
        {
          say: "Each half field pulls the rotor its own way. The first one gives the torque curve that you know.",
          cue: "torque:ahead",
        },
        {
          say: "The other one gives the same curve, turned around. Against this field, the slip is two minus s.",
          cue: "torque:back",
          formula: "s_b = \\dfrac{N_s + N}{N_s} = 2 - s",
        },
        {
          say: "At standstill, both slips are one. The two torques are equal and opposite, so the rotor only hums.",
          cue: "torque:zero,ahead,back",
          formula: "s = 1: \\quad T_f - T_b = 0",
        },
        {
          say: "But give it a push. Now the slip is smaller on one side, and that field wins. The motor runs on, in the way you pushed it.",
          cue: "torque:sum",
          formula: "s < 2 - s: \\quad T_f > T_b",
        },
      ],
      stop: {
        question:
          "A single phase motor runs with a slip of 0.05. What is the slip against the field that turns back?",
        choices: ["−0.05", "1.95", "0.95", "1.05"],
        answer: 1,
        because:
          "The rotor runs at $0.95N_s$ against that field: $(N_s + 0.95N_s)/N_s = 1.95$, which is $2 - s$.",
      },
    },
    {
      id: "second",
      title: "A second coil",
      lines: [
        {
          say: "To start without a push, add a second coil, ninety degrees from the main one. If its current is out of step, the two coils make a rotating field.",
          cue: "circuit:main,second",
        },
        {
          say: "The starting torque depends on both currents, and on the angle between them. No angle, no torque.",
          cue: "angle:main,split",
          formula: "T_{st} = kI_mI_a\\sin\\alpha",
        },
        {
          say: "A split phase motor makes the second coil from thin wire. Its high resistance gives an angle of about thirty degrees. That is enough for a small fan.",
          cue: "angle:split,main",
        },
        {
          say: "A capacitor does it better. The second current now leads the voltage, and the angle can be ninety degrees.",
          cue: "angle:cap,main",
        },
        {
          say: "At about three quarters of full speed, a centrifugal switch opens. The motor then runs on its main coil alone: capacitor start, induction run.",
          cue: "circuit:switch,main",
        },
        {
          say: "So these are the types. A shaded pole motor has only a copper ring on each pole. It is cheap, and very weak.",
          cue: "types",
        },
      ],
      stop: {
        question:
          "The centrifugal switch sticks and never opens. What is the danger?",
        choices: [
          "The motor turns backwards",
          "The second coil burns, since it is made for seconds only",
          "The main coil gets no current",
          "The motor can't start any more",
        ],
        answer: 1,
        because:
          "The second coil and its capacitor are built for a short time. If they stay on the line, they get too hot.",
      },
    },
    {
      id: "size",
      title: "How big a capacitor?",
      lines: [
        {
          say: "Say you want a right angle. The main current lags by some angle. Then the second current has to lead by the rest of ninety degrees.",
          cue: "angle:cap,main",
          formula: "\\phi_a = 90^\\circ - \\phi_m",
        },
        {
          say: "The capacitor first cancels the reactance of its coil. Then it adds enough for that lead.",
          cue: "circuit:cap,second",
          formula: "X_C = X_a + R_a\\tan\\phi_a",
        },
        {
          say: "From the reactance, you get the capacitor.",
          cue: "circuit:cap",
          formula: "C = \\dfrac{1}{2\\pi fX_C}",
        },
        {
          say: "Is ninety degrees the best start? Not quite. A bigger capacitor lets in more current, so the torque still grows. After its top, it falls slowly.",
          cue: "size:curve,right,top",
        },
        {
          say: "Compare it with a three phase motor. That one starts by itself, runs smoothly, and is smaller for the same power.",
          cue: "against",
          formula: "",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Write that a pulsing flux is the same as two half fields, that turn in opposite ways.",
          cue: "write:1",
        },
        {
          say: "Give both slips. Then set the slip to one, and the two torques cancel. Draw the three curves.",
          cue: "write:3",
        },
        {
          say: "For the start, add the second coil and write the torque with the sine.",
          cue: "write:4",
        },
        {
          say: "For the capacitor, find the angle of the main coil first. Everything else follows from it.",
          cue: "write:5",
        },
        {
          say: "Then say when the switch opens, and that the main coil runs on alone.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const n = rand.of([1410, 1425, 1440, 1455]);
    const s = (1500 - n) / 1500;
    const rm = rand.of([5, 6, 8]);
    const xm = rand.of([4, 5, 6]);
    const ra = rand.of([9, 10, 12]);
    const xa = rand.of([3, 4, 5]);
    const xc = xa + (ra * rm) / xm;
    const micro = 1e6 / (2 * Math.PI * 50 * xc);
    const lagM = rand.of([42, 45, 48]);
    const lagA = rand.of([12, 15, 18]);
    const im = rand.of([8, 10, 12]);
    const ia = rand.of([4, 5, 6]);
    const sin = (d: number) => Math.sin((d * Math.PI) / 180);
    return [
      number(
        `A 4 pole, 50 Hz single phase motor runs at ${n} rpm. What is its slip against the field that turns back?`,
        2 - s,
        "",
        `$s = (1500 - ${n})/1500 = ${tidy(s, 3)}$, so $2 - s = ${tidy(2 - s, 3)}$.`,
        1,
      ),
      choice(
        rand,
        "The second coil of a fan is broken. You turn the blades by hand, backwards. What happens?",
        [
          "It speeds up and runs on backwards",
          "It stops, and then runs forwards",
          "It hums and stands still",
          "It runs on, but only while you push",
        ],
        "The main coil has a field for each direction. The one that the rotor already follows wins.",
      ),
      number(
        `At the start, the main current lags the voltage by ${lagM}° and the current of the second coil lags by ${lagA}°. A capacitor then makes the second current lead by ${90 - lagM}°, with the same size. How many times higher is the starting torque?`,
        1 / sin(lagM - lagA),
        "times",
        `$\\sin\\alpha$ goes from $\\sin ${lagM - lagA}° = ${tidy(sin(lagM - lagA), 3)}$ to $\\sin 90° = 1$. So $1/${tidy(sin(lagM - lagA), 3)} = ${tidy(1 / sin(lagM - lagA), 2)}$.`,
      ),
      number(
        `Main coil $${rm} + j${xm}$ Ω, second coil $${ra} + j${xa}$ Ω, 50 Hz. Which capacitor puts the two starting currents at a right angle?`,
        micro,
        "µF",
        `$\\tan\\phi_a = ${rm}/${xm}$, so $X_C = ${xa} + ${ra} \\times ${tidy(rm / xm, 3)} = ${tidy(xc, 2)}$ Ω, and $C = 1/(100\\pi \\times ${tidy(xc, 2)}) = ${tidy(micro, 0)}$ µF.`,
      ),
      sort(
        rand,
        "Which motor is it?",
        {
          "Single phase": ["Its torque pulses", "Needs a second coil to start"],
          "Three phase": [
            "Its field has a constant size",
            "Swap two wires to turn it back",
          ],
        },
        "Three coils with three currents make a real rotating field. One coil only makes a pulsing one.",
      ),
      order(
        rand,
        "How does a capacitor start motor get going?",
        [
          "Both coils are on the line, one with the capacitor",
          "The two currents are about 90° apart",
          "A rotating field pulls the rotor",
          "At 75% of its speed the switch opens",
          "The motor runs on the main coil alone",
        ],
        "The second coil is only for the start.",
      ),
      number(
        `The main current is ${im} A and the current of the second coil ${ia} A, with 30° between them. The torque is $0.02\\,I_mI_a\\sin\\alpha$ N·m. How big is it?`,
        0.02 * im * ia * 0.5,
        "N·m",
        `$0.02 \\times ${im} \\times ${ia} \\times 0.5 = ${tidy(0.01 * im * ia, 2)}$ N·m.`,
      ),
    ];
  },
  written: [
    () => ({
      ask: "Explain the double revolving field theory. Use it to show that a single phase induction motor has no starting torque, but runs on after a push. Draw the torque slip curves.",
      guide: [
        [
          1.5,
          "A pulsing flux $\\Phi_m\\cos\\omega t$ equals two fields of $\\Phi_m/2$ that turn at $N_s$ in opposite ways",
        ],
        [1, "Slips: $s$ for the field ahead, $2 - s$ for the field back"],
        [
          1,
          "Standstill: $s = 2 - s = 1$, so $T_f = T_b$, and the torque is zero",
        ],
        [
          1.5,
          "Turning: $s < 1 < 2 - s$, so $T_f > T_b$. Three curves: ahead, back and their sum through zero",
        ],
      ],
      figure: {
        label:
          "Torque curves of the field ahead, the field back, and their sum.",
        draw: [
          graph({
            at: [40, 40, 600, 330],
            x: [-1, 1],
            y: [-1.15, 1.15],
            curves: [
              { f: forward, from: -1, to: 1 },
              { f: backward, from: -1, to: 1 },
              {
                f: (x) => forward(x) + backward(x),
                tone: "action",
                from: -1,
                to: 1,
              },
            ],
          }),
          text(440, 52, "ahead"),
          text(240, 356, "back"),
          text(505, 179, "sum", { tone: "action" }),
        ],
      },
    }),
    (rand) => {
      const rm = rand.of([4, 5, 7]);
      const xm = rand.of([3, 4, 6]);
      const ra = rand.of([8, 11, 14]);
      const xa = rand.of([3, 5]);
      const lag = (Math.atan2(xm, rm) * 180) / Math.PI;
      const xc = xa + (ra * rm) / xm;
      return {
        ask: `A 230 V, 50 Hz capacitor start motor has a main winding of $${rm} + j${xm}$ Ω and a starting winding of $${ra} + j${xa}$ Ω. Find the capacitor that puts the two currents at 90° when it starts, and draw the phasors.`,
        guide: [
          [
            1,
            `Main current lags by $\\phi_m = \\tan^{-1}(${xm}/${rm}) = ${tidy(lag)}°$`,
          ],
          [
            1,
            `The other current must lead by $90° - ${tidy(lag)}° = ${tidy(90 - lag)}°$. Sketch: $V$, $I_m$ below it, $I_a$ above it`,
          ],
          [
            1,
            `$X_C = ${xa} + ${ra}\\tan ${tidy(90 - lag)}° = ${tidy(xc, 2)}$ Ω`,
          ],
          [
            1,
            `$C = 1/(2\\pi \\times 50 \\times ${tidy(xc, 2)}) = ${tidy(1e6 / (100 * Math.PI * xc), 0)}$ µF`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "eeb791ed-851d-4277-8836-b5f6999a9a06",
      "256c79af-becd-42d7-8690-eb5c9467042b",
    ],
    final: [
      "30765f44-2727-453b-95d4-27c3bd7a97a6",
      "7281243f-4462-4209-b968-f1a7c7a82288",
      "d1aedbdc-79eb-4240-b64a-1ba7b3b3423d",
      "29e4e14e-b012-4a4d-9359-409a4d8537c0",
      "5acf3de9-2167-47e0-a7e8-6fb6a8ab7818",
      "3e507cc4-6a95-44aa-ad55-8c6dda97301f",
    ],
  },
};
export default lesson;
