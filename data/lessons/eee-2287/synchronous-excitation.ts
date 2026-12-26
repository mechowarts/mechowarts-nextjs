import {
  arrow,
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
  type Graph,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { arc, inStep, tidy } from "./parts";

/**
 * V along the axis, E behind it, the drop from E to V, and the current. The
 * part of E across V stays the same, because the load does.
 */
const phasors = (along: number, part: string, across = 100): Draw => {
  const [x, y] = [90, 190];
  const [ex, ey] = [x + along, y + across];
  const [ix, iy] = [x + 1.2 * across, y - 1.2 * (along - 300)];
  const look = { part, only: true };
  return [
    arrow(x, y, ex, ey, { ...look, tone: "action" }),
    text(ex + 26, ey + 18, "E", { ...look, tone: "action" }),
    line(ex, ey, x + 300, y, { ...look, dashed: true }),
    arrow(x, y, ix, iy, look),
    text(ix + 24, iy + (along > 290 ? -12 : 14), "I", look),
  ];
};
const supply = [
  arrow(90, 190, 390, 190, { part: "supply" }),
  text(414, 172, "V", { part: "supply" }),
];

const curve: Graph = {
  at: [90, 50, 530, 300],
  x: [80, 420],
  y: [0, 24],
  curves: [
    {
      f: (back) => inStep(back, 6).amps,
      from: 95,
      to: 420,
      part: "low",
      tone: "action",
    },
    {
      f: (back) => inStep(back, 10).amps,
      from: 148,
      to: 420,
      part: "high",
    },
  ],
};
const [lowX, lowY] = placeIn(curve)(246, inStep(246, 6).amps);
const [highX, highY] = placeIn(curve)(272, inStep(272, 10).amps);

const power: Graph = {
  at: [80, 50, 540, 300],
  x: [0, 180],
  y: [0, 1.15],
  curves: [{ f: (d) => Math.sin((d * Math.PI) / 180), part: "curve" }],
};
const working = placeIn(power)(30, 0.5);
const highest = placeIn(power)(90, 1);

const lesson: Lesson = {
  id: "synchronous-excitation",
  course: "EEE 2287",
  title: "Synchronous motor: excitation and V curves",
  topics: [
    "Synchronous motor types and operation",
    "Equivalent circuit and method of synchronization",
  ],
  asked:
    "In five of the eight finals, for 3 to 4 marks a part: the circuit with its power, the motor on load, the three kinds of excitation, the V curves, and a problem with a leading power factor.",
  recap: "write",
  stages: {
    circuit: {
      label:
        "The supply V feeds a resistance R a, the synchronous reactance X s, and the back voltage E of the rotor.",
      draw: [
        circle(100, 230, 44, "V", { part: "supply" }),
        path("M100 186V90H150", { part: "supply" }),
        resistor(150, 90, 150, "R_a", { part: "drop" }),
        coil(310, 90, 170, "", { part: "drop" }),
        text(395, 44, "X_s", { part: "drop" }),
        line(300, 90, 310, 90, { part: "drop" }),
        path("M480 90H580V186M580 274V370H100V274", { part: "back" }),
        circle(580, 230, 44, "E", { part: "back", tone: "action" }),
        arrow(500, 64, 560, 64),
        text(530, 36, "I"),
      ],
    },
    load: {
      label:
        "The voltage V points to the right. The back voltage E falls back from a small angle to a bigger one on a circle, and the drop from E to V gets longer.",
      draw: [
        arrow(90, 110, 490, 110, { part: "supply" }),
        text(516, 110, "V", { part: "supply" }),
        arrow(90, 110, 476, 213, { part: "small" }),
        line(476, 213, 490, 110, { part: "drop", dashed: true }),
        text(504, 224, "E_1", { part: "small" }),
        arrow(90, 110, 397, 367, { part: "big", tone: "action" }),
        line(397, 367, 490, 110, {
          part: "drop",
          tone: "action",
          dashed: true,
        }),
        text(424, 388, "E_2", { part: "big", tone: "action" }),
        arc(90, 110, 120, 0, -40, { part: "angle", tone: "action" }),
        text(226, 184, "δ", { part: "angle", tone: "action" }),
        text(550, 330, "drop IX_s", { part: "drop", tone: "action" }),
      ],
    },
    power: {
      label:
        "Power against the load angle: half a sine wave with its top at ninety degrees. The motor works at about thirty degrees.",
      draw: [
        graph(power),
        text(100, 20, "P", { at: "start" }),
        dot(working[0], working[1], { part: "work", tone: "action" }),
        text(working[0] + 22, working[1] + 14, "runs here", {
          part: "work",
          tone: "action",
          at: "start",
        }),
        dot(highest[0], highest[1], { part: "top", tone: "action" }),
        text(highest[0], highest[1] - 32, "pull-out", {
          part: "top",
          tone: "action",
        }),
        line(highest[0], 350, highest[0], highest[1], {
          part: "top",
          dashed: true,
        }),
        text(highest[0], 384, "δ = 90°", { part: "top" }),
      ],
    },
    field: {
      label:
        "V points to the right, E is below it and I is the current. With a weak field E is short and the current lags. With a strong field E is long and the current leads.",
      draw: [
        supply,
        phasors(180, "under"),
        text(560, 60, "I lags", { part: "under", only: true }),
        phasors(283, "normal"),
        text(560, 60, "I ≈ in phase", { part: "normal", only: true }),
        phasors(420, "over"),
        text(560, 60, "I leads", { part: "over", only: true }),
      ],
    },
    vcurve: {
      label:
        "Current against field current for two loads. Both curves look like a V. A dashed line joins their lowest points, where the power factor is one.",
      draw: [
        graph(curve),
        text(110, 20, "I_a", { at: "start" }),
        text(590, 384, "I_f"),
        line(lowX - 12, 350, lowX, lowY, { part: "unity", dashed: true }),
        line(lowX, lowY, highX, highY, { part: "unity", dashed: true }),
        line(highX, highY, highX + 28, highY - 74, {
          part: "unity",
          dashed: true,
        }),
        dot(lowX, lowY, { part: "unity", tone: "action" }),
        dot(highX, highY, { part: "unity", tone: "action" }),
        text(highX + 66, highY - 98, "PF = 1", { part: "unity" }),
        text(200, 384, "lagging", { part: "lag" }),
        text(450, 384, "leading", { part: "lead" }),
        text(244, 64, "more load", { part: "high", at: "start" }),
        text(600, 250, "less", { part: "low", tone: "action", at: "end" }),
      ],
    },
    sum: {
      steps: [
        "$V = 400/\\sqrt 3 = 231$ V per phase",
        "$I = 50(0.8 + j0.6) = 40 + j30$ A",
        "$E = 231 - j2(40 + j30)$",
        "$E = 291 - j80$, so $302$ V",
        "$\\delta = \\tan^{-1}(80/291) = 15.4°$",
      ],
    },
    torques: {
      head: ["Torque", "What it is"],
      rows: [
        ["Starting", "At rest, from the bars"],
        ["Running", "At its rated load"],
        ["Pull-in", "Most it can catch"],
        ["Pull-out", "Most it can hold"],
      ],
    },
    write: {
      steps: [
        "$V = E + I(R_a + jX_s)$",
        "$P = (3VE/X_s)\\sin\\delta$, top at $90°$",
        "Weak field: lagging. Strong: leading",
        "V curve: $I_a$ against $I_f$, lowest at PF 1",
        "Leading: $\\vec I = I(\\cos\\phi + j\\sin\\phi)$",
      ],
    },
  },
  scenes: [
    {
      id: "circuit",
      title: "One phase on paper",
      lines: [
        {
          say: "The rotor of a synchronous motor turns, and its flux makes a back voltage in the stator. The field current sets how big it is.",
          cue: "circuit:back",
        },
        {
          say: "Between the supply and this voltage, there is a small resistance and the synchronous reactance. That is the whole circuit.",
          cue: "circuit:drop,supply,back",
          formula: "V = E + I(R_a + jX_s)",
        },
      ],
    },
    {
      id: "load",
      title: "More load",
      lines: [
        {
          say: "Keep the field current constant, and add some load. The rotor falls back a little. So the back voltage keeps its length, but it turns back too.",
          cue: "load:supply,small,big,angle",
        },
        {
          say: "Look at the gap between the two tips. It is the drop over the reactance. It gets bigger, so more current flows.",
          cue: "load:supply,small,big,drop",
          formula: "I = \\dfrac{V - E}{jX_s}",
        },
        {
          say: "Without the resistance, the power goes with the sine of this load angle.",
          cue: "power:curve,work",
          formula: "P = \\dfrac{3VE}{X_s}\\sin\\delta",
        },
        {
          say: "At ninety degrees it is at its top. One step more, and the motor falls out of step. A stronger field lifts this top.",
          cue: "power:top,curve",
          formula: "P_{max} = \\dfrac{3VE}{X_s}",
        },
      ],
      stop: {
        question:
          "A motor needs half of its highest power. What is its load angle?",
        choices: ["45°", "30°", "60°", "90°"],
        answer: 1,
        because:
          "$\\sin\\delta = 0.5$, so $\\delta = 30°$. The curve is a sine, so half the power is not at half the angle.",
      },
    },
    {
      id: "field",
      title: "More field",
      lines: [
        {
          say: "Now keep the load, and change the field current. With a weak field, the back voltage is too short. The motor takes a lagging current, to help its flux.",
          cue: "field:under,supply",
          formula: "E < V \\text{: under excited}",
        },
        {
          say: "Make them equal in length. The current is smaller, and almost in line with the voltage. This is normal excitation.",
          cue: "field:normal,supply",
          formula: "E = V \\text{: normal}",
        },
        {
          say: "Go on, to a strong field. Now the current leads the voltage. The motor acts like a capacitor for the whole factory.",
          cue: "field:over,supply",
          formula: "E > V \\text{: over excited}",
        },
        {
          say: "Draw the current against the field current. It falls, has a lowest point, and rises again: a V curve.",
          cue: "vcurve:low,lag,lead",
          formula: "I_a \\text{ against } I_f",
        },
        {
          say: "At the lowest point, the power factor is one. With more load, the curve moves up, and a little to the right.",
          cue: "vcurve:unity,low,high",
          formula: "I_a\\cos\\phi = \\text{constant}",
        },
      ],
      stop: {
        question:
          "An over excited motor runs with a leading current. You lower its field current a little. What happens to its current?",
        choices: [
          "It rises",
          "It falls",
          "It stays the same",
          "It starts to lag at once",
        ],
        answer: 1,
        because:
          "On the right side of the V, less field goes down towards the lowest point, where the power factor is one.",
      },
    },
    {
      id: "sum",
      title: "A problem",
      lines: [
        {
          say: "A star motor on four hundred volts takes fifty amperes, with a power factor of zero point eight, leading. Its reactance is two ohms.",
          cue: "sum:1",
          formula: "X_s = 2\\ \\Omega, \\quad PF = 0.8 \\text{ lead}",
        },
        {
          say: "Leading means a plus sign in the current. Forty and thirty amperes.",
          cue: "sum:2",
        },
        {
          say: "Take the drop off the voltage. And j times j is minus one, so the drop makes the back voltage longer.",
          text: "Take the drop off the voltage. And $j \\times j = -1$, so the drop makes the back voltage longer.",
          cue: "sum:3",
        },
        {
          say: "It is three hundred and two volts, more than the supply. That is right for a leading current. The load angle is about fifteen degrees.",
          cue: "sum:5",
        },
      ],
    },
    {
      id: "torques",
      title: "Four torques",
      lines: [
        {
          say: "One part asked for four torques. The pull-in torque is the most it can catch on the way into step. The pull-out torque is the most it can hold.",
          cue: "torques",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the circuit, and write its equation. For the power, find the sine of the load angle.",
          cue: "write:2",
        },
        {
          say: "For the excitation, draw three phasor diagrams with the same voltage and the same load.",
          cue: "write:3",
        },
        {
          say: "For the V curve, name the two axes. Mark lagging on the left, leading on the right, and one at the bottom.",
          cue: "write:4",
        },
        {
          say: "In a problem, work with one phase, and check the sign of the reactive current.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const v = rand.of([220, 230, 240]);
    const e = rand.of([250, 280, 300]);
    const x = rand.of([2, 3, 4]);
    const top = (3 * v * e) / x / 1000;
    const angle = rand.of([10, 15, 20, 25]);
    const p = top * Math.sin((angle * Math.PI) / 180);
    const amps = rand.of([20, 30, 40]);
    const lead = Math.hypot(v + amps * 0.6 * x, amps * 0.8 * x);
    const lag = Math.hypot(v - amps * 0.6 * x, amps * 0.8 * x);
    return [
      number(
        `A synchronous motor has ${v} V and a back voltage of ${e} V per phase, and $X_s = ${x}$ Ω. Neglect $R_a$. What is its highest power?`,
        top,
        "kW",
        `$3 \\times ${v} \\times ${e}/${x} = ${tidy(top)}$ kW, at $\\delta = 90°$.`,
      ),
      number(
        `A synchronous motor has ${v} V and a back voltage of ${e} V per phase, and $X_s = ${x}$ Ω. Neglect $R_a$. It gives ${tidy(p)} kW. How big is its load angle?`,
        angle,
        "°",
        `The most it can give is $3 \\times ${v} \\times ${e}/${x} = ${tidy(top)}$ kW. Then $\\sin\\delta = ${tidy(p)}/${tidy(top)}$, so $\\delta = ${angle}°$.`,
        3,
      ),
      sort(
        rand,
        "How does the current stand to the voltage?",
        {
          Lagging: ["Weak field, $E < V$", "Left side of the V curve"],
          Leading: ["Strong field", "Right side of the V curve"],
        },
        "Strong field, leading current. In a generator it is the other way round.",
      ),
      number(
        `A motor takes ${amps} A at 0.8 power factor, leading. It has ${v} V per phase and $X_s = ${x}$ Ω. Neglect $R_a$. Find $E$ per phase.`,
        lead,
        "V",
        `$E = ${v} - j${x}(${tidy(amps * 0.8)} + j${tidy(amps * 0.6)}) = ${tidy(v + amps * 0.6 * x)} - j${tidy(amps * 0.8 * x)}$, so ${tidy(lead)} V. With a lagging current it would be only ${tidy(lag)} V.`,
        1,
      ),
      choice(
        rand,
        "The load grows, but the field current stays the same. What happens?",
        [
          "The load angle and the current grow, the speed stays",
          "The speed falls a little, and the current grows",
          "The back voltage gets longer, the current stays",
          "The load angle gets smaller, the speed stays",
        ],
        "The field current fixes the length of $E$. Only its angle can change.",
      ),
      order(
        rand,
        "You raise the field current from a very small value. What happens, in order?",
        [
          "The current is big and lags",
          "The current gets smaller",
          "The current is smallest, at a power factor of one",
          "The current grows again and leads",
        ],
        "That is the V curve, from left to right.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Draw the equivalent circuit of a synchronous motor, and explain under, normal and over excitation with phasor diagrams for a constant load.",
      guide: [
        [
          1,
          "Circuit: $V$, then $R_a$ and $X_s$, then $E$. $V = E + I(R_a + jX_s)$",
        ],
        [1, "Under: $E < V$, the current lags and is big"],
        [1, "Normal: $E = V$, the current is almost in phase"],
        [
          1,
          "Over: $E > V$, the current leads. The load is the same, so $E\\sin\\delta$ and $I\\cos\\phi$ are the same in all three",
        ],
      ],
      figure: {
        label:
          "Over excitation: E is longer than V, and the current leads the voltage.",
        draw: [
          supply,
          arrow(90, 190, 510, 290, { tone: "action" }),
          text(536, 308, "E", { tone: "action" }),
          line(510, 290, 390, 190, { dashed: true }),
          arrow(90, 190, 210, 46),
          text(234, 34, "I"),
        ],
      },
    }),
    (rand) => {
      const volts = rand.of([400, 415, 440]);
      const amps = rand.of([60, 80, 100]);
      const x = rand.of([1.5, 2, 2.5]);
      const v = volts / Math.sqrt(3);
      const pin = (Math.sqrt(3) * volts * amps * 0.8) / 1000;
      const [re, im] = [v + 0.6 * amps * x, 0.8 * amps * x];
      const e = Math.hypot(re, im);
      const top = (3 * v * e) / x / 1000;
      return {
        ask: `A ${volts} V, star connected synchronous motor takes ${amps} A at 0.8 power factor, leading. $X_s = ${x}$ Ω per phase, and all losses are small. Find its power, its back voltage per phase, its load angle and its highest power.`,
        guide: [
          [
            1,
            `$P = \\sqrt 3 \\times ${volts} \\times ${amps} \\times 0.8 = ${tidy(pin)}$ kW`,
          ],
          [
            1.5,
            `$V = ${tidy(v)}$ V, $I = ${tidy(0.8 * amps)} + j${tidy(0.6 * amps)}$ A, $E = V - jIX_s = ${tidy(re)} - j${tidy(im)}$, so $${tidy(e)}$ V`,
          ],
          [
            0.5,
            `$\\delta = \\tan^{-1}(${tidy(im)}/${tidy(re)}) = ${tidy((Math.atan2(im, re) * 180) / Math.PI)}°$`,
          ],
          [
            1,
            `$P_{max} = 3 \\times ${tidy(v)} \\times ${tidy(e)}/${x} = ${tidy(top)}$ kW`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [],
    final: [
      "30dab3ec-1b9d-4072-8fc5-e6e8f8029b4a",
      "6474a072-d627-4a4c-807d-4dd7de41d7e6",
      "17b8b688-58c9-4e91-9f07-c56ac3413c6b",
      "43fbf530-7e6c-45c1-bdc9-fc132ba530ea",
      "08087024-33c6-4c5e-9ef0-1c9e5d76e1bc",
      "217ce340-8f9f-48c0-af2d-41d07ec15708",
    ],
  },
};
export default lesson;
