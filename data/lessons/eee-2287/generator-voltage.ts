import {
  circle,
  coil,
  dot,
  graph,
  line,
  path,
  placeIn,
  resistor,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { magnetized, tidy } from "./parts";

const plot = {
  at: [80, 50, 540, 300] as [number, number, number, number],
  x: [0, 2.2] as [number, number],
  y: [0, 290] as [number, number],
};
const place = placeIn(plot);
const occ = { f: magnetized, part: "occ" };
const ray = (ohms: number, part: string, tone?: "action") => ({
  f: (x: number) => x * ohms,
  to: Math.min(2.2, 285 / ohms),
  part,
  tone,
});

/** From residual magnetism up: across to the line, then up to the curve. */
function stairs(ohms: number) {
  let current = 0;
  let volts = magnetized(0);
  let d = `M${place(0, 0).join(" ")}L${place(0, volts).join(" ")}`;
  for (let i = 0; i < 9; i++) {
    current = volts / ohms;
    d += `L${place(current, volts).join(" ")}`;
    volts = magnetized(current);
    d += `L${place(current, volts).join(" ")}`;
  }
  return d;
}

/** The voltage of a loaded shunt generator, from no load to a short circuit. */
function loaded(inner: boolean) {
  const at = placeIn({ at: [80, 50, 540, 300], x: [0, 62], y: [0, 260] });
  let d = "";
  for (let i = 0; i <= 60; i++) {
    const field = 1.375 * (1 - i / 60);
    const volts = 160 * field;
    const made = magnetized(field);
    const amps = Math.max(0, (made - volts) / 0.8);
    d += `${d ? "L" : "M"}${at(amps, inner ? made : volts).join(" ")}`;
  }
  return d;
}

const circuit: Draw = [
  line(80, 80, 600, 80, { part: "wires" }),
  line(80, 350, 600, 350, { part: "wires" }),
  line(80, 80, 80, 110, { part: "arm" }),
  resistor(80, 110, 100, "R_a", { down: true, part: "arm" }),
  circle(80, 260, 42, "E", { part: "arm" }),
  line(80, 210, 80, 218, { part: "arm" }),
  line(80, 302, 80, 350, { part: "arm" }),
  line(320, 80, 320, 140, { part: "field" }),
  coil(320, 140, 130, "R_f", { down: true, part: "field", tone: "action" }),
  line(320, 270, 320, 350, { part: "field" }),
  resistor(600, 80, 270, "", { down: true, part: "load" }),
  text(572, 215, "load", { part: "load", at: "end" }),
  text(200, 46, "I_a", { part: "arm" }),
  text(300, 310, "I_f", { part: "field", at: "end" }),
  text(460, 46, "I_L", { part: "load" }),
];

const build: Draw = [
  graph({
    ...plot,
    xName: "field current",
    yName: "voltage",
    curves: [occ, ray(160, "line")],
  }),
  path(stairs(160), { part: "steps", tone: "action" }),
  dot(...place(1.375, 220), { part: "stop", tone: "action" }),
  line(...place(1.375, 220), ...place(1.375, 0), {
    part: "stop",
    dashed: true,
    tone: "action",
  }),
  text(560, 82, "curve", { part: "occ" }),
  text(300, 62, "R_f line", { part: "line" }),
];

const lesson: Lesson = {
  id: "generator-voltage",
  course: "EEE 2287",
  title: "DC generator: voltage build up and regulation",
  topics: ["Equivalent circuit"],
  asked:
    "Asked in the finals of five years and in the class tests of two. The build up of voltage is the favourite, for 4 marks. Regulation comes with numbers, for 3 to 6.",
  recap: "write",
  stages: {
    curve: {
      label:
        "The magnetization curve. The voltage starts a little above zero, climbs in a straight line, and then bends.",
      draw: [
        graph({
          ...plot,
          xName: "field current",
          yName: "voltage",
          curves: [
            { f: magnetized, to: 0.5, part: "straight", tone: "action" },
            { f: magnetized, from: 0.5, part: "bend" },
          ],
        }),
        dot(...place(0, 8), { part: "rest", tone: "action" }),
        text(150, 318, "residual", {
          part: "rest",
          tone: "action",
          at: "start",
        }),
        line(94, 338, 142, 322, { part: "rest", tone: "action" }),
        text(256, 236, "straight", { part: "straight", at: "start" }),
        text(530, 160, "saturated", { part: "bend" }),
      ],
    },
    circuit: {
      label:
        "A shunt generator. The armature with its EMF and resistance feeds both the field coil and the load.",
      draw: circuit,
    },
    build: {
      label:
        "The voltage climbs in steps between the magnetization curve and the line of the field resistance. It stops where they meet.",
      draw: build,
    },
    critical: {
      label:
        "Three field lines. A flat one meets the curve high up. The critical one lies along its straight part. A steeper one leaves it at once.",
      draw: [
        graph({
          ...plot,
          xName: "field current",
          curves: [
            occ,
            ray(160, "good"),
            ray(240, "critical", "action"),
            ray(420, "over"),
          ],
        }),
        text(560, 82, "curve", { part: "occ" }),
        text(150, 28, "too high", { part: "over" }),
        text(348, 28, "critical", { part: "critical", tone: "action" }),
        text(530, 28, "good", { part: "good" }),
      ],
    },
    need: {
      points: [
        "Some residual magnetism",
        "The field connected the right way round",
        "$R_f$ below the critical resistance $R_c$",
        "A speed that is high enough",
      ],
    },
    outside: {
      label:
        "Voltage against load current. The outer curve falls, reaches a highest current, and then turns back. The inner EMF lies above it.",
      draw: [
        graph({
          at: [80, 50, 540, 300],
          x: [0, 62],
          y: [0, 260],
          xName: "current",
          yName: "voltage",
        }),
        path(loaded(false), { part: "outer back", tone: "action" }),
        path(loaded(true), { part: "inner", dashed: true }),
        text(470, 86, "inside, E", { part: "inner", at: "start" }),
        text(270, 190, "outside, V", { part: "outer", tone: "action" }),
        text(450, 322, "turns back", {
          part: "back",
          tone: "action",
          at: "start",
        }),
      ],
    },
    kinds: {
      label:
        "Voltage against load. The shunt generator falls, the flat compounded one stays, the over compounded one rises.",
      draw: [
        graph({
          at: [80, 50, 540, 300],
          x: [0, 10],
          y: [0, 10],
          xName: "load",
          yName: "voltage",
          curves: [
            { f: (x) => 6 + 0.42 * x - 0.02 * x * x, part: "over", to: 9.6 },
            { f: (x) => 6 + 0.1 * x - 0.01 * x * x, part: "flat", to: 9.6 },
            { f: (x) => 6 - 0.03 * x * x, part: "shunt", to: 9.6 },
          ],
        }),
        text(480, 80, "over compounded", { part: "over" }),
        text(540, 148, "flat", { part: "flat" }),
        text(480, 284, "shunt", { part: "shunt" }),
      ],
    },
    pair: {
      label: "Two generators and a load, all connected to the same two lines.",
      draw: [
        line(60, 90, 620, 90, { part: "bus" }),
        line(60, 340, 620, 340, { part: "bus" }),
        [130, 310].map((x, i) => [
          line(x, 90, x, 165, { part: "sets" }),
          circle(x, 215, 50, `G_${i + 1}`, { part: "sets", tone: "action" }),
          line(x, 265, x, 340, { part: "sets" }),
          text(x + 22, 118, "+", { part: "sets" }),
          text(x + 22, 312, "−", { part: "sets" }),
        ]),
        resistor(540, 90, 250, "", { down: true, part: "load" }),
        text(512, 215, "load", { part: "load", at: "end" }),
      ],
    },
    write: {
      steps: [
        "Curve: residual, straight, saturated",
        "Residual EMF, field current, more flux",
        "It stops where $E = I_fR_f$",
        "Fails: no residual flux, or $R_f > R_c$",
        "Load: $V = E - I_aR_a$, less field",
        "Regulation: $\\dfrac{V_{NL} - V_{FL}}{V_{FL}} \\times 100$",
      ],
    },
  },
  scenes: [
    {
      id: "curve",
      title: "The magnetization curve",
      lines: [
        {
          say: "Turn a generator at a constant speed, without a load. Feed its field from another source, and slowly raise the current.",
          cue: "curve",
          formula: "E \\propto \\Phi N",
        },
        {
          say: "The voltage does not begin at zero. The iron still holds a little magnetism from the last run. This is the residual magnetism.",
          cue: "curve:rest",
        },
        {
          say: "Then the line is straight. More field current gives more flux, and more voltage.",
          cue: "curve:straight",
        },
        {
          say: "At the end the iron is saturated. A lot more current brings only a little more voltage.",
          cue: "curve:bend",
        },
      ],
    },
    {
      id: "build",
      title: "It feeds itself",
      lines: [
        {
          say: "A shunt generator has no other source. Its own voltage feeds its own field. So how can it ever begin?",
          cue: "circuit:arm,field,wires",
        },
        {
          say: "The residual magnetism gives a few volts. They push a small current through the field, and this makes more flux.",
          cue: "build:steps",
        },
        {
          say: "More flux gives more voltage, and more voltage gives more field current. So the voltage climbs, step by step.",
          cue: "build:steps,occ",
        },
        {
          say: "It stops where the line of the field resistance meets the curve. There the field gets just the current that it needs.",
          cue: "build:line,occ,stop",
          formula: "E_0 = I_fR_f",
        },
      ],
      stop: {
        question:
          "A shunt generator gives 6 V and never climbs. What can be the reason?",
        choices: [
          "Its residual magnetism is gone",
          "Its field is connected the wrong way round",
          "Its field resistance is too low",
          "Its speed is too high",
        ],
        answer: 1,
        because:
          "The 6 V come from residual magnetism, so there is some. But a reversed field works against it, and the flux can't grow.",
      },
    },
    {
      id: "fail",
      title: "When it fails",
      lines: [
        {
          say: "More field resistance makes the line steeper. When it lies along the straight part, that is the critical resistance.",
          cue: "critical:critical,occ",
          formula: "R_c = \\text{slope of the straight part}",
        },
        {
          say: "Above it, the line meets the curve only near zero. So the voltage stays at a few volts.",
          cue: "critical:over,occ",
        },
        {
          say: "So the generator needs four things to build up its voltage. Learn this list, it is asked often.",
          cue: "need",
        },
      ],
    },
    {
      id: "load",
      title: "Under load",
      lines: [
        {
          say: "Now connect a load. The voltage falls, because some of it is lost in the armature, and armature reaction weakens the flux.",
          cue: "circuit:load,arm,wires",
          formula: "V = E - I_aR_a",
        },
        {
          say: "And there is a third reason. The lower voltage also gives less field current, so it falls again.",
          cue: "circuit:field,wires",
          formula: "I_f = \\dfrac{V}{R_f}",
        },
        {
          say: "This is the outside voltage against the current. Take too much, and the curve turns back. The field breaks down, and the current falls too.",
          cue: "outside:outer,back",
        },
        {
          say: "The inside curve shows the EMF itself. It lies above, by the voltage that is lost in the armature.",
          cue: "outside:inner",
          formula: "E - V = I_aR_a",
        },
      ],
    },
    {
      id: "regulation",
      title: "Regulation",
      lines: [
        {
          say: "Regulation says how much the voltage changes from no load to full load, in percent of the full load voltage.",
          cue: "kinds:shunt",
          formula: "\\dfrac{V_{NL} - V_{FL}}{V_{FL}} \\times 100",
        },
        {
          say: "A series field adds flux when the load grows. Over compounded, the voltage even rises. Then the regulation is negative.",
          cue: "kinds:over",
        },
        {
          say: "When one machine is too small, or has to rest, others run beside it. They need the same voltage, and plus on plus.",
          cue: "pair",
          formula: "",
        },
      ],
      stop: {
        question:
          "240 V without a load, 220 V at full load. What is the regulation?",
        choices: ["8.3%", "9.1%", "20%", "−9.1%"],
        answer: 1,
        because:
          "$(240 - 220)/220 = 9.1$%. Divide by the full load voltage. With 240 you would get 8.3%.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the curve first, and name its three parts.",
          cue: "write:1",
        },
        {
          say: "For the build up, draw the field line and the steps, and tell the story from the residual magnetism up.",
          cue: "write:3",
        },
        {
          say: "Then give the reasons why it can fail.",
          cue: "write:4",
        },
        {
          say: "For a loaded generator, write the three reasons for the lower voltage.",
          cue: "write:5",
        },
        {
          say: "With a long cable, first add its voltage drop, for both wires. Then work out the regulation.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const full = rand.of([200, 220, 250]);
    const drop = rand.of([10, 15, 20, 30]);
    const amps = rand.of([50, 100, 150]);
    const metres = rand.of([200, 300, 400]);
    const cable = (2 * metres * 0.2) / 1000;
    const field = rand.of([110, 220]);
    const ra = rand.of([0.1, 0.2, 0.25]);
    const load = rand.of([48, 58, 78]);
    const ia = load + 220 / field;
    const volts = rand.of([90, 120, 150]);
    const speed = rand.of([500, 750]);
    return [
      order(
        rand,
        "How does a shunt generator build up its voltage?",
        [
          "Residual magnetism gives a few volts",
          "They push a small current through the field",
          "The flux grows, and so does the voltage",
          "The field current grows again",
          "The field line meets the curve, and it stops",
        ],
        "Each step feeds the next one, until the iron saturates and the curve meets the line.",
      ),
      number(
        `The straight part of the curve gives ${volts} V at 0.5 A, at 1000 rpm. How big is the critical resistance at ${speed} rpm?`,
        (volts / 0.5) * (speed / 1000),
        "Ω",
        `At 1000 rpm the slope is $${volts}/0.5 = ${volts * 2}$ Ω. The voltage goes with the speed, so at ${speed} rpm it is $${volts * 2} \\times ${speed / 1000} = ${volts * 2 * (speed / 1000)}$ Ω.`,
      ),
      number(
        `A shunt generator gives ${load} A at 220 V. Its field has ${field} Ω and its armature ${ra} Ω. How big is its EMF?`,
        220 + ia * ra,
        "V",
        `The armature also feeds the field: $I_a = ${load} + 220/${field} = ${ia}$ A. So $E = 220 + ${ia} \\times ${ra} = ${tidy(220 + ia * ra, 2)}$ V.`,
        0.4,
      ),
      number(
        `A load needs 220 V and ${amps} A. It is ${metres} m from the generator, and each wire has 0.2 Ω per km. Which voltage does the generator need?`,
        220 + amps * cable,
        "V",
        `Two wires: $2 \\times ${metres / 1000} \\times 0.2 = ${tidy(cable, 3)}$ Ω. They take $${amps} \\times ${tidy(cable, 3)} = ${tidy(amps * cable)}$ V, so $${tidy(220 + amps * cable)}$ V.`,
        0.4,
      ),
      number(
        `A generator gives ${full + drop} V without a load and ${full} V at full load. What is its regulation, in percent?`,
        (100 * drop) / full,
        "%",
        `$${drop}/${full} \\times 100 = ${tidy((100 * drop) / full, 2)}$%.`,
      ),
      choice(
        rand,
        "You keep lowering the load resistance of a shunt generator. Why does its current fall in the end?",
        [
          "The voltage falls faster than the resistance",
          "The armature turns slower under a big load",
          "The iron saturates and holds the current",
          "The field current gets too big for the coil",
        ],
        "The field lives from the same voltage. When it breaks down, only the residual EMF is left to drive the current.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Explain with a sketch how the voltage of a self excited shunt generator builds up. What is the critical resistance, and when does the build up fail?",
      guide: [
        [
          1,
          "Sketch: magnetization curve, field line through the origin, steps between them",
        ],
        [
          1,
          "Residual flux gives a small EMF. It drives a field current, which gives more flux and more EMF. It stops where $E = I_fR_f$ meets the curve",
        ],
        [
          1,
          "Critical resistance: the field line that lies along the straight part of the curve. Above it there is no build up",
        ],
        [
          1,
          "It fails without residual magnetism, with a reversed field, with $R_f$ above $R_c$, or below the critical speed",
        ],
      ],
      figure: { label: "The steps of the build up.", draw: build },
    }),
    (rand) => {
      const amps = rand.of([120, 160, 180]);
      const metres = rand.of([500, 600]);
      const ohms = (2 * metres * 0.12) / 1000;
      const drop = amps * ohms;
      return {
        ask: `A workshop needs 230 V and ${amps} A. It is ${metres} m from the generator. Each wire of the cable has 0.12 Ω per km. Which terminal voltage does the generator need, with this current and with no current? What is its regulation, if the voltage at the workshop always stays at 230 V?`,
        guide: [
          [
            1,
            `Both wires: $2 \\times ${metres / 1000} \\times 0.12 = ${tidy(ohms, 3)}$ Ω`,
          ],
          [
            1,
            `With current: $230 + ${amps} \\times ${tidy(ohms, 3)} = ${tidy(230 + drop)}$ V. Without: 230 V`,
          ],
          [
            1,
            `Regulation: $(230 - ${tidy(230 + drop)})/${tidy(230 + drop)} \\times 100 = ${tidy((-100 * drop) / (230 + drop), 2)}$%`,
          ],
          [1, "It is negative, so the generator has to be over compounded"],
        ],
      };
    },
  ],
  past: {
    test: [
      "ebce969a-0824-4a6b-af2c-8c37629a9bc4",
      "44eee84e-c06e-4392-b168-a3eb9818a81d",
      "eb0fb225-2a2d-420a-8a6f-4f460eb706c9",
    ],
    final: [
      "fecc04e7-a3dc-4711-a438-8b90aab11bd6",
      "c37a3c3d-d59c-4d39-8ee8-e123f752ba5e",
      "3a3e38eb-fb44-43f0-bae6-cf6f486fd96f",
      "3dba7c13-67ad-4fe0-ac09-c3634f65bf5a",
      "2e6bead5-887e-433b-a993-50a1e8d066b9",
      "5239f0b5-ae26-4fcf-98cc-49dee602fff5",
    ],
  },
};
export default lesson;
