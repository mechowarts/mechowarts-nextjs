import {
  arrow,
  box,
  circle,
  coil,
  dot,
  graph,
  line,
  path,
  resistor,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { follow, phasor, tidy } from "./parts";

/** The parts in the case of a small servo motor. */
const inside: Draw = [
  path("M30 62H650V382H30z", { part: "case" }),
  text(135, 26, "signal", { part: "signal" }),
  arrow(135, 42, 135, 96, { part: "signal" }),
  box(60, 100, 150, 90, "circuit", { part: "circuit" }),
  arrow(210, 145, 266, 145, { part: "motor" }),
  box(270, 100, 140, 90, "motor", { part: "motor" }),
  arrow(410, 145, 466, 145, { part: "gears" }),
  box(470, 100, 140, 90, "gears", { part: "gears" }),
  arrow(540, 100, 540, 42, { part: "gears" }),
  text(566, 30, "arm", { part: "gears", at: "start" }),
  line(540, 190, 540, 260, { part: "sensor", tone: "action" }),
  box(470, 260, 140, 90, "sensor", { part: "sensor", tone: "action" }),
  path("M470 305H135V196", { part: "sensor", tone: "action" }),
  path("M128 208L135 194L142 208", { part: "sensor", tone: "action" }),
];

const slow = follow(18, 14);
const wild = follow(180, 6);
const good = follow(180, 22);

const lesson: Lesson = {
  id: "servo-motion-control",
  course: "EEE 2287",
  title: "Servo motor and motion control",
  topics: [
    "Operation of servo motors",
    "Motion control system",
    "Distance and position",
    "Homing",
  ],
  asked:
    "In seven of the eight finals, for 2 to 5 marks a part: what a servo motor is, the parts inside, why it beats other motors, and lately encoder pulses and homing.",
  recap: "write",
  stages: {
    loop: {
      label:
        "A command goes to a point where the measured angle is taken off. The error goes to the controller, and then to the motor. A sensor sends the angle back.",
      draw: [
        text(66, 84, "command", { part: "command" }),
        arrow(10, 130, 112, 130, { part: "command" }),
        circle(134, 130, 20, "", { part: "error" }),
        text(100, 170, "−", { part: "error" }),
        arrow(154, 130, 226, 130, { part: "error", tone: "action" }),
        text(188, 84, "error", { part: "error", tone: "action" }),
        box(230, 85, 170, 90, "controller", { part: "controller" }),
        arrow(400, 130, 446, 130, { part: "motor" }),
        box(450, 85, 110, 90, "motor", { part: "motor" }),
        arrow(560, 130, 670, 130, { part: "motor" }),
        text(622, 84, "angle", { part: "motor" }),
        path("M620 130V310H420", { part: "back" }),
        box(270, 265, 150, 90, "sensor", { part: "back" }),
        path("M270 310H134V152", { part: "back" }),
        path("M127 166L134 152L141 166", { part: "back" }),
      ],
    },
    arm: {
      label:
        "A voltage e feeds a resistance and an inductance, and then the armature of a motor. The field of the motor is constant.",
      draw: [
        circle(90, 220, 40, "e_a", { part: "voltage", tone: "action" }),
        path("M90 180V90H130", { part: "voltage" }),
        resistor(130, 90, 130, "", { part: "voltage" }),
        text(195, 46, "R_a", { part: "voltage" }),
        coil(260, 90, 140, "", { part: "voltage" }),
        text(330, 46, "L_a", { part: "voltage" }),
        path("M400 90H440V170M440 270V350H90V260", { part: "voltage" }),
        circle(440, 220, 50, "M", { part: "motor" }),
        path("M520 170V270H550V170z", { part: "field" }),
        text(568, 220, "magnet", { part: "field", at: "start" }),
        arrow(480, 120, 480, 60, { part: "motor" }),
        text(500, 74, "T = K i_a", { part: "motor", at: "start" }),
      ],
    },
    against: {
      head: ["", "Servo", "Stepper"],
      rows: [
        ["Feedback", "Yes", "No"],
        ["Overload", "Pushes on", "Loses steps"],
        ["High speed", "Strong", "Weak"],
        ["Price", "High", "Low"],
      ],
    },
    inside: {
      label:
        "A case with a control circuit, a motor, gears with an arm, and a sensor on the arm that reports back to the circuit.",
      draw: inside,
    },
    pulse: {
      label:
        "Three pulses. One millisecond turns the arm to zero degrees, one and a half to ninety, two to a hundred and eighty.",
      draw: ([1, 1.5, 2] as const).map((ms, i) => {
        const y = 110 + i * 120;
        const part = String(i + 1);
        const degrees = [0, 90, 180][i];
        return [
          text(20, y - 30, `${ms} ms`, { part, at: "start" }),
          path(`M150 ${y}h30v-60h${ms * 90}v60H400`, {
            part,
            tone: "action",
          }),
          text(470, y - 30, `${degrees}°`, { part }),
          dot(590, y - 10, { part }),
          phasor(590, y - 10, 62, degrees, "", { part }),
        ];
      }),
    },
    loops: {
      label:
        "Three loops, one in the other. The outer one is for the position, the next for the speed, and the inner one for the current of the motor.",
      draw: [
        path("M20 30H660V400H20z", { part: "position" }),
        text(40, 60, "position", { part: "position", at: "start" }),
        path("M120 90H620V370H120z", { part: "speed" }),
        text(140, 120, "speed", { part: "speed", at: "start" }),
        path("M220 150H580V340H220z", { part: "current" }),
        text(240, 180, "current", { part: "current", at: "start" }),
        box(330, 220, 150, 80, "motor", { tone: "action" }),
      ],
    },
    swing: {
      label:
        "The angle over time for three settings. With a small gain it is slow, with a big gain it swings over the target, and with speed feedback it is fast and calm.",
      draw: [
        graph({
          at: [80, 40, 540, 310],
          x: [0, 1.5],
          y: [0, 150],
          curves: [
            { f: slow.at, part: "slow" },
            { f: wild.at, part: "wild" },
            { f: good.at, part: "good", tone: "action" },
            { f: () => 90, dashed: true },
          ],
        }),
        text(110, 20, "angle", { at: "start" }),
        text(600, 384, "time"),
        text(430, 290, "small gain", { part: "slow" }),
        text(260, 66, "big gain", { part: "wild", at: "start" }),
        text(500, 130, "with speed loop", { part: "good", tone: "action" }),
      ],
    },
    sums: {
      steps: [
        "250 pulses in 0.02 s: 12500 a second",
        "$12500/500 = 25$ rev/s",
        "$v = 25 \\times 10$ mm $= 0.25$ m/s",
      ],
    },
    axis: {
      label:
        "A carriage on a rail. There is a limit switch at each end, and a home switch near the left end.",
      draw: [
        line(40, 260, 640, 260),
        line(40, 230, 40, 290, { part: "limit" }),
        line(640, 230, 640, 290, { part: "limit" }),
        text(70, 330, "limit", { part: "limit" }),
        text(610, 330, "limit", { part: "limit" }),
        path("M190 260L176 288H204z", { part: "home", tone: "action" }),
        text(190, 318, "home", { part: "home", tone: "action" }),
        box(380, 170, 120, 90, "axis", { part: "carriage" }),
        arrow(370, 215, 210, 215, { part: "home", tone: "action" }),
        text(290, 180, "slowly", { part: "home", tone: "action" }),
      ],
    },
    commands: {
      label:
        "A scale with the axis at 30 millimetres. A distance of 20 brings it to 50, a position of 20 brings it back to 20.",
      draw: [
        line(60, 250, 640, 250),
        [0, 10, 20, 30, 40, 50].map((mm) => [
          line(80 + mm * 10, 240, 80 + mm * 10, 260),
          text(80 + mm * 10, 290, String(mm)),
        ]),
        dot(380, 250),
        path("M380 236C400 160 560 160 578 232M578 232l-14 -8M578 232l5 -16", {
          part: "distance",
        }),
        text(480, 140, "distance 20", { part: "distance" }),
        path("M380 236C368 180 296 180 283 232M283 232l14 -8M283 232l-4 -16", {
          part: "position",
          tone: "action",
        }),
        text(230, 140, "position 20", { part: "position", tone: "action" }),
        text(600, 334, "mm"),
      ],
    },
    write: {
      steps: [
        "Error = command $-$ angle, closed loop",
        "Inside: circuit, motor, gears, sensor",
        "Pulse 1 to 2 ms: 0° to 180°",
        "Loops: position, speed, current",
        "$v = \\dfrac{\\text{pulses}}{PPR \\times t} \\times$ pitch",
        "Homing: slowly to the switch, then zero",
      ],
    },
  },
  scenes: [
    {
      id: "loop",
      title: "It checks itself",
      lines: [
        {
          say: "A servo motor doesn't only turn. It gets a command, measures where its shaft really is, and works until the two agree.",
          cue: "loop:command,controller,motor,back",
        },
        {
          say: "The difference is the error, and the error drives the motor. Push the shaft away, and it pushes back. This is a closed loop.",
          cue: "loop:error,back,controller,motor",
          formula: "\\text{error} = \\text{command} - \\text{angle}",
        },
        {
          say: "A stepper motor has no feedback. If it loses a step, nobody knows. A servo corrects it, and stays strong at high speed.",
          cue: "against",
          formula: "",
        },
        {
          say: "In a direct current servo, the field is constant, often from a magnet. The controller changes the armature voltage, and the torque follows the current.",
          cue: "arm:voltage,motor,field",
          formula: "T = K_t\\,i_a",
        },
      ],
    },
    {
      id: "inside",
      title: "Inside a small one",
      lines: [
        {
          say: "Open a small servo from a model car. The motor is fast but weak. The gears make it slow and strong, and turn the arm.",
          cue: "inside:motor,gears,case",
        },
        {
          say: "On the arm sits a potentiometer. Its voltage tells the angle. The circuit compares it with the signal, and turns the motor the right way.",
          cue: "inside:sensor,circuit,signal,case",
        },
        {
          say: "The signal is a pulse, fifty times a second. Its width is the command. One millisecond is one end, two is the other, and one and a half is the middle.",
          cue: "pulse",
        },
      ],
      stop: {
        question:
          "Such a servo turns from 0° at 1 ms to 180° at 2 ms. You send pulses of 1.25 ms. Where does it go?",
        choices: ["125°", "45°", "22.5°", "60°"],
        answer: 1,
        because:
          "A quarter of the way from 1 to 2 ms is a quarter of 180°, so 45°.",
      },
    },
    {
      id: "system",
      title: "A whole system",
      lines: [
        {
          say: "A big machine has three loops, one in the other. The position loop asks for a speed. The speed loop asks for a current. The current makes the torque.",
          cue: "loops:position,speed,current",
        },
        {
          say: "Why so many? With a big gain alone, the axis runs past its target and swings. The speed loop calms it, and it is still fast.",
          cue: "swing:wild,good",
        },
        {
          say: "The sensor here is an encoder. It gives a fixed number of pulses in each turn. Count them for a short time, and you know the speed.",
          cue: "sums:1",
          formula: "n = \\dfrac{\\text{pulses}}{PPR \\times t}",
        },
        {
          say: "Here one turn gives five hundred pulses. The screw moves the table by one pitch in each turn, and that is ten millimetres.",
          cue: "sums:3",
          formula: "v = n \\times \\text{pitch}",
        },
      ],
    },
    {
      id: "zero",
      title: "Where is zero?",
      lines: [
        {
          say: "Switch the machine on, and a simple encoder knows nothing. So the axis first goes home: it moves slowly to a switch, and calls that place zero.",
          cue: "axis:home,carriage",
        },
        {
          say: "Two more switches sit at the ends. If the axis travels too far, they stop it before it hits something.",
          cue: "axis:limit,carriage",
        },
        {
          say: "Now you can give two kinds of command. A distance says how far to go from here. A position says where to stand, counted from home.",
          cue: "commands:distance,position",
        },
      ],
      stop: {
        question:
          "The axis stands at 40 mm. It gets a distance command of 15 mm, and then a position command of 15 mm. Where is it now?",
        choices: ["70 mm", "55 mm", "15 mm", "25 mm"],
        answer: 2,
        because:
          "The distance takes it to 55 mm. But a position counts from home, so it then goes back to 15 mm.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Define it with the words closed loop, and draw the loop. Then give uses, like robot arms, milling machines and camera drives.",
          cue: "write:1",
        },
        {
          say: "For the inside, name every part with its job, and explain the pulse width.",
          cue: "write:3",
        },
        {
          say: "With an encoder: first pulses in a second, then turns, then metres.",
          cue: "write:5",
        },
        {
          say: "Homing gives the axis its zero. Without it, only distances work.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const ppr = rand.of([500, 1000, 2000, 2500]);
    const share = rand.of([0.2, 0.25, 0.5]);
    const t = rand.of([0.01, 0.02, 0.05]);
    const pitch = rand.of([5, 8, 10, 20]);
    const counted = ppr * share;
    const n = share / t;
    const ms = rand.of([1.1, 1.2, 1.3, 1.6, 1.75]);
    const at = rand.of([30, 45, 60]);
    const far = rand.of([10, 20, 25]);
    const table = rand.of([12, 24, 36]);
    return [
      number(
        `An encoder gives ${ppr} pulses in a turn. You count ${counted} pulses in ${t} s. How fast does the shaft turn, in rpm?`,
        n * 60,
        "rpm",
        `$${counted}/(${ppr} \\times ${t}) = ${tidy(n)}$ rev/s, and times 60 it is ${tidy(n * 60)} rpm.`,
      ),
      number(
        `A shaft makes ${tidy(n)} turns in a second and drives a screw with a pitch of ${pitch} mm. How fast does the table move, in m/s?`,
        (n * pitch) / 1000,
        "m/s",
        `$${tidy(n)} \\times ${pitch}$ mm $= ${tidy(n * pitch)}$ mm/s $= ${tidy((n * pitch) / 1000, 3)}$ m/s.`,
      ),
      number(
        `A small servo goes from 0° at 1 ms to 180° at 2 ms. Which angle belongs to ${ms} ms?`,
        (ms - 1) * 180,
        "°",
        `$(${ms} - 1) \\times 180° = ${tidy((ms - 1) * 180)}°$.`,
      ),
      sort(
        rand,
        "Which motor do you take?",
        {
          Servo: ["Must hold its place against a push", "Fast and exact"],
          Stepper: [
            "Small, steady load and low price",
            "Works without a sensor",
          ],
          Induction: ["A pump that only has to run"],
        },
        "Feedback costs money. Pay for it where the load changes or the speed is high.",
      ),
      order(
        rand,
        "How does an axis find its home?",
        [
          "The machine is switched on, the place is unknown",
          "The axis moves slowly towards the home switch",
          "The switch closes",
          "It goes on to the next index pulse of the encoder",
          "The controller sets this place to zero",
        ],
        "The switch finds the right turn, and the index pulse finds the exact point in it.",
      ),
      choice(
        rand,
        `An axis stands at ${at} mm and gets a distance command of ${far} mm. Then the same command again. Where is it?`,
        [`${at + 2 * far} mm`, `${at + far} mm`, `${far} mm`, `${2 * far} mm`],
        "A distance always counts from the place where the axis stands now. With a position command it would stop at the same place twice.",
      ),
      number(
        `An encoder gives 1000 pulses in a turn, and the screw has a pitch of 4 mm. How many pulses belong to ${table} mm?`,
        table * 250,
        "pulses",
        `$${table}/4 = ${table / 4}$ turns, times 1000 it is ${table * 250} pulses.`,
        1,
      ),
    ];
  },
  written: [
    () => ({
      ask: "Draw the inside of a small servo motor and give the job of each part. How does the pulse on its signal wire set the angle?",
      guide: [
        [
          1,
          "Sketch: circuit, motor, gears with the arm, sensor, and the way back",
        ],
        [
          1.5,
          "Motor: turns fast. Gears: slower, more torque. Potentiometer: measures the angle. Circuit: compares, and drives the motor through a bridge",
        ],
        [
          1,
          "A pulse every 20 ms. Its width is the command: 1 ms for 0°, 1.5 ms for 90°, 2 ms for 180°",
        ],
        [
          0.5,
          "The motor turns until the error is zero, and then holds the arm there",
        ],
      ],
      figure: {
        label: "Circuit, motor, gears and sensor in one case.",
        draw: inside,
      },
    }),
    (rand) => {
      const ppr = rand.of([500, 1000, 2500]);
      const share = rand.of([0.3, 0.6, 0.8]);
      const t = rand.of([0.02, 0.05]);
      const pitch = rand.of([1.5, 2, 2.5]);
      const n = share / t;
      return {
        ask: `An encoder on a servo motor gives ${ppr} pulses in a turn. The controller counts ${tidy(ppr * share)} pulses in ${t} s. The motor drives a lead screw with a pitch of ${pitch} cm. Find the speed of the table. Then say what homing is, and how a distance command differs from a position command.`,
        guide: [
          [
            1,
            `$${tidy(ppr * share)}/${t} = ${tidy((ppr * share) / t)}$ pulses in a second`,
          ],
          [
            1,
            `$${tidy((ppr * share) / t)}/${ppr} = ${tidy(n)}$ rev/s, and $v = ${tidy(n)} \\times ${pitch / 100} = ${tidy((n * pitch) / 100, 3)}$ m/s`,
          ],
          [
            1,
            "Homing: after switching on, the axis moves slowly to a home switch, and this place becomes zero",
          ],
          [
            1,
            "Distance: how far from the present place. Position: a place counted from home",
          ],
        ],
      };
    },
  ],
  past: {
    test: [],
    final: [
      "565e63c4-e925-479f-840a-b65294ed4092",
      "0dfab278-dda2-4599-9fba-d8a376bc334c",
      "61efd995-9fdb-441f-9253-dea822036c44",
      "3e3241b4-9869-4f57-b6db-e6c8f748d57a",
      "babeaf73-6dba-455b-b19e-50310875ad77",
      "36a70d03-328c-4d60-9d24-7588a41142dd",
    ],
  },
};
export default lesson;
