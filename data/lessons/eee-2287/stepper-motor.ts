import {
  arrow,
  chain,
  box,
  coil,
  dot,
  line,
  path,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { stepper, tidy } from "./parts";

const view = (part: string, degrees: number, on: string, words: string) => [
  stepper(230, 210, degrees, on, { part, only: true }),
  text(560, 170, words, { part, only: true, tone: "action" }),
  text(560, 230, `${degrees}°`, { part, only: true }),
];

/** Steps of a rotor: each pulse lifts the line by the same height. */
const stairs = (steps: number, look: object): Draw => {
  let d = "M80 350";
  for (let i = 1; i <= steps; i++)
    d += `H${80 + (500 / steps) * i}V${350 - (270 / steps) * i}`;
  return path(d, look);
};

const lesson: Lesson = {
  id: "stepper-motor",
  course: "EEE 2287",
  title: "Stepper motor and its driver",
  topics: ["Method of operation", "Driver circuits for stepper motors"],
  asked:
    "In seven of the eight finals, for 3 to 5 marks a part: how it works, the step angle with a small problem, half and micro steps, and its limits.",
  recap: "write",
  stages: {
    motor: {
      label:
        "A stepper motor with six poles in three pairs, A, B and C, and a rotor with four teeth. The rotor turns to the pair that has current.",
      draw: [
        view("a", 0, "A", "A on"),
        view("ab", 15, "AB", "A and B on"),
        view("b", 30, "B", "B on"),
        view("c", 60, "C", "C on"),
      ],
    },
    types: {
      head: ["Type", "Rotor", "Step"],
      rows: [
        ["Reluctance", "Iron teeth", "15°, 30°"],
        ["Magnet", "A magnet", "7.5° to 90°"],
        ["Hybrid", "Teeth, magnet", "1.8°, 0.9°"],
      ],
    },
    sums: {
      steps: [
        "Stator: $8 \\times 6 = 48$ teeth. Rotor: 60",
        "$\\beta = \\dfrac{60 - 48}{48 \\times 60} \\times 360° = 1.5°$",
        "$360/1.5 = 240$ steps in one turn",
        "$1.5 \\times 2000/360 = 8.33$ rev/s",
      ],
    },
    stairs: {
      label:
        "The angle of the shaft over time. Full steps make a stair with high steps, half steps a finer one, and micro steps are almost a straight line.",
      draw: [
        line(80, 350, 640, 350),
        line(80, 350, 80, 30),
        text(100, 24, "angle", { at: "start" }),
        text(600, 384, "time"),
        stairs(4, { part: "full" }),
        stairs(8, { part: "half", tone: "action", only: true }),
        stairs(60, { part: "micro", tone: "action", only: true }),
        text(520, 250, "full steps", { part: "full" }),
        text(190, 130, "half steps", {
          part: "half",
          tone: "action",
          only: true,
        }),
        text(190, 130, "micro steps", {
          part: "micro",
          tone: "action",
          only: true,
        }),
      ],
    },
    driver: {
      label:
        "Three blocks in a row: a controller gives pulses, a logic circuit puts them in order, and transistors switch the coils.",
      draw: [
        chain(["Pulses", "Logic", "Switches"]),
        text(340, 330, "to coils A, B, C", { part: "3", tone: "action" }),
        path("M560 260V330H480", { part: "3", tone: "action" }),
      ],
    },
    one: {
      label:
        "One coil between the supply and a transistor. A diode lies across the coil and points back to the supply.",
      draw: [
        dot(300, 40),
        text(324, 40, "+V", { at: "start" }),
        line(300, 40, 300, 90),
        coil(300, 90, 130, "", { down: true, part: "coil" }),
        text(250, 155, "A", { part: "coil" }),
        line(300, 220, 300, 260),
        path("M300 90H430V136M430 174V220H300", {
          part: "diode",
          tone: "action",
        }),
        path("M410 174L430 138L450 174zM410 138H450", {
          part: "diode",
          tone: "action",
        }),
        text(476, 156, "diode", { part: "diode", tone: "action", at: "start" }),
        box(240, 260, 120, 60, "switch", { part: "switch" }),
        arrow(130, 290, 236, 290, { part: "switch" }),
        text(110, 290, "pulse", { part: "switch", at: "end" }),
        path("M300 320V370M270 370H330M282 382H318M292 394H308"),
      ],
    },
    limits: {
      head: ["Problem", "Cure"],
      rows: [
        ["Loses steps", "Encoder"],
        ["Shakes", "Micro steps"],
        ["Weak when fast", "More voltage"],
        ["Can't jump", "Ramp up slowly"],
      ],
    },
    write: {
      steps: [
        "One coil on: teeth line up. Next coil",
        "$\\beta = \\dfrac{|N_s - N_r|}{N_sN_r} \\times 360°$",
        "Steps in a turn: $360°/\\beta$",
        "$n = \\beta f/360°$ rev/s",
        "Driver: logic, switches, diodes",
        "Limits: no feedback, shakes, weak fast",
      ],
    },
  },
  scenes: [
    {
      id: "steps",
      title: "One pulse, one step",
      lines: [
        {
          say: "A printer has to move its paper by an exact amount. A stepper motor does it without any sensor: each pulse turns it by one fixed step.",
          cue: "stairs:full",
        },
        {
          say: "This one has six poles in three pairs, and a rotor of iron with four teeth. Put current in pair A. Two teeth line up with it.",
          cue: "motor:a",
        },
        {
          say: "Why? Flux wants the easy way through iron. The rotor turns until the air gap, and so the reluctance, is smallest.",
          cue: "motor:a",
        },
        {
          say: "Now switch A off, and B on. The other two teeth are the nearest. They only need to move by thirty degrees.",
          cue: "motor:b",
        },
        {
          say: "Then comes C, and then A again. Three pulses make ninety degrees. Turn the order around, and it runs backwards.",
          cue: "motor:c",
        },
      ],
    },
    {
      id: "angle",
      title: "The step angle",
      lines: [
        {
          say: "The step angle comes from the difference of the teeth. Six and four give thirty degrees.",
          cue: "motor:b",
          formula: "\\beta = \\dfrac{|N_s - N_r|}{N_sN_r} \\times 360^\\circ",
        },
        {
          say: "For small steps you need many teeth. So each pole gets small teeth too. A hybrid motor also has a magnet in its rotor, and then makes two hundred steps in a turn.",
          cue: "types",
        },
        {
          say: "Say eight poles have six teeth each, and the rotor has sixty. Take the smaller number from the bigger one. That gives one and a half degrees.",
          cue: "sums:2",
        },
        {
          say: "The resolution is the number of steps in a turn. And for the speed, multiply the step by the pulses in a second, here two thousand.",
          cue: "sums:4",
          formula: "n = \\dfrac{\\beta f}{360^\\circ}",
        },
      ],
      stop: {
        question:
          "A motor with a step of 1.8° gets 1000 pulses in a second. How fast does it turn?",
        choices: ["5 rpm", "300 rpm", "200 rpm", "555 rpm"],
        answer: 1,
        because:
          "$1.8 \\times 1000/360 = 5$ turns in a second, and that is 300 rpm.",
      },
    },
    {
      id: "finer",
      title: "Finer steps",
      lines: [
        {
          say: "You can get finer steps from the same motor. Switch on A, then A with B, then B. With both on, the rotor stops in the middle.",
          cue: "motor:ab",
        },
        {
          say: "This is half stepping. You get twice the steps in one turn, and the motion is smoother.",
          cue: "stairs:half,full",
        },
        {
          say: "In micro stepping, the driver doesn't switch the coils fully. It lowers one current while it raises the other. So the shaft moves almost without jumps.",
          cue: "stairs:micro,full",
          formula: "i_A = I\\cos\\gamma, \\quad i_B = I\\sin\\gamma",
        },
      ],
    },
    {
      id: "driver",
      title: "The driver",
      lines: [
        {
          say: "A controller gives only pulses and a direction. A logic circuit turns them into the right order of coils. Transistors then switch the big current.",
          cue: "driver:1,2,3",
        },
        {
          say: "Here is one coil. If its transistor opens, the current can't stop at once. The diode gives it a way, and saves the transistor.",
          cue: "one:diode,coil,switch",
        },
        {
          say: "The motor has weak points. With too much load it loses steps, and nobody notices. At some speeds it shakes. At high speed its torque falls.",
          cue: "limits",
        },
        {
          say: "Each problem has its cure. An encoder finds lost steps, micro steps stop the shaking, and a higher voltage pushes the current in faster.",
          cue: "limits",
        },
      ],
      stop: {
        question:
          "A stepper motor was blocked for a moment. Now every hole that the machine drills is 2 mm off. Why?",
        choices: [
          "Its step angle has changed",
          "It lost steps, and there is no feedback",
          "Its diode is broken",
          "The pulses come too slowly",
        ],
        answer: 1,
        because:
          "The controller only counts the pulses that it sends. If the rotor misses some, the error stays until the next homing.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For the operation, draw the six poles and four teeth, and go from A to B to C.",
          cue: "write:1",
        },
        {
          say: "Define the step angle, and use this formula. With teeth on the poles, first multiply for the whole stator.",
          cue: "write:2",
        },
        {
          say: "Resolution, speed and the number of pulses all follow from the step angle.",
          cue: "write:4",
        },
        {
          say: "And for each limit, name one cure.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [poles, each, rotor] = rand.of([
      [8, 5, 50],
      [8, 6, 60],
      [8, 4, 40],
      [4, 6, 32],
      [4, 9, 40],
    ]);
    const all = poles * each;
    const beta = ((rotor - all) / (rotor * all)) * 360;
    const step = rand.of([0.9, 1.8, 2.5, 7.5]);
    const rate = rand.of([600, 800, 1200, 1500]);
    const turns = rand.of([90, 135, 270, 450]);
    const small = rand.of([0.9, 1.8]);
    const pitch = rand.of([2, 4, 5]);
    const way = rand.of([15, 30, 40]);
    return [
      number(
        `A stepper motor has ${poles} poles with ${each} teeth each, and ${rotor} teeth on its rotor. What is its step angle?`,
        beta,
        "°",
        `$N_s = ${all}$, so $\\beta = (${rotor} - ${all})/(${all} \\times ${rotor}) \\times 360° = ${tidy(beta, 2)}°$.`,
      ),
      number(
        `A motor with a step of ${step}° gets ${rate} pulses in a second. How fast does it turn, in rpm?`,
        ((step * rate) / 360) * 60,
        "rpm",
        `$${step} \\times ${rate}/360 = ${tidy((step * rate) / 360, 2)}$ rev/s, and times 60 it is ${tidy((step * rate) / 6)} rpm.`,
      ),
      number(
        `How many pulses turn a ${small}° motor by ${turns}°?`,
        turns / small,
        "pulses",
        `$${turns}/${small} = ${tidy(turns / small)}$.`,
        1,
      ),
      order(
        rand,
        "You drive coils A, B and C in half steps, and begin with A. What is the order?",
        ["A", "A and B", "B", "B and C", "C"],
        "After C comes C with A, and then A again. Each change is half of a full step.",
      ),
      sort(
        rand,
        "Which cure helps against which problem?",
        {
          "Shaking and noise": ["Micro steps", "Half steps"],
          "Lost steps": ["An encoder on the shaft", "A slow ramp at the start"],
        },
        "A ramp gives the rotor time to follow the pulses. An encoder sees if it did not.",
      ),
      number(
        `A 1.8° motor turns a screw with a pitch of ${pitch} mm. How many pulses move the table by ${way} mm?`,
        (way / pitch) * 200,
        "pulses",
        `$${way}/${pitch} = ${tidy(way / pitch, 2)}$ turns with 200 steps each: ${tidy((way / pitch) * 200)} pulses.`,
        1,
      ),
      choice(
        rand,
        "What does the diode across a coil of the driver do?",
        [
          "It carries the coil current when the switch opens",
          "It makes the current in the coil rise faster",
          "It counts the pulses that reach the coil",
          "It keeps two coils from being on together",
        ],
        "A coil doesn't let its current stop at once. Without the diode, the voltage would kill the transistor.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Explain how a variable reluctance stepper motor with 6 poles and 4 rotor teeth works. How is it driven in half steps?",
      guide: [
        [
          1,
          "Sketch: poles A, B, C in pairs, and a rotor of soft iron without a coil or a magnet",
        ],
        [
          1,
          "Coil A on: two teeth line up, because the reluctance is smallest there",
        ],
        [
          1.5,
          "A off, B on: the next teeth line up, $\\beta = (6 - 4)/(6 \\times 4) \\times 360° = 30°$. A, B, C make 90°. The other order turns it back",
        ],
        [1, "Half steps: A, AB, B, BC, C, CA. Each one is 15°"],
      ],
      figure: {
        label: "Six poles in three pairs, and four rotor teeth. Coil A is on.",
        draw: stepper(340, 210, 0, "A"),
      },
    }),
    (rand) => {
      const step = rand.of([0.9, 1.8, 2.5]);
      const rate = rand.of([1600, 2000, 3000]);
      const angle = step * rand.of([20, 40, 60]);
      const n = (step * rate) / 360;
      return {
        ask: `A stepper motor has a step angle of ${step}° and gets ${rate} pulses in a second. Find its resolution, its speed in rpm, and the pulses for ${tidy(angle)}°. Name one way to make its steps finer.`,
        guide: [
          [
            1,
            `Resolution: $360/${step} = ${tidy(360 / step)}$ steps in a turn`,
          ],
          [
            1,
            `$n = ${step} \\times ${rate}/360 = ${tidy(n, 2)}$ rev/s $= ${tidy(n * 60)}$ rpm`,
          ],
          [1, `$${tidy(angle)}/${step} = ${tidy(angle / step)}$ pulses`],
          [
            1,
            "Half steps, with one and two coils on in turn, or micro steps with currents in between",
          ],
        ],
      };
    },
  ],
  past: {
    test: [],
    final: [
      "5d53758c-73d8-43ca-943d-5b4b821f5df8",
      "669139d7-be2c-4d10-8602-060d9e56d5b1",
      "e96f5ad3-4006-4249-998c-ec1d1b6a2f66",
      "641b9d2c-1a11-4c59-b2f9-2706785e8339",
      "54ba2eae-c68d-4d59-9a87-bde49463abbb",
      "2172f83b-a40c-4d03-b339-f4a07f3de9d9",
    ],
  },
};
export default lesson;
