import {
  arrow,
  box,
  circle,
  graph,
  line,
  path,
  placeIn,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

/** A mass on a crystal in a closed case. */
const accelerometer = [
  path("M170 60H470V340H170Z", { part: "case" }),
  path("M320 60l-14 8 28 12 -28 12 28 12 -28 12 14 8", { part: "case" }),
  box(230, 124, 180, 90, "mass m", { part: "mass" }),
  box(250, 236, 140, 60, "crystal", { part: "crystal", tone: "action" }),
  path("M230 225H410M230 307H410M320 214v11M320 307v33", { part: "crystal" }),
  path("M410 225H560M410 307H560", { part: "out" }),
  text(580, 266, "Q", { part: "out", tone: "action", at: "start" }),
  arrow(100, 190, 100, 110, { part: "shake", tone: "action" }),
  arrow(100, 210, 100, 290, { part: "shake", tone: "action" }),
  text(62, 200, "a", { part: "shake", tone: "action" }),
  text(320, 385, "case on the machine", { part: "case" }),
];

const slow = {
  at: [80, 60, 520, 290] as [number, number, number, number],
  x: [0, 10] as [number, number],
  y: [0, 10] as [number, number],
};
const place = placeIn(slow);
const [nowX] = place(5.2, 0);
const [endX] = place(8.35, 0);

const lesson: Lesson = {
  id: "piezo-accelerometer",
  course: "MTE 2205",
  title: "Piezo crystal, accelerometer and gyro",
  topics: ["Piezo Sensor", "Accelerometer and Gyro"],
  asked:
    "Every final has at least one part on it, for 3 to 5 marks. Class tests give it 3 to 10. Half are small calculations, half ask how it works or where it fits.",
  recap: "write",
  stages: {
    crystal: {
      label:
        "A crystal between two metal plates. Forces squeeze it from above and below. The upper face gets plus charge, the lower face minus charge, and a meter shows a voltage.",
      draw: [
        path("M220 120H460V290H220Z", { part: "crystal" }),
        path("M210 112H470M210 298H470", { part: "plates" }),
        arrow(340, 10, 340, 104, { part: "force" }),
        arrow(340, 400, 340, 306, { part: "force" }),
        text(362, 40, "F", { part: "force", at: "start" }),
        text(362, 370, "F", { part: "force", at: "start" }),
        text(340, 142, "+  +  +  +", { part: "charge", tone: "action" }),
        text(340, 266, "\u2212  \u2212  \u2212  \u2212", {
          part: "charge",
          tone: "action",
        }),
        text(340, 206, "quartz", { part: "crystal" }),
        path("M470 112H580V165M470 298H580V245", { part: "out" }),
        circle(580, 205, 40, "V", { part: "out", tone: "action" }),
        arrow(170, 205, 170, 124, { part: "thick" }),
        arrow(170, 205, 170, 286, { part: "thick" }),
        text(140, 205, "t", { part: "thick" }),
      ],
    },
    leak: {
      label:
        "A weight is put on the crystal and stays. The reading jumps up, and then falls back to zero.",
      draw: [
        graph({
          ...slow,
          xName: "time",
          curves: [
            { f: () => 7.5, from: 1.5, part: "load", dashed: true },
            {
              f: (x) => 7.5 * Math.exp(-(x - 1.5) / 1.9),
              from: 1.5,
              part: "reading",
              tone: "action",
            },
          ],
        }),
        line(158, 350, 158, 133, { part: "reading load", dashed: true }),
        text(440, 102, "weight", { part: "load" }),
        text(330, 250, "reading", {
          part: "reading",
          tone: "action",
          at: "start",
        }),
      ],
    },
    fast: {
      label:
        "Three short footsteps. The reading follows each of them, because each is over before the charge has leaked away.",
      draw: [
        graph({ ...slow, xName: "time" }),
        [1, 4, 7].map((from) => [
          path(
            `M${place(from, 0).join(" ")}L${place(from, 7).join(" ")}L${place(from + 1, 7).join(" ")}L${place(from + 1, 0).join(" ")}`,
            { part: "load", dashed: true },
          ),
          path(
            `M${place(from, 0).join(" ")}L${place(from, 7).join(" ")}L${place(from + 1, 6.4).join(" ")}L${place(from + 1, -0).join(" ")}`,
            { part: "reading", tone: "action" },
          ),
        ]),
        text(340, 100, "footsteps", { part: "load" }),
      ],
    },
    judge: {
      head: ["Good", "Bad"],
      rows: [
        ["very fast", "can't hold a steady load"],
        ["small and strong", "heat changes its output"],
        ["no supply needed", "needs a charge amplifier"],
      ],
    },
    acc: {
      label:
        "A piezo accelerometer. A mass sits on a crystal in a closed case. When the case shakes, the mass presses on the crystal, and charge comes out.",
      draw: accelerometer,
    },
    health: {
      label:
        "The health indicator of a machine over time. It is flat while the machine is healthy, climbs as it wears, and reaches a limit. The time from now to the limit is the remaining life.",
      draw: [
        graph({
          ...slow,
          xName: "time",
          yName: "health indicator",
          curves: [
            {
              f: (x) => 1.2 + 0.055 * Math.exp((x - 0.2) * 0.58),
              to: 8.7,
              part: "hi",
              tone: "action",
            },
            { f: () => 7.4, part: "limit", dashed: true },
          ],
        }),
        text(150, 110, "limit", { part: "limit", at: "start" }),
        text(170, 285, "healthy", { part: "stage" }),
        text(345, 205, "worn", { part: "stage" }),
        line(nowX, 350, nowX, 262, { part: "rul", dashed: true }),
        line(endX, 350, endX, 142, { part: "rul", dashed: true }),
        arrow(nowX + 4, 325, endX - 4, 325, { part: "rul", tone: "action" }),
        text(nowX, 378, "now", { part: "rul", small: true }),
        text((nowX + endX) / 2, 296, "life left", {
          part: "rul",
          tone: "action",
        }),
      ],
    },
    gyro: {
      label:
        "Two masses swing against each other, one to the left and one to the right. The body turns, and a sideways force pushes one mass up and the other one down.",
      draw: [
        box(130, 160, 110, 90, "m", { part: "swing" }),
        box(440, 160, 110, 90, "m", { part: "swing" }),
        arrow(122, 205, 40, 205, { part: "swing" }),
        arrow(558, 205, 640, 205, { part: "swing" }),
        text(80, 175, "v", { part: "swing" }),
        text(600, 175, "v", { part: "swing" }),
        arrow(185, 154, 185, 70, { part: "push", tone: "action" }),
        arrow(495, 256, 495, 340, { part: "push", tone: "action" }),
        text(207, 90, "F", { part: "push", tone: "action", at: "start" }),
        text(517, 320, "F", { part: "push", tone: "action", at: "start" }),
        path("M390 205a50 50 0 1 0 -50 50", { part: "turn" }),
        path("M326 243l16 12l-14 14", { part: "turn" }),
        text(340, 205, "\u03a9", { part: "turn" }),
        text(340, 390, "body turns", { part: "turn" }),
      ],
    },
    compare: {
      head: ["", "Accelerometer", "Gyro"],
      rows: [
        ["Feels", "motion and tilt", "turning"],
        ["Weak at", "gravity looks like motion", "drifts with time"],
        ["Used in", "airbag, phone", "drone, aircraft"],
      ],
    },
    write: {
      steps: [
        "$Q = dF$ and $V = g\\,t\\,p$, with $d = \\varepsilon g$",
        "$C = \\varepsilon A/t$ and $V = Q/C$",
        "Charge leaks: fast loads only",
        "Accelerometer: $Q = d\\,m\\,a$",
        "Machine: indicator, stage, life left",
        "Gyro: Coriolis force $2mv\\Omega$",
      ],
    },
  },
  scenes: [
    {
      id: "crystal",
      title: "Squeeze a crystal",
      lines: [
        {
          say: "Squeeze a quartz crystal, and its faces get charge, plus on one side and minus on the other. This is the piezoelectric effect.",
          cue: "crystal:force,charge,crystal",
        },
        {
          say: "More force gives more charge. The crystal makes it alone, so it is an active transducer.",
          cue: "crystal:charge,out",
          formula: "Q = d\\,F",
        },
        {
          say: "It also works backwards. Put a voltage on it, and it changes its thickness. So one crystal can be a sensor and an actuator.",
          cue: "crystal:out,thick",
          formula: "",
        },
        {
          say: "In a problem, the voltage is the voltage sensitivity g, times the thickness, times the pressure.",
          text: "In a problem, the voltage is the voltage sensitivity $g$, times the thickness, times the pressure.",
          cue: "crystal:thick,force,out",
          formula: "V = g\\,t\\,p \\qquad p = \\dfrac{F}{A}",
        },
        {
          say: "The charge sensitivity d is epsilon times g. And because the crystal is also a capacitor, charge over capacitance gives the same voltage.",
          text: "The charge sensitivity $d$ is $\\varepsilon$ times $g$. And because the crystal is also a capacitor, $Q/C$ gives the same voltage.",
          cue: "crystal:charge,plates,out",
          formula:
            "d = \\varepsilon\\,g \\qquad C = \\dfrac{\\varepsilon A}{t}",
        },
      ],
      stop: {
        question:
          "A crystal is 2 mm thick, with $g = 0.05$ V m/N. The pressure is 1 MN/m². What is the voltage?",
        choices: ["100 V", "0.1 V", "25 V", "100 000 V"],
        answer: 0,
        because:
          "$V = g\\,t\\,p = 0.05 \\times 0.002 \\times 10^6 = 100$ V. If you forget to turn the millimetres into metres, you get 100 000.",
      },
    },
    {
      id: "leak",
      title: "Why it can't weigh rice",
      lines: [
        {
          say: "Put a bag of rice on the crystal and wait. The reading jumps up, and then falls to zero, although the bag is still there.",
          cue: "leak:load,reading",
        },
        {
          say: "The force made the charge only once. Then it leaks away through the crystal and the meter.",
          cue: "leak:reading",
          formula: "V = V_0\\,e^{-t/RC}",
        },
        {
          say: "A footstep, an engine stroke or a vibration is over before the charge is gone. There the crystal is excellent.",
          cue: "fast:load,reading",
        },
        {
          say: "So its good side is speed and small size. Its bad side is a steady load, and heat.",
          cue: "judge",
          formula: "",
        },
      ],
    },
    {
      id: "acc",
      title: "The accelerometer",
      lines: [
        {
          say: "Put a mass on the crystal, in a closed case. Now you have an accelerometer.",
          cue: "acc:mass,crystal,case",
        },
        {
          say: "When the case shakes, the mass wants to stay behind. It presses on the crystal with mass times acceleration.",
          cue: "acc:shake,mass,crystal,out",
          formula: "Q = d\\,m\\,a",
        },
        {
          say: "Screw it on a machine. A worn bearing shakes more, so a number called the health indicator climbs.",
          cue: "health:hi",
          formula: "",
        },
        {
          say: "Its height gives the health stage. The time left until it reaches the limit is the remaining useful life.",
          cue: "health:stage,limit,rul,hi",
        },
      ],
      stop: {
        question: "Which reading would a piezo accelerometer get wrong?",
        choices: [
          "The shaking of a pump at 100 Hz",
          "The knock of a loose gear tooth",
          "A steady push of a rocket for one minute",
          "The shock when a phone falls",
        ],
        answer: 2,
        because:
          "A steady acceleration is a steady force, and its charge leaks away. The other three change quickly.",
      },
    },
    {
      id: "gyro",
      title: "The gyro",
      lines: [
        {
          say: "A gyro measures how fast a body turns. Inside, two small masses swing against each other.",
          cue: "gyro:swing",
        },
        {
          say: "When the body turns, a sideways force pushes them, one up and one down. This is the Coriolis force.",
          cue: "gyro:turn,push",
          formula: "F = 2\\,m\\,v\\,\\Omega",
        },
        {
          say: "The push changes the gap of a tiny capacitor. That signal is the turning rate.",
          cue: "gyro:push,swing",
        },
        {
          say: "A phone turns its picture with an accelerometer too. It has a capacitor inside, so it can feel steady gravity. Drones need both sensors.",
          cue: "compare",
          formula: "",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "In a calculation, bring everything to metres and newtons first. Then use one of these formulas.",
          cue: "write:2",
        },
        {
          say: "If they ask where a crystal fits, say that its charge leaks. It is for loads that change fast.",
          cue: "write:3",
        },
        {
          say: "For the accelerometer, draw the mass on the crystal, and go from shaking to charge.",
          cue: "write:4",
        },
        {
          say: "For machine faults, add the indicator, the stage and the life left.",
          cue: "write:5",
        },
        {
          say: "For the gyro, draw the two masses and the Coriolis force.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const t = rand.of([2, 3, 4, 5]);
    const g = rand.of([0.05, 0.055, 0.06]);
    const p = rand.of([0.5, 1, 1.5, 2]);
    const v = g * t * p * 1000;
    const d = rand.of([120, 150, 180]);
    const f = rand.of([4, 5, 8]);
    const c = rand.of([200, 250, 300]);
    const grams = rand.of([10, 20, 50]);
    const a = rand.of([20, 50, 100]);
    const charge = (d * grams * a) / 1000;
    return [
      number(
        `A quartz crystal is ${t} mm thick, with $g = ${g}$ V m/N. The pressure on it is ${p} MN/m². What voltage does it give?`,
        v,
        "V",
        `$V = g\\,t\\,p = ${g} \\times ${t} \\times 10^{-3} \\times ${p} \\times 10^6 = ${Number(v.toFixed(1))}$ V.`,
      ),
      number(
        `Another crystal gives ${d} pC for each newton, and its capacitance is ${c} pF. Which voltage does a force of ${f} N make?`,
        (d * f) / c,
        "V",
        `$Q = ${d} \\times ${f} = ${d * f}$ pC. Then $V = Q/C = ${d * f}/${c} = ${Number(((d * f) / c).toFixed(2))}$ V.`,
      ),
      sort(
        rand,
        "Can a piezo crystal measure it?",
        {
          "Fits well": [
            "Pressure in a running engine",
            "Foot strikes on a gym mat",
            "Vibration of a pump",
          ],
          "Another sensor": [
            "Weight of a water tank over a day",
            "Force of a parked car on the floor",
          ],
        },
        "The charge leaks away in seconds or minutes. So the crystal needs a load that changes.",
      ),
      number(
        `An accelerometer has a mass of ${grams} g on a crystal with $d$ = ${d} pC/N. The case shakes with ${a} m/s². How much charge comes out, in pC?`,
        charge,
        "pC",
        `$F = ma = ${grams / 1000} \\times ${a} = ${Number(((grams * a) / 1000).toFixed(3))}$ N. Then $Q = dF = ${Number(charge.toFixed(1))}$ pC.`,
      ),
      sort(
        rand,
        "Accelerometer or gyro?",
        {
          Accelerometer: [
            "It fires the airbag in a crash",
            "It feels which way is down",
          ],
          Gyro: [
            "It uses the Coriolis force",
            "It gives degrees for each second",
            "It drifts slowly, even at rest",
          ],
        },
        "One feels forces along a line, the other one feels turning.",
      ),
      order(
        rand,
        "A factory wants to repair a motor just in time. Put the steps in order.",
        [
          "Measure the vibration with an accelerometer",
          "Work out one health indicator from it",
          "Decide the health stage",
          "Estimate the remaining useful life",
          "Plan the repair before the limit",
        ],
        "This is predictive maintenance: repair because the data say so, and before it breaks.",
      ),
      choice(
        rand,
        "Why does the reading of a crystal under a steady load fall to zero?",
        [
          "Its charge leaks away, and a steady force makes no new charge",
          "The crystal slowly gets used to the force",
          "The force of the load gets smaller with time",
          "The meter switches itself off",
        ],
        "Only a change of the force makes new charge. Between changes, the charge flows off through the resistance of crystal and meter.",
      ),
    ];
  },
  written: [
    (rand) => {
      const side = rand.of([5, 8, 10]);
      const thick = rand.of([1.5, 2, 2.5]);
      const force = rand.of([40, 50, 80]);
      const pressure = (force / (side * side)) * 1e6;
      const volts = 0.055 * thick * 1e-3 * pressure;
      const d = 40.6 * 0.055;
      const tidy = (one: number) => Number(one.toPrecision(4));
      return {
        ask: `A quartz crystal of ${side} mm × ${side} mm × ${thick} mm is pressed on its square face with ${force} N. $g = 0.055$ V m/N, the permittivity is $40.6 \\times 10^{-12}$ F/m and the modulus of elasticity 80 GN/m². Find the pressure, the strain, the voltage, the charge sensitivity and the charge.`,
        guide: [
          [
            1,
            `$p = F/A = ${force}/(${side * side} \\times 10^{-6}) = ${tidy(pressure / 1e6)} \\times 10^6$ N/m²`,
          ],
          [
            1,
            `Strain: $p/E = ${tidy(pressure / 1e6)} \\times 10^6/(80 \\times 10^9) = ${tidy(pressure / 80e3)} \\times 10^{-6}$`,
          ],
          [
            1,
            `$V = g\\,t\\,p = 0.055 \\times ${thick} \\times 10^{-3} \\times ${tidy(pressure / 1e6)} \\times 10^6 = ${tidy(volts)}$ V`,
          ],
          [
            1,
            `$d = \\varepsilon g = 40.6 \\times 10^{-12} \\times 0.055 = ${tidy(d)}$ pC/N`,
          ],
          [1, `$Q = dF = ${tidy(d)} \\times ${force} = ${tidy(d * force)}$ pC`],
        ],
      };
    },
    () => ({
      ask: "A small mass sits on a quartz crystal in a closed case, and the case is screwed to a motor. Sketch it, and follow the way from shaking to charge. What is good about the crystal, what is not, and what can the factory learn from the signal?",
      guide: [
        [1, "The sketch: case, mass, crystal, two leads"],
        [
          2,
          "The case shakes, the mass presses with $F = ma$, the crystal gives $Q = dF$, so the charge follows the acceleration",
        ],
        [1, "Good: very fast, small, strong, no supply for the crystal"],
        [
          1,
          "Limits: no steady loads because the charge leaks, and heat changes it",
        ],
        [1, "Use: vibration of a bearing or motor, to find a fault early"],
      ],
      figure: { label: "A mass on a crystal in a case.", draw: accelerometer },
    }),
  ],
  past: {
    test: [
      "db2d9f7c-cf7d-4554-9a50-e822dc8900e0",
      "87276124-30a0-45f0-a7d1-c5e696fa61cf",
      "55089ca6-06aa-4ddd-9aa0-fb797c2777d9",
      "4201aed1-1010-4a3c-8766-08980e894038",
    ],
    final: [
      "eb5a28d5-131a-4866-964b-52f8ee571835",
      "6782b899-f7f2-4103-810a-0c23ebe47f3e",
      "432c96bf-7d4e-4d07-b04f-98989deeeefa",
      "ba63fe98-25a9-4b43-9bbf-ac99cf5482c2",
      "4e2ff71d-d2e4-48e9-9450-bcf85fb4c489",
      "dded9b2e-39df-4384-949d-04324f09a387",
    ],
  },
};
export default lesson;
