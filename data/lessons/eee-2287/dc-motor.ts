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
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

/** A shunt motor on its supply: the field on the left, the armature right. */
const shunt = [
  dot(40, 70),
  dot(40, 350),
  text(40, 210, "V"),
  arrow(40, 185, 40, 95),
  arrow(40, 235, 40, 325),
  line(40, 70, 470, 70, { part: "supply" }),
  line(40, 350, 470, 350, { part: "supply" }),
  line(250, 70, 250, 100, { part: "field" }),
  coil(250, 100, 130, "R_f", { down: true, part: "field" }),
  line(250, 230, 250, 350, { part: "field" }),
  resistor(470, 70, 130, "R_a", { down: true, part: "armature" }),
  line(470, 200, 470, 230, { part: "armature" }),
  circle(470, 270, 40, "E_b", { part: "armature back" }),
  line(470, 310, 470, 350, { part: "armature" }),
  path("M60 70H460", { part: "flow", only: true, moves: true }),
  text(140, 38, "I_L", { part: "supply", tone: "action" }),
  text(230, 270, "I_f", { part: "field", tone: "action", at: "end" }),
  text(520, 230, "I_a", { part: "armature", tone: "action", at: "start" }),
];

/** A compound motor: a series coil in the line, and a shunt coil across it. */
const compound = [
  dot(40, 90),
  dot(40, 350),
  text(40, 220, "V"),
  arrow(40, 195, 40, 115),
  arrow(40, 245, 40, 325),
  line(40, 90, 260, 90, { part: "supply" }),
  line(40, 350, 520, 350, { part: "supply" }),
  line(180, 90, 180, 150, { part: "field" }),
  coil(180, 150, 130, "R_f", { down: true, part: "field" }),
  line(180, 280, 180, 350, { part: "field" }),
  text(150, 310, "Φ_{sh}", { part: "field", at: "end" }),
  coil(260, 90, 160, "", { part: "series", tone: "action" }),
  text(340, 52, "R_s", { part: "series", tone: "action" }),
  text(340, 130, "Φ_{se}", { part: "series", tone: "action" }),
  line(420, 90, 520, 90, { part: "armature" }),
  resistor(520, 90, 120, "R_a", { down: true, part: "armature" }),
  line(520, 210, 520, 240, { part: "armature" }),
  circle(520, 280, 40, "E_b", { part: "armature" }),
  line(520, 320, 520, 350, { part: "armature" }),
  text(572, 230, "I_a", { part: "armature", tone: "action", at: "start" }),
];

const speed = { at: [90, 50, 520, 300] as [number, number, number, number] };

