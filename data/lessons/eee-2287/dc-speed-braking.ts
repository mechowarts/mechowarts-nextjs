import {
  arrow,
  circle,
  coil,
  dot,
  graph,
  line,
  path,
  resistor,
  source,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const plot = [80, 50, 540, 300] as [number, number, number, number];

/** What the armature is connected to while it brakes. */
function brake(kind: "dynamic" | "regenerative" | "plugging"): Draw {
  const push = { part: "flow", moves: true, only: true } as const;
  return [
    line(500, 90, 500, 160, { part: "arm" }),
    circle(500, 210, 50, "E_b", { part: "arm" }),
    line(500, 260, 500, 330, { part: "arm" }),
    text(576, 170, "+", { part: "arm" }),
    text(576, 250, "−", { part: "arm" }),
    kind === "dynamic"
      ? [
          line(300, 90, 500, 90, { part: "arm" }),
          line(300, 330, 500, 330, { part: "arm" }),
          resistor(300, 90, 240, "R", {
            down: true,
            other: true,
            part: "load",
            tone: "action",
          }),
          source(100, 90, 240, "V", { down: true, part: "supply" }),
          line(100, 90, 180, 90, { part: "supply" }),
          line(180, 90, 226, 60, { part: "supply" }),
          dot(240, 90, { part: "supply" }),
          line(100, 330, 180, 330, { part: "supply" }),
          line(180, 330, 226, 300, { part: "supply" }),
          dot(240, 330, { part: "supply" }),
          path("M500 158V90H300V330H500V262", push),
        ]
      : [
          source(140, 90, 240, "V", { down: true, part: "supply" }),
          text(84, 170, kind === "plugging" ? "−" : "+", {
            part: "supply",
            tone: "action",
          }),
          text(84, 250, kind === "plugging" ? "+" : "−", {
            part: "supply",
            tone: "action",
          }),
          kind === "plugging"
            ? resistor(140, 90, 360, "R", { part: "load", tone: "action" })
            : line(140, 90, 500, 90, { part: "supply" }),
          line(140, 330, 500, 330, { part: "supply" }),
          path("M500 158V90H140V178", push),
        ],
  ];
}

const lesson: Lesson = {
  id: "dc-speed-braking",
  course: "EEE 2287",
  title: "DC motor: speed control and braking",
  topics: ["Drives for DC brushed motors"],
  asked:
    "The finals of six years asked speed control, the Ward Leonard system or the three brakes, mostly for 4 marks and always in words.",
  recap: "write",
  stages: {
    knobs: {
      label:
        "A motor with two knobs. One is the voltage of the armature, the other a resistance in the field circuit.",
      draw: [
        source(80, 90, 240, "V", { down: true, part: "volts" }),
        arrow(36, 256, 124, 164, { part: "volts", tone: "action" }),
        line(80, 90, 270, 90, { part: "volts" }),
        line(80, 330, 270, 330, { part: "volts" }),
        resistor(270, 90, 130, "R_a", { down: true, part: "arm" }),
        circle(270, 268, 44, "E_b", { part: "arm" }),
        line(270, 220, 270, 224, { part: "arm" }),
        line(270, 312, 270, 330, { part: "arm" }),
        coil(460, 90, 240, "field", { down: true, part: "field" }),
        line(460, 90, 480, 90, { part: "field" }),
        resistor(480, 90, 110, "", { part: "field" }),
        arrow(500, 126, 572, 50, { part: "field", tone: "action" }),
        line(460, 330, 630, 330, { part: "field" }),
        line(590, 90, 630, 90, { part: "field" }),
        dot(630, 90, { part: "field" }),
        dot(630, 330, { part: "field" }),
        text(620, 210, "V_f", { part: "field" }),
      ],
    },
    volts: {
      label:
        "Speed against torque for three armature voltages. The lines are parallel. The lower the voltage, the lower the line.",
      draw: [
        graph({
          at: plot,
          x: [0, 10],
          y: [0, 10],
          xName: "torque",
          yName: "speed",
          curves: [8.4, 5.8, 3.2].map((high, i) => ({
            f: (x: number) => high - 0.1 * x,
            part: i ? "low" : "full",
            tone: i ? ("action" as const) : undefined,
            to: 9.6,
          })),
        }),
        text(500, 82, "full V", { part: "full" }),
        text(500, 160, "less", { part: "low", tone: "action" }),
        text(500, 240, "still less", { part: "low", tone: "action" }),
      ],
    },
    range: {
      label:
        "Limits against speed. Up to the base speed the torque is constant. Above it the power is constant and the torque falls.",
      draw: [
        graph({
          at: plot,
          x: [0, 2.1],
          y: [0, 1.25],
          xName: "speed",
          curves: [
            { f: () => 1, to: 1, part: "torque below", tone: "action" },
            { f: (x) => 1 / x, from: 1, part: "torque above", tone: "action" },
            { f: (x) => x, to: 1, part: "power", dashed: true },
            { f: () => 1, from: 1, part: "power", dashed: true },
          ],
        }),
        line(337, 80, 337, 350, { part: "base", dashed: true }),
        text(337, 382, "base", { part: "base" }),
        text(200, 82, "torque", { part: "torque", tone: "action" }),
        text(500, 82, "power", { part: "power" }),
        text(200, 316, "change V", { part: "below" }),
        text(480, 316, "weaken field", { part: "above" }),
      ],
    },
    resist: {
      label:
        "Speed against torque with more and more resistance in the armature circuit. All lines start at the same speed and get steeper.",
      draw: [
        graph({
          at: plot,
          x: [0, 10],
          y: [0, 10],
          xName: "torque",
          yName: "speed",
          curves: [0.1, 0.4, 0.75].map((slope, i) => ({
            f: (x: number) => 8.4 - slope * x,
            part: i ? "more" : "none",
            tone: i ? ("action" as const) : undefined,
            to: 9.6,
          })),
        }),
        text(520, 82, "no R", { part: "none" }),
        text(570, 162, "some R", { part: "more", tone: "action" }),
        text(400, 296, "more R", { part: "more", tone: "action" }),
      ],
    },
    ward: {
      label:
        "The Ward Leonard system. An AC motor turns a DC generator, and the generator feeds the armature of the main motor. A small resistance sets the field of the generator.",
      draw: [
        circle(80, 160, 62, ["AC", "motor"], { part: "drive" }),
        line(142, 153, 218, 153, { part: "drive" }),
        line(142, 167, 218, 167, { part: "drive" }),
        circle(280, 160, 62, "G", { part: "gen" }),
        path("M325 118H515M325 202H515", { part: "wires" }),
        circle(560, 160, 62, "M", { part: "motor" }),
        coil(215, 290, 130, "", { part: "knob" }),
        resistor(345, 290, 110, "", { part: "knob", tone: "action" }),
        arrow(364, 330, 440, 246, { part: "knob", tone: "action" }),
        text(300, 344, "field of G", { part: "knob", tone: "action" }),
        coil(500, 290, 130, "", { part: "motor" }),
        text(565, 344, "field of M", { part: "motor" }),
        text(420, 84, "0 to V", { part: "wires" }),
        path("M328 118H512", { part: "flow", moves: true, only: true }),
      ],
    },
    chopper: {
      label:
        "The voltage of a chopper. It is switched on and off quickly, and its mean value is the share of the on time.",
      draw: [
        graph({
          at: plot,
          x: [0, 10],
          y: [0, 10],
          xName: "time",
          yName: "voltage",
          yMarks: [[8, "V_s"]],
        }),
        path(
          "M80 110H161.6V350H216V110H297.6V350H352V110H433.6V350H488V110H569.6V350H610",
          { part: "pulses" },
        ),
        path("M80 206H610", { part: "mean", tone: "action", dashed: true }),
        text(632, 176, "mean", { part: "mean", tone: "action" }),
      ],
    },
    dynamic: {
      label:
        "Dynamic braking. The armature is taken off the supply and connected to a resistance R.",
      draw: brake("dynamic"),
    },
    regenerative: {
      label:
        "Regenerative braking. The back EMF is higher than the supply, and the current flows back into the supply.",
      draw: brake("regenerative"),
    },
    plugging: {
      label:
        "Plugging. The supply is turned around, so it pushes in the same direction as the back EMF. A resistance R holds the current.",
      draw: brake("plugging"),
    },
    stops: {
      label:
        "Speed against time for two brakes. Dynamic braking gets weaker as the motor slows down. Plugging is faster and goes through zero.",
      draw: [
        graph({
          at: plot,
          x: [0, 10],
          y: [-3, 9],
          xName: "time",
          yName: "speed",
          curves: [
            { f: (x) => 8 * Math.exp(-x / 3), part: "dynamic", to: 9.6 },
            {
              f: (x) => 17 * Math.exp(-x / 3.2) - 9,
              part: "plugging",
              tone: "action",
              to: 3.3,
            },
          ],
        }),
        text(400, 178, "dynamic", { part: "dynamic" }),
        text(280, 330, "plugging", {
          part: "plugging",
          tone: "action",
          at: "start",
        }),
        dot(190, 275, { part: "zero", tone: "action" }),
        text(126, 312, "off!", { part: "zero", tone: "action" }),
      ],
    },
    write: {
      head: ["", "How", "Result"],
      rows: [
        ["Below base", "Less $V$", "Full torque"],
        ["Above base", "Weak field", "Less torque"],
        ["Below base", "Series $R$", "Heat"],
        ["Dynamic", "Onto $R$", "Heat"],
        ["Regenerative", "$E_b > V$", "Saves"],
        ["Plugging", "$V + E_b$", "Strongest"],
      ],
    },
  },
  scenes: [
    {
      id: "knobs",
      title: "Two knobs for the speed",
      lines: [
        {
          say: "The speed of a DC motor is its back EMF over its flux. So you have two knobs: the armature voltage, and the field.",
          cue: "knobs:volts,field",
          formula: "N \\propto \\dfrac{V - I_aR_a}{\\Phi}",
        },
        {
          say: "Lower the armature voltage, and the motor turns slower. The flux is still full, so it can still give its full torque.",
          cue: "volts",
        },
        {
          say: "This works from zero up to the rated voltage. The speed that you reach there is the base speed.",
          cue: "range:below,base",
        },
        {
          say: "To go faster, put a resistance into the field circuit. Now there is less flux, so the motor must turn faster for the same back EMF.",
          cue: "knobs:field",
        },
        {
          say: "But less flux also means less torque. And with too little flux, the brushes spark and the speed gets unstable. This is field weakening.",
          cue: "range:above,power,base",
          formula: "T \\propto \\Phi I_a",
        },
      ],
      stop: {
        question:
          "A motor has a base speed of 1000 rpm at its rated voltage. How do you reach 1500 rpm?",
        choices: [
          "Raise the armature voltage by half",
          "Make the field weaker",
          "Put a resistance in the armature circuit",
          "Make the field stronger",
        ],
        answer: 1,
        because:
          "The voltage is already at its limit. A resistance in the armature circuit and a stronger field both make the motor slower.",
      },
    },
    {
      id: "supply",
      title: "Where the voltage comes from",
      lines: [
        {
          say: "How do you get a lower voltage? The cheap way is a resistance in series with the armature. But it wastes power, and the speed drops with the load.",
          cue: "resist",
        },
        {
          say: "The Ward Leonard system makes the voltage itself. An AC motor turns a generator, and the generator feeds the main motor.",
          cue: "ward:drive,gen,wires,motor,flow",
        },
        {
          say: "The small field current of the generator sets the voltage. So the speed goes smoothly from zero to full, in both directions.",
          cue: "ward:knob,gen,wires",
        },
        {
          say: "It can also brake, and send energy back. But three big machines are expensive, need space, and each one has losses.",
          cue: "ward",
        },
        {
          say: "Today a rectifier or a chopper does this work. It switches the voltage on and off quickly, and the motor feels only the mean.",
          cue: "chopper",
          formula: "V_a = DV_s, \\quad D = \\dfrac{t_{on}}{T}",
        },
      ],
    },
    {
      id: "brakes",
      title: "Three electric brakes",
      lines: [
        {
          say: "Now stop it. For dynamic braking, take the armature off the line, and put it on a resistance. The field stays on.",
          cue: "dynamic:load,arm",
        },
        {
          say: "The turning motor is now a generator. Its energy becomes heat in the resistance. But a slow motor makes little voltage, so the brake gets weak.",
          cue: "dynamic:flow,load,arm",
        },
        {
          say: "In regenerative braking, the back EMF is higher than the supply, as in a train that rolls downhill. The energy goes back to the line.",
          cue: "regenerative:flow,arm,supply",
          formula: "E_b > V",
        },
        {
          say: "For plugging, swap the two wires of the armature. Now the supply and the back EMF push the same way, so you need a resistance.",
          cue: "plugging:supply,arm,load,flow",
          formula: "I_a = \\dfrac{V + E_b}{R_a + R}",
        },
        {
          say: "It is the strongest brake. But switch it off at zero speed, or the motor runs backwards.",
          cue: "stops:plugging,zero",
        },
        {
          say: "By the way, that is how you reverse a DC motor. Turn round the armature current or the field, but never both.",
          cue: "plugging:supply,arm",
          formula: "T \\propto \\Phi I_a",
        },
      ],
      stop: {
        question:
          "A train rolls down a long hill at a steady speed. Which brake wastes the least energy?",
        choices: ["Plugging", "Regenerative", "Dynamic", "All waste the same"],
        answer: 1,
        because:
          "Only regenerative braking gives the energy back to the line. The other two turn it into heat, and plugging even takes more from the line.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Start with the speed equation. Then explain each knob, and say on which side of the base speed it works.",
          cue: "write:2",
        },
        {
          say: "Mention the series resistance, and why nobody likes it.",
          cue: "write:3",
        },
        {
          say: "For each brake, draw its small circuit, and say where the energy goes.",
          cue: "write:5",
        },
        {
          say: "For plugging, add the resistance, and the switch that opens at zero speed.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const amps = rand.of([20, 40]);
    const ra = rand.of([0.25, 0.5]);
    const eb = 240 - amps * ra;
    const lower = rand.of([120, 160, 180]);
    const rpm = (1000 * (lower - amps * ra)) / eb;
    const flux = rand.of([0.8, 0.75, 0.6]);
    const limit = rand.of([60, 80, 100]);
    const duty = rand.of([0.3, 0.4, 0.6, 0.75]);
    return [
      number(
        `A motor turns at 1000 rpm with 240 V on its armature. It takes ${amps} A through ${ra} Ω. Its field stays the same. How fast is it with ${lower} V and the same current?`,
        rpm,
        "rpm",
        `$E_b$ falls from ${eb} V to $${lower} - ${amps * ra} = ${lower - amps * ra}$ V. So $N = 1000 \\times ${lower - amps * ra}/${eb} = ${tidy(rpm, 0)}$ rpm.`,
      ),
      number(
        `Back at 240 V, the flux of a motor is brought down to ${flux} of its value. Its back EMF stays about the same. It turned at 1200 rpm. How fast is it now?`,
        1200 / flux,
        "rpm",
        `$N \\propto E_b/\\Phi$, so $1200/${flux} = ${tidy(1200 / flux, 0)}$ rpm. For the same torque it now takes $1/${flux}$ times the current.`,
      ),
      sort(
        rand,
        "Which speeds can each method reach?",
        {
          "Below base speed": [
            "Less armature voltage",
            "Resistance in the armature circuit",
          ],
          "Above base speed": ["Less field current"],
        },
        "The voltage may not go above its rated value. So only a weaker field makes the motor faster than its base speed.",
      ),
      number(
        `A motor runs with a back EMF of 230 V on a 240 V line. You plug it. The current may not go above ${limit} A. How big must the whole resistance of the armature circuit be?`,
        470 / limit,
        "Ω",
        `Supply and back EMF push the same way: $(240 + 230)/${limit} = ${tidy(470 / limit, 2)}$ Ω. That is twice as much as at a start.`,
      ),
      number(
        `A chopper runs from 300 V. It is on for ${duty * 100}% of the time. How big is the mean voltage of the motor?`,
        300 * duty,
        "V",
        `$V_a = DV_s = ${duty} \\times 300 = ${tidy(300 * duty)}$ V.`,
      ),
      choice(
        rand,
        "You swap both wires of a DC shunt motor at the supply. What happens?",
        [
          "It turns the same way as before",
          "It turns the other way round",
          "It stops, because the fluxes cancel",
          "It turns faster, because the current doubles",
        ],
        "Both the field and the armature current turn round, and $T \\propto \\Phi I_a$ keeps its sign. Swap only one of them.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "How can a DC shunt motor run below and above its base speed? Explain both methods with the speed equation, and give one limit of each.",
      guide: [
        [
          1,
          "$N \\propto (V - I_aR_a)/\\Phi$, so the voltage or the flux sets the speed",
        ],
        [
          1.5,
          "Below base: less armature voltage with full flux. The full torque is still there. Limit: the voltage can't go above its rated value, and a source that can be set is needed",
        ],
        [
          1.5,
          "Above base: a resistance in the field circuit. Less flux, more speed. Limit: less torque, sparks at the brushes, and an unstable speed when the field is very weak",
        ],
      ],
    }),
    () => ({
      ask: "Describe dynamic braking, regenerative braking and plugging of a DC motor. Where does the energy go in each case?",
      guide: [
        [
          1,
          "Dynamic: the armature goes from the line onto a resistance, the field stays on. The energy becomes heat there",
        ],
        [
          1,
          "Regenerative: $E_b > V$, so the current turns round. The energy goes back to the line. The motor has to be driven faster than its no load speed",
        ],
        [
          1,
          "Plugging: the armature wires are swapped. $V + E_b$ drives the current, so a resistance is needed. Energy of the load and of the line becomes heat",
        ],
        [
          1,
          "Plugging must be switched off at zero speed. Dynamic braking gets weak at low speed, regenerative braking can't stop the motor",
        ],
      ],
      figure: {
        label: "Dynamic braking: the armature on a resistance.",
        draw: brake("dynamic"),
      },
    }),
  ],
  past: {
    test: [],
    final: [
      "aca90104-0f7a-4488-b9ab-91aad9c77000",
      "6de06548-c56b-4b4b-a133-8825a2871235",
      "ebeb318a-d3f6-4121-8acd-f3fd4f911fe9",
      "a1954d02-dd39-4d86-bf07-eda7dec379e0",
      "47943dc3-4097-41d8-990e-1231188363ca",
      "436de090-89d9-434a-b61c-bc35786ee15d",
    ],
  },
};
export default lesson;
