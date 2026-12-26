import {
  arrow,
  box,
  circle,
  coil,
  graph,
  line,
  path,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { stepper, tidy } from "./parts";

/** A supply with the field coil and the armature M in one line. */
const series: Draw = [
  circle(90, 220, 40, "", { part: "supply" }),
  path("M70 220C78 200 84 200 90 220S102 240 110 220", { part: "supply" }),
  path("M90 180V90H180", { part: "supply" }),
  coil(180, 90, 220, "", { part: "field", tone: "action" }),
  text(290, 44, "field", { part: "field", tone: "action" }),
  path("M400 90H520V160", { part: "armature" }),
  circle(520, 220, 48, "M", { part: "armature" }),
  path("M506 160h28v12h-28zM506 268h28v12h-28z", { part: "armature" }),
  text(520, 384, "armature", { part: "armature" }),
  path("M520 280V350H90V260", { part: "armature" }),
  path("M90 180V90H520V160M520 280V350H90V260", {
    part: "current",
    moves: true,
    only: true,
  }),
  text(300, 316, "same i", { part: "current", tone: "action", only: true }),
];

const view = (part: string, degrees: number, on: string, words: string) => [
  stepper(230, 210, degrees, on, { part, only: true }),
  text(550, 210, words, { part, only: true, tone: "action" }),
];

const lesson: Lesson = {
  id: "special-motors",
  course: "EEE 2287",
  title: "Universal, reluctance and other special motors",
  topics: [
    "Universal motor",
    "Switched reluctance motors",
    "Reluctance motor and electrostatic motor",
  ],
  asked:
    "In each of the last four finals, for 2 to 4 marks a part. The universal motor comes most: its connection, how it runs on AC, and its speed control. The others are short notes.",
  recap: "write",
  stages: {
    series: {
      label:
        "A supply, a field coil and the armature of a motor, all in one line. The same current flows through them.",
      draw: series,
    },
    square: {
      label:
        "The current is a sine wave. The torque follows its square, so it pulses, but it never goes below zero.",
      draw: [
        graph({
          at: [70, 40, 560, 330],
          x: [0, 720],
          y: [-1.2, 1.2],
          curves: [
            { f: (d) => Math.sin((d * Math.PI) / 180), part: "current" },
            {
              f: (d) => Math.sin((d * Math.PI) / 180) ** 2,
              part: "torque",
              tone: "action",
            },
          ],
        }),
        text(290, 384, "i", { part: "current" }),
        text(282, 40, "torque", { part: "torque", tone: "action" }),
      ],
    },
    speed: {
      head: ["Method", "Result"],
      rows: [
        ["Series resistor", "Simple, wastes heat"],
        ["Tapped field", "Fewer turns: faster"],
        ["Governor", "Holds one speed"],
        ["Electronics", "Smooth, the best"],
      ],
    },
    srm: {
      label:
        "A stator with six poles and a rotor with four teeth. The rotor has no coil. A pair of poles with current pulls the nearest teeth into line.",
      draw: [
        view("near", 12, "B", "B pulls"),

        view("next", 42, "C", "C pulls"),
      ],
    },
    ramp: {
      label:
        "Inductance against the rotor angle rises, stays at its top and falls. The current is switched on only while it rises.",
      draw: [
        line(70, 190, 640, 190),
        path("M70 160H150L300 60H380L530 160H640", { part: "curve" }),
        text(90, 30, "L", { part: "curve", at: "start" }),
        line(70, 370, 640, 370),
        path("M70 370H150V270H290V370H640", { part: "motor", tone: "action" }),
        text(220, 240, "current", { part: "motor", tone: "action" }),
        path("M150 160V270M300 60V370", { part: "motor", dashed: true }),
        text(490, 60, "brakes", { part: "brake" }),
        text(180, 90, "drives", { part: "motor", at: "end", tone: "action" }),
        text(600, 396, "angle"),
      ],
    },
    kinds: {
      head: ["Motor", "Rotor", "Use"],
      rows: [
        ["Reluctance", "Shaped iron", "Pumps, fans"],
        ["Hysteresis", "Smooth steel", "Clocks"],
      ],
    },
    hyst: {
      steps: [
        "$T = 0.6/2\\pi = 0.095$ N·m",
        "$N_s = 120 \\times 50/20 = 300$ rpm",
        "$P = 0.6 \\times 300/60 = 3$ W",
        "Blocked: 3 W of heat. In step: 0 W",
      ],
    },
    plates: {
      label:
        "A row of fixed plates with plus and minus, and below it a row on the rotor, a little to the left. Plus pulls minus, so the rotor moves to the right.",
      draw: [
        ["+", "−", "+", "−"].map((sign, i) =>
          box(90 + i * 140, 100, 90, 60, sign, { part: "fixed" }),
        ),
        ["−", "+", "−", "+"].map((sign, i) =>
          box(40 + i * 140, 220, 90, 60, sign, {
            part: "moving",
            tone: "action",
          }),
        ),
        text(340, 60, "fixed plates", { part: "fixed" }),
        text(290, 334, "rotor", { part: "moving", tone: "action" }),
        arrow(350, 334, 480, 334, { part: "moving", tone: "action" }),
      ],
    },
    versus: {
      head: ["", "Electrostatic", "Induction"],
      rows: [
        ["Force", "On charges", "On currents"],
        ["Supply", "High voltage", "Normal"],
        ["Inside", "Plates", "Coils, iron"],
        ["Power", "Milliwatts", "To megawatts"],
      ],
    },
    write: {
      steps: [
        "Universal: field, armature in series",
        "AC: both turn over, $T \\propto i^2 \\ge 0$",
        "Speed: resistor, taps, governor, SCR",
        "Switched: $T = \\frac12 i^2\\, dL/d\\theta$",
        "Hysteresis: $T = E_h/2\\pi$",
        "Electrostatic: charges, high voltage",
      ],
    },
  },
  scenes: [
    {
      id: "universal",
      title: "It runs on both",
      lines: [
        {
          say: "Open a vacuum cleaner, a drill or a mixer. Inside is a universal motor. It runs on direct current, and also on the alternating current at home.",
          cue: "series:supply,field,armature",
        },
        {
          say: "Its field coil and its armature are in series, through brushes. So the same current flows in both.",
          cue: "series:current,field,armature",
        },
        {
          say: "Now let the current turn over. The flux turns over at the same moment. Two minus signs make a plus, so the torque keeps its direction.",
          cue: "square:current,torque",
          formula: "T = K\\Phi i \\propto i^2",
        },
        {
          say: "It needs thin sheets in all of its iron, or the changing flux would heat it. Big ones also get a compensating winding against sparks.",
          cue: "series:field,armature",
          formula: "",
        },
        {
          say: "It is small, light and very fast. Its speed is easy to change: with a resistor, with taps on the field, with a governor, or with electronics.",
          cue: "speed",
          formula: "N \\propto \\dfrac{V - I(R + jX)}{\\Phi}",
        },
      ],
      stop: {
        question:
          "A mixer has a field coil with taps. You switch off some of its turns. What happens to the speed?",
        choices: [
          "It falls",
          "It rises",
          "It stays the same",
          "The motor turns back",
        ],
        answer: 1,
        because:
          "Fewer turns give less flux. The back voltage needs more speed to balance the supply.",
      },
    },
    {
      id: "switched",
      title: "Switched reluctance",
      lines: [
        {
          say: "This motor looks like a stepper motor. Both sides have teeth, and only the stator has coils. The rotor is plain iron.",
          cue: "srm:near",
        },
        {
          say: "Switch on one pair, and it pulls the nearest teeth into line. Just before they are there, switch over to the next pair.",
          cue: "srm:next",
        },
        {
          say: "The torque comes from the inductance, which grows while the teeth come closer. So a sensor has to tell the angle, and the current flows only on this slope.",
          cue: "ramp:curve,motor",
          formula: "T = \\dfrac{1}{2}i^2\\dfrac{dL}{d\\theta}",
        },
        {
          say: "Current on the falling side would brake it. The motor is cheap, strong and good at high speed. But its torque pulses, and it is noisy.",
          cue: "ramp:brake,curve",
        },
      ],
    },
    {
      id: "others",
      title: "Two synchronous ones",
      lines: [
        {
          say: "Two small motors run at synchronous speed without a magnet or direct current. The reluctance motor has a shaped rotor. It locks to the field where the way for the flux is easy.",
          cue: "kinds",
        },
        {
          say: "The hysteresis motor has a smooth ring of hard steel. The field magnetizes it, and drags this magnetism along. Its torque is constant and very quiet.",
          cue: "kinds",
        },
        {
          say: "Say the steel loses zero point six joules in each turn of the field. Divide by two pi, and you have the torque.",
          cue: "hyst:1",
          formula: "T = \\dfrac{E_h}{2\\pi}",
        },
        {
          say: "Its highest power is this energy, times the turns in a second. If you block the rotor, all of it becomes heat. In step, there is no loss at all.",
          cue: "hyst:4",
        },
      ],
      stop: {
        question:
          "A hysteresis motor runs in step with its field. How big is the hysteresis loss in its rotor?",
        choices: [
          "As big as when it is blocked",
          "Zero",
          "Half of the blocked loss",
          "It grows with the load",
        ],
        answer: 1,
        because:
          "Rotor and field turn together, so the steel is not magnetized again and again. Its slip is zero.",
      },
    },
    {
      id: "static",
      title: "Without a magnet at all",
      lines: [
        {
          say: "The last one uses charges. In an electrostatic motor, plates with plus pull plates with minus, and the supply moves the charges on.",
          cue: "plates:fixed,moving",
        },
        {
          say: "It needs a high voltage, but almost no current, no coil and no iron. Its force is tiny. So you find it in very small machines on a chip.",
          cue: "versus",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For the universal motor, draw the series circuit. Then show with the square why it runs on alternating current.",
          cue: "write:2",
        },
        {
          say: "Give the ways to change its speed, with one good or bad side for each.",
          cue: "write:3",
        },
        {
          say: "For the other motors, write three things: the rotor, where the torque comes from, and one use.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const energy = rand.of([0.4, 0.5, 0.9, 1.2]);
    const p = rand.of([12, 16, 20, 24]);
    const turns = 100 / p;
    const amps = rand.of([4, 6, 8, 10]);
    const low = rand.of([5, 8, 10]);
    const high = low + rand.of([40, 50, 60]);
    const rise = (high - low) / 1000 / (Math.PI / 6);
    return [
      choice(
        rand,
        "Why does a universal motor not turn back and forth on alternating current?",
        [
          "Field and armature current turn over together",
          "The brushes turn the alternating current into direct current",
          "The rotor is too heavy to follow the current",
          "Its field comes from a permanent magnet",
        ],
        "The torque needs flux times current. If both change their sign, the product keeps its sign.",
      ),
      number(
        `The rotor of a hysteresis motor loses ${energy} J in each turn of the field around it. How big is its torque?`,
        energy / (2 * Math.PI),
        "N·m",
        `$${energy}/2\\pi = ${tidy(energy / (2 * Math.PI), 4)}$ N·m.`,
      ),
      number(
        `The rotor of a hysteresis motor loses ${energy} J in each turn of the field. The motor has ${p} poles and runs on 50 Hz. What is its highest power?`,
        energy * turns,
        "W",
        `The field makes $100/${p} = ${tidy(turns, 2)}$ turns in a second, so $${energy} \\times ${tidy(turns, 2)} = ${tidy(energy * turns, 2)}$ W.`,
      ),
      sort(
        rand,
        "Which motor is it?",
        {
          Universal: ["Brushes, field in series", "Vacuum cleaner, drill"],
          "Switched reluctance": [
            "Teeth on both sides",
            "Needs a rotor sensor",
          ],
          Hysteresis: ["Smooth ring of hard steel", "Clock, quiet drive"],
        },
        "Look at the rotor first. It gives the name of the motor away.",
      ),
      number(
        `In a switched reluctance motor, the inductance of a phase rises evenly from ${low} to ${high} mH over 30°. The current is ${amps} A. How big is the torque?`,
        0.5 * amps * amps * rise,
        "N·m",
        `30° is 0.5236 rad, so $dL/d\\theta = ${tidy((high - low) / 1000, 3)}/0.5236 = ${tidy(rise, 4)}$ H/rad. $T = \\frac12 \\times ${amps}^2 \\times ${tidy(rise, 4)} = ${tidy(0.5 * amps * amps * rise, 2)}$ N·m.`,
      ),
      choice(
        rand,
        "What drives the rotor of an electrostatic motor?",
        [
          "The pull between plus and minus charges",
          "Currents that a turning field makes in it",
          "The easy way for the flux through iron",
          "A slope in the inductance of a coil",
        ],
        "It stores its energy in a capacitance, the others in a magnetic field.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "What is a universal motor? Draw how its field and armature are connected, explain why it runs on AC, and name four ways to control its speed.",
      guide: [
        [
          1,
          "A small series motor with a commutator that runs on DC and on one phase AC. Fast, with a high starting torque",
        ],
        [
          1,
          "Sketch: supply, field coil and armature in series, through the brushes",
        ],
        [
          1,
          "$i$ and $\\Phi$ turn over at the same moment. $T = K\\Phi i \\propto i^2$ is never negative. The iron is laminated",
        ],
        [
          1,
          "Series resistor, taps on the field, centrifugal governor, electronics that cut or switch the voltage",
        ],
      ],
      figure: {
        label: "Supply, field coil and armature in one line.",
        draw: series,
      },
    }),
    (rand) => {
      const energy = rand.of([0.3, 0.45, 0.75]);
      const p = rand.of([10, 20, 40]);
      const n = 100 / p;
      return {
        ask: `A hysteresis motor has ${p} poles and runs on 50 Hz. Its rotor loses ${energy} J in each turn of the field against it. Find its torque, its highest power, and the rotor loss (i) when it is blocked and (ii) when it runs in step. Where would you use it?`,
        guide: [
          [1, `$T = ${energy}/2\\pi = ${tidy(energy / (2 * Math.PI), 4)}$ N·m`],
          [
            1,
            `$N_s = 6000/${p} = ${tidy(n * 60)}$ rpm, or ${tidy(n, 2)} turns in a second. $P = ${energy} \\times ${tidy(n, 2)} = ${tidy(energy * n, 2)}$ W`,
          ],
          [
            1,
            `Blocked: the same ${tidy(energy * n, 2)} W, all as heat. In step: 0 W`,
          ],
          [
            1,
            "Clocks, timers and quiet drives, because the torque is smooth and the speed is exact",
          ],
        ],
      };
    },
  ],
  past: {
    test: [],
    final: [
      "e88df0a2-0e24-4c85-b560-040654b73669",
      "01055d60-e1a1-40ce-8a4a-2a332ddacdfd",
      "2da57cea-ab97-497f-b7b3-3ef7e194aba7",
      "5432bda6-b67d-4aa7-a534-7912cc5b5e4e",
      "0bfbde78-6dcf-472d-a2b7-8fa12baae5d2",
      "f3aff75f-0ddc-4055-acac-535b82db9e09",
    ],
  },
};
export default lesson;