const lesson: Lesson = {
  id: "dc-motor",
  course: "EEE 2287",
  title: "DC motor: back EMF, current and power",
  topics: ["Equivalent circuit", "Speed-torque characteristics"],
  asked:
    "In almost every paper. Finals ask for 3 or 4 marks, class tests for 3 to 8, and most of it is one small circuit.",
  recap: "write",
  stages: {
    shunt: {
      label:
        "A shunt motor. The field coil and the armature are side by side across the supply V. The armature is a resistance Ra with a source Eb behind it.",
      draw: shunt,
    },
    start: {
      label:
        "Back EMF grows with the speed, while the current falls from a high value to its normal one.",
      draw: [
        graph({
          ...speed,
          x: [0, 10],
          y: [0, 10],
          xName: "speed",
          curves: [
            { f: (x) => 0.9 * x, part: "back", to: 9.5 },
            {
              f: (x) => 9.5 - 0.88 * x,
              part: "current",
              tone: "action",
              to: 9.5,
            },
          ],
        }),
        text(520, 80, "E_b", { part: "back" }),
        text(150, 60, "I_a", { part: "current", tone: "action", at: "start" }),
      ],
    },
    power: {
      label:
        "Power flows from the supply to the shaft. The field and the armature resistance take a part as heat.",
      draw: [
        box(10, 150, 150, 90, ["In", "V I_L"], { part: "in" }),
        arrow(163, 195, 256, 195, { part: "in" }),
        box(260, 150, 170, 90, ["Armature", "V I_a"], { part: "arm" }),
        arrow(433, 195, 496, 195, { part: "out" }),
        box(500, 150, 170, 90, ["Made", "E_b I_a"], { part: "out" }),
        arrow(210, 195, 210, 300, { part: "field" }),
        text(210, 330, "V I_f", { part: "field" }),
        arrow(465, 195, 465, 300, { part: "copper" }),
        text(465, 330, "I_a^2 R_a", { part: "copper" }),
        text(340, 385, "heat", { part: "field copper" }),
      ],
    },
    curves: {
      label:
        "Speed against torque. The shunt motor stays almost flat. The series motor is very fast with a small torque and slows down quickly. The cumulative compound motor lies between them. The differential one gets faster with more torque.",
      draw: [
        graph({
          ...speed,
          x: [0, 10],
          y: [0, 10],
          xName: "torque",
          yName: "speed",
          curves: [
            { f: (x) => 6 - 0.06 * x, part: "shunt" },
            {
              f: (x) => 5 / Math.sqrt(x + 0.05),
              from: 0.25,
              part: "series",
              tone: "action",
            },
            { f: (x) => 6 / (1 + 0.07 * x), part: "both", only: true },
            {
              f: (x) => 6 + 0.012 * x * x,
              part: "against",
              tone: "action",
              only: true,
            },
          ],
        }),
        text(566, 212, "shunt", { part: "shunt" }),
        text(566, 319, "series", { part: "series", tone: "action" }),
        text(550, 263, "compound", { part: "both", only: true }),
        text(510, 112, "differential", {
          part: "against",
          tone: "action",
          only: true,
        }),
      ],
    },
    compound: {
      label:
        "A compound motor. The shunt field is across the supply. The series field is in the line of the armature, so it carries the armature current.",
      draw: compound,
    },
    write: {
      steps: [
        "Draw the circuit with $V$, $R_f$, $R_a$, $E_b$",
        "$I_f = V/R_f$, then $I_a = I_L - I_f$",
        "$E_b = V - I_aR_a$",
        "Powers: in, two losses, made",
        "Check: in = losses + made",
      ],
    },
  },
  scenes: [
    {
      id: "circuit",
      title: "The circuit",
      lines: [
        {
          say: "Most questions about a shunt motor come from one small circuit. Learn it once, and you can answer all of them.",
          cue: "shunt",
        },
        {
          say: "The field coil sits straight across the supply. So its current is the voltage over the field resistance.",
          cue: "shunt:field",
          formula: "I_f = \\dfrac{V}{R_f}",
        },
        {
          say: "The armature sits beside it. It is a small resistance, with a voltage source behind it.",
          cue: "shunt:armature",
          formula: "",
        },
        {
          say: "The line feeds both. So the armature current is the line current, minus the field current.",
          cue: "shunt:flow,supply,field,armature",
          formula: "I_a = I_L - I_f",
        },
      ],
    },
    {
      id: "back",
      title: "Back EMF",
      lines: [
        {
          say: "Now, what is that source? The armature turns in a magnetic field, so a voltage is made in its coils, as in a generator.",
          cue: "shunt:back",
        },
        {
          say: "By Lenz's law it works against the supply that turns the motor. That is why we call it the back EMF.",
          cue: "shunt:back",
        },
        {
          say: "Only what is left of the supply pushes current through the armature resistance.",
          cue: "shunt:armature,back",
          formula: "E_b = V - I_aR_a",
        },
        {
          say: "Back EMF grows with speed. At the start the motor stands still, so there is none, and the current is very high.",
          cue: "start:current",
          formula: "E_b = \\dfrac{\\phi ZNP}{60A}",
        },
        {
          say: "As the motor speeds up, back EMF rises and the current falls. So the motor sets its own current. That is why it matters.",
          cue: "start:back,current",
        },
      ],
      stop: {
        question: "Can $E_b$ of a motor be bigger than $V$?",
        choices: [
          "Yes, at a high speed",
          "Yes, with no load",
          "No, or no current would drive it",
          "No, because $R_a$ is small",
        ],
        answer: 2,
        because:
          "The armature current is $(V - E_b)/R_a$. If $E_b$ were bigger than $V$, the current would turn around, and the machine would be a generator.",
      },
    },
    {
      id: "power",
      title: "Where the power goes",
      lines: [
        {
          say: "Follow the power. The motor takes the supply voltage times the line current.",
          cue: "power:in",
          formula: "P_{in} = VI_L",
        },
        {
          say: "The field turns a little of it into heat. The armature resistance turns some more into heat.",
          cue: "power:field,copper",
          formula: "VI_f \\qquad I_a^2R_a",
        },
        {
          say: "What is left becomes mechanical power. It is the back EMF times the armature current.",
          cue: "power:out",
          formula: "P_m = E_bI_a",
        },
        {
          say: "To prove it, multiply the voltage equation by the armature current. Each term is then one of these powers.",
          cue: "power:arm,copper,out",
          formula: "VI_a = E_bI_a + I_a^2R_a",
        },
      ],
      stop: {
        question:
          "$V$ = 200 V, $I_a$ = 20 A and $R_a$ = 0.5 Ω. How much mechanical power is made?",
        choices: ["4000 W", "3800 W", "200 W", "4200 W"],
        answer: 1,
        because:
          "$E_b = 200 - 20 \\times 0.5 = 190$ V. Then $190 \\times 20 = 3800$ W. The other 200 W is heat.",
      },
    },
    {
      id: "curves",
      title: "Speed and torque",
      lines: [
        {
          say: "In a shunt motor the field never changes. So with more load the speed drops only a little.",
          cue: "curves:shunt",
          formula: "N \\propto \\dfrac{V - I_aR_a}{\\phi}",
        },
        {
          say: "In a series motor the load current also makes the field. With a big load, it gives a big torque at a low speed.",
          cue: "curves:series",
          formula: "T \\propto I_a^2",
        },
        {
          say: "With no load there is almost no field, and the speed runs away. So never leave a series motor without a load.",
          cue: "curves:series",
          formula: "\\phi \\to 0 \\;\\Rightarrow\\; N \\to \\infty",
        },
        {
          say: "A compound motor has both coils. Cumulative means that they help each other. So the flux grows with the load, and it pulls harder than a shunt motor.",
          cue: "compound:series,field,armature",
          formula: "T = k(\\phi_{sh} + \\phi_{se})I_a",
        },
        {
          say: "Its speed drops more than in a shunt motor. But without a load the shunt field is still there, so it can't run away.",
          cue: "curves:both,shunt,series",
          formula:
            "\\omega = \\dfrac{V}{k\\phi} - \\dfrac{(R_a + R_s)T}{(k\\phi)^2}",
        },
        {
          say: "Differential means that the series coil works against the shunt coil. The flux falls with the load, and the motor can even get faster. It is hardly used.",
          cue: "curves:against,shunt",
          formula: "\\phi = \\phi_{sh} - \\phi_{se}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "In an exam, draw the circuit first. It earns marks, and it shows you every equation.",
          cue: "write:1",
        },
        {
          say: "Find the field current, and take it away from the line current.",
          cue: "write:2",
        },
        {
          say: "Then the back EMF, from the armature current.",
          cue: "write:3",
        },
        {
          say: "Then the powers, one line for each.",
          cue: "write:4",
        },
        {
          say: "Last, add the losses and the mechanical power. They have to give back what went in.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const field = rand.of([100, 125, 200, 250]);
    const amps = rand.of([21, 26, 31, 41]);
    const ra = rand.of([0.2, 0.25, 0.4, 0.5]);
    const ia = amps - 250 / field;
    const eb = 250 - ia * ra;
    const slower = rand.of([0.5, 0.25]);
    return [
      number(
        `A shunt motor takes ${amps} A from a 250 V line. Its field resistance is ${field} Ω. How big is the armature current?`,
        ia,
        "A",
        `$I_f = 250/${field} = ${250 / field}$ A, so $I_a = ${amps} - ${250 / field} = ${ia}$ A.`,
      ),
      number(
        `A shunt motor on 250 V has an armature current of ${ia} A and an armature resistance of ${ra} Ω. How big is the back EMF?`,
        eb,
        "V",
        `$E_b = 250 - ${ia} \\times ${ra} = ${Number(eb.toFixed(2))}$ V.`,
        0.5,
      ),
      choice(
        rand,
        "The load on a shunt motor suddenly grows. What happens first?",
        [
          "The speed drops a little, so $E_b$ falls and $I_a$ rises",
          "The field current rises, so the torque rises",
          "$E_b$ rises, so the motor gets more power",
          "$I_a$ falls, because the motor turns slower",
        ],
        "A lower speed makes less back EMF. More current then flows, and it gives the torque that the load needs.",
      ),
      sort(
        rand,
        "Shunt or series motor?",
        {
          Shunt: [
            "A lathe that needs a steady speed",
            "The field current stays the same",
          ],
          Series: [
            "A crane that lifts heavy loads from rest",
            "It must never run without a load",
          ],
        },
        "A series motor is strong at the start, but its speed changes a lot. A shunt motor keeps its speed.",
      ),
      order(
        rand,
        "A motor is switched on. Put what happens in order.",
        [
          "$E_b$ is zero, and the current is very high",
          "A big torque speeds the armature up",
          "$E_b$ grows with the speed",
          "The current falls to what the load needs",
        ],
        "This is why big motors need a starter: a resistance that holds the first current down.",
      ),
      number(
        `A series motor gives ${slower === 0.5 ? "half" : "a quarter of"} its torque. Its iron is not saturated. Its first current was 80 A. What is it now?`,
        80 * Math.sqrt(slower),
        "A",
        `Torque goes with $I_a^2$. So the current goes with the root: $80 \\times \\sqrt{${slower}} = ${Number((80 * Math.sqrt(slower)).toFixed(1))}$ A. The flux falls with it, so the speed rises: $\\dfrac{N_2}{N_1} = \\dfrac{E_{b2}}{E_{b1}} \\times \\dfrac{I_1}{I_2}$.`,
      ),
      choice(
        rand,
        "The voltage $V$ stays the same, and the load can be anything. At which back EMF does the armature make the most mechanical power?",
        [
          "At half of $V$",
          "At almost $V$",
          "At zero, because the current is highest",
          "At a quarter of $V$",
        ],
        "$P_m = VI_a - I_a^2R_a$. Set $dP_m/dI_a = V - 2I_aR_a = 0$. So $I_aR_a = V/2$, and $E_b = V/2$. No motor runs there for long: half of the power would be heat.",
      ),
    ];
  },
  written: [
    (rand) => {
      const field = rand.of([110, 220]);
      const amps = rand.of([27, 32, 42]);
      const ra = rand.of([0.2, 0.3, 0.4]);
      const iF = 220 / field;
      const ia = amps - iF;
      const eb = 220 - ia * ra;
      const tidy = (value: number) => Number(value.toFixed(1));
      return {
        ask: `A shunt motor takes ${amps} A from a 220 V line. The field resistance is ${field} Ω and the armature resistance is ${ra} Ω. Find the power input, the power lost in the field and in the armature, and the mechanical power.`,
        guide: [
          [1, "The circuit, with every name on it"],
          [1, `Input: $220 \\times ${amps} = ${220 * amps}$ W`],
          [1, `Field: $I_f = ${iF}$ A, so $220 \\times ${iF} = ${220 * iF}$ W`],
          [
            1,
            `Armature: $I_a = ${ia}$ A, so $${ia}^2 \\times ${ra} = ${tidy(ia * ia * ra)}$ W`,
          ],
          [
            1,
            `Made: $E_b = ${tidy(eb)}$ V, so $${tidy(eb)} \\times ${ia} = ${tidy(eb * ia)}$ W`,
          ],
        ],
        figure: {
          label: "The circuit of a shunt motor.",
          draw: shunt,
        },
      };
    },
    () => ({
      ask: "What is back EMF? Why is it important, and why can it never be greater than the supply voltage?",
      guide: [
        [
          1,
          "It is the voltage made in the armature because its conductors move in the field of the motor",
        ],
        [1, "By Lenz’s law it works against the supply: $E_b = V - I_aR_a$"],
        [
          1,
          "It makes the motor set its own current: more load, lower speed, lower $E_b$, more current",
        ],
        [
          1,
          "If $E_b$ were greater than $V$, the current would turn around, and there would be no motor torque",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "8ee33fc0-ad4d-4855-b478-4fca5007c7f4",
      "562ef657-0fd4-42d6-8105-5853718862bd",
    ],
    final: [
      "8de607cf-8372-473e-84d0-abd51c56dfd1",
      "d755921b-1e91-4268-afed-5f85cb155ab8",
      "ae0f7bd8-17e4-4bd7-8376-b829b6958abc",
      "2ce8cd75-33bf-4ed9-b3e9-1fbd5ed74c1a",
      "bafa78ac-c920-4416-93a5-af40b5e997ed",
      "9585ca7e-61c8-40cc-a2d2-7d34cbfc7305",
    ],
  },
};
export default lesson;
