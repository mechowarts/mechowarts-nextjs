import {
  arrow,
  box,
  coil,
  dot,
  graph,
  line,
  path,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { pull, tidy } from "./parts";

/** The three coils of a motor, joined in star or in delta below. */
const coils: Draw = [
  [150, 320, 490].map((x, i) => [
    dot(x, 40, { part: "lines" }),
    text(x + 24, 40, `L_${i + 1}`, { part: "lines", at: "start" }),
    line(x, 40, x, 120, { part: "lines" }),
    coil(x, 120, 140, "", { down: true, part: "coils" }),
    line(x, 260, x, 290, { part: "coils" }),
  ]),
  path("M150 290V360H490V290M320 290V360", {
    part: "star",
    tone: "action",
    only: true,
  }),
  text(320, 390, "star", { part: "star", tone: "action", only: true }),
  path("M150 290L238 290L238 92H320M320 290L408 290L408 92H490", {
    part: "delta",
    tone: "action",
    only: true,
  }),
  path("M490 290V350H60V92H150", { part: "delta", tone: "action", only: true }),
  text(320, 390, "delta", { part: "delta", tone: "action", only: true }),
  text(520, 190, "V/√3 each", {
    part: "star",
    tone: "action",
    only: true,
    at: "start",
  }),
  text(520, 190, "V each", {
    part: "delta",
    tone: "action",
    only: true,
    at: "start",
  }),
];

/** Torque from turning backwards, over standstill, to faster than the field. */
const plane = (x: number) => {
  const slip = 1 - x;
  return slip >= 0 ? pull(slip, 0.25) : -pull(-slip, 0.25);
};

const lesson: Lesson = {
  id: "induction-starting-speed",
  course: "EEE 2287",
  title: "Three phase induction motor: starting, speed and braking",
  topics: [
    "Starting",
    "Braking and speed control of single and 3 phase induction motor",
    "Linear induction motor",
  ],
  asked:
    "Asked now and then in finals, for 2 to 4 marks: the star delta starter, plugging, the induction generator and the linear motor. One class test gave 10 marks for a speed problem.",
  recap: "write",
  stages: {
    bars: {
      label:
        "Bars for line current and starting torque. In delta the current is six times full load. In star both are one third as high.",
      draw: [
        line(60, 340, 640, 340),
        path("M110 340V70H180V340z", { part: "direct" }),
        path("M200 340V250H270V340z", {
          part: "third",
          tone: "action",
          fill: true,
        }),
        path("M410 340V190H480V340z", { part: "direct" }),
        path("M500 340V290H570V340z", {
          part: "third",
          tone: "action",
          fill: true,
        }),
        text(145, 42, "6 I", { part: "direct" }),
        text(235, 222, "2 I", { part: "third", tone: "action" }),
        text(445, 162, "T", { part: "direct" }),
        text(535, 262, "T/3", { part: "third", tone: "action" }),
        text(190, 376, "line current"),
        text(490, 376, "torque"),
      ],
    },
    coils: {
      label:
        "Three coils of a motor. In star their lower ends are joined. In delta each lower end goes to the next line.",
      draw: coils,
    },
    ways: {
      head: ["Start", "Current", "Torque"],
      rows: [
        ["Direct", "High", "Full"],
        ["Star delta", "1/3", "1/3"],
        ["Autotransformer", "Lower", "Lower"],
        ["Rotor rheostat", "Lower", "Higher"],
      ],
    },
    vf: {
      label:
        "Torque against speed for three frequencies. The whole curve moves to lower speeds and keeps its height. The load line meets each one.",
      draw: [
        graph({
          at: [80, 50, 540, 300],
          x: [0, 1.05],
          y: [0, 1.15],
          xName: "speed",
          curves: [
            ...[1, 0.7, 0.4].map((top, i) => ({
              f: (x: number) => pull(top - x, 0.12),
              from: Math.max(0, top - 0.42),
              to: top,
              part: i ? "slow" : "fast",
              tone: i ? ("action" as const) : undefined,
            })),
            { f: () => 0.5, part: "load", dashed: true },
          ],
        }),
        text(110, 20, "torque", { at: "start" }),
        text(530, 62, "50 Hz", { part: "fast" }),
        text(376, 62, "35 Hz", { part: "slow", tone: "action" }),
        text(222, 62, "20 Hz", { part: "slow", tone: "action" }),
      ],
    },
    speed: {
      head: ["Change", "What happens"],
      rows: [
        ["Frequency", "Any speed, best way"],
        ["Poles", "A few fixed speeds"],
        ["Voltage", "More slip, more heat"],
        ["Rotor $R$", "More slip, more heat"],
      ],
    },
    plane: {
      label:
        "Torque against speed. Left of standstill the machine brakes, up to the synchronous speed it is a motor, above it is a generator with negative torque.",
      draw: [
        graph({
          at: [40, 40, 600, 330],
          x: [-0.7, 1.7],
          y: [-1.15, 1.15],
          curves: [
            { f: plane, from: -0.7, to: 0, part: "brake", tone: "action" },
            { f: plane, from: 0, to: 1, part: "motor" },
            { f: plane, from: 1, to: 1.7, part: "gen", tone: "action" },
          ],
        }),
        text(110, 240, "brake", { part: "brake", tone: "action" }),
        text(110, 272, "s > 1", { part: "brake", tone: "action" }),
        text(340, 160, "motor", { part: "motor" }),
        text(550, 130, "generator", { part: "gen", tone: "action" }),
        text(550, 162, "s < 0", { part: "gen", tone: "action" }),
        line(465, 190, 465, 220, { part: "motor gen" }),
        text(444, 246, "N_s", { part: "motor gen", at: "end" }),
      ],
    },
    linear: {
      label:
        "A linear motor. The stator is flat, with north and south poles in a row that run to the right over a metal plate. From one pole to the next is one pole pitch.",
      draw: [
        (["N", "S", "N", "S"] as const).map((name, i) =>
          box(50 + i * 145, 110, 145, 90, name, { part: "poles" }),
        ),
        arrow(240, 60, 440, 60, { part: "field", tone: "action" }),
        text(340, 26, "field", { part: "field", tone: "action" }),
        path("M50 230H630V262H50z", { part: "plate" }),
        text(450, 300, "metal plate", { part: "plate" }),
        path("M122 200V360M267 200V360", { part: "pitch", dashed: true }),
        arrow(195, 350, 126, 350, { part: "pitch", tone: "action" }),
        arrow(195, 350, 263, 350, { part: "pitch", tone: "action" }),
        text(195, 386, "τ", { part: "pitch", tone: "action" }),
        path("M54 245H630", { part: "field", moves: true, only: true }),
      ],
    },
    write: {
      steps: [
        "Direct start: 5 to 7 times full current",
        "Star start: $I$ and $T$ are only $\\frac13$",
        "Speed: $f$ with $V/f$, poles or slip",
        "Plugging: swap two wires, $s \\approx 2$",
        "Generator: $N > N_s$, so $s < 0$",
        "Linear motor: $v_s = 2\\tau f$",
      ],
    },
  },
  scenes: [
    {
      id: "start",
      title: "The start",
      lines: [
        {
          say: "At standstill, an induction motor is like a transformer with a shorted second coil. Straight on the line, it takes five to seven times its full current.",
          cue: "bars:direct",
        },
        {
          say: "A small motor may do that. But a big one would pull down the voltage of the whole line. So give it less voltage at the start.",
          cue: "bars:direct",
        },
        {
          say: "The star delta starter needs only a switch. For the start it joins the coils in star. Each coil then gets the line voltage over root three.",
          cue: "coils:star,coils,lines",
          formula: "V_{coil} = \\dfrac{V_L}{\\sqrt 3}",
        },
        {
          say: "Near full speed, it changes over to delta. Now each coil gets the full voltage, and the motor can carry its load.",
          cue: "coils:delta,coils,lines",
          formula: "V_{coil} = V_L",
        },
        {
          say: "In star, the line current is only one third. But so is the torque. So it is good for a light start, like a fan or an empty machine.",
          cue: "bars:third,direct",
          formula:
            "I_Y = \\dfrac{I_\\Delta}{3} \\qquad T_Y = \\dfrac{T_\\Delta}{3}",
        },
        {
          say: "An autotransformer also lowers the voltage. A rheostat in a slip ring rotor is the best for a heavy start: less current, and more torque.",
          cue: "ways",
          formula: "",
        },
      ],
      stop: {
        question:
          "A motor takes 180 A from the line when it starts in delta. How much does it take in star?",
        choices: ["104 A", "60 A", "180 A", "312 A"],
        answer: 1,
        because:
          "The coil gets $1/\\sqrt 3$ of the voltage, so $1/\\sqrt 3$ of the current. In delta the line carries $\\sqrt 3$ times the coil current, in star only once. Together that is one third.",
      },
    },
    {
      id: "speed",
      title: "Change the speed",
      lines: [
        {
          say: "The rotor follows the field, minus the slip. So there are three things to change: frequency, poles and slip.",
          cue: "speed",
          formula: "N = \\dfrac{120f}{P}(1 - s)",
        },
        {
          say: "An inverter changes the frequency. Change the voltage together with it, so that the flux stays the same.",
          cue: "vf",
          formula: "\\Phi \\propto \\dfrac{V}{f} = \\text{constant}",
        },
        {
          say: "What if both change on their own? For a small slip, use this rule. The load keeps its torque, so you find the new slip.",
          cue: "vf:load,slow,fast",
          formula: "T \\propto \\dfrac{sV^2}{f}",
        },
      ],
    },
    {
      id: "brake",
      title: "Brake and generator",
      lines: [
        {
          say: "Swap two of the three supply wires, and the field turns the other way. It now works against the rotor. This is plugging.",
          cue: "plane:brake",
        },
        {
          say: "The slip is almost two, and the current is very high. Cut the supply at zero speed, or the motor runs backwards.",
          cue: "plane:brake",
          formula: "s = \\dfrac{N_s + N}{N_s} \\approx 2",
        },
        {
          say: "Now drive the rotor faster than its field. The slip gets negative, and the machine is a generator. That is how many wind turbines work.",
          cue: "plane:gen",
          formula: "N > N_s, \\quad s < 0",
        },
        {
          say: "But it can't make its own flux. It takes reactive power for it from the line, or from capacitors.",
          cue: "plane:gen,motor",
          formula: "C = \\dfrac{Q_{phase}}{2\\pi fV^2}",
        },
      ],
      stop: {
        question:
          "A 4 pole, 50 Hz motor turns at 1440 rpm. You swap two wires. What is its slip at this moment?",
        choices: ["0.04", "1.96", "1", "−0.04"],
        answer: 1,
        because:
          "The field now runs at −1500 rpm: $(1500 + 1440)/1500 = 1.96$. A slip above one means that field and rotor turn against each other.",
      },
    },
    {
      id: "linear",
      title: "Rolled flat",
      lines: [
        {
          say: "Cut the motor open, and roll it out flat. The field now runs along a line. This linear motor can pull a train without any wheels that drive.",
          cue: "linear:field,poles,plate",
        },
        {
          say: "In one period, the field moves on by two poles. So its speed is two pole pitches, times the frequency.",
          cue: "linear:pitch,poles",
          formula: "v_s = 2\\tau f",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Say first why a starter is needed at all.",
          cue: "write:1",
        },
        {
          say: "For star delta, draw both connections. Then show where the one third comes from.",
          cue: "write:2",
        },
        {
          say: "For speed control, begin with the speed equation, and take its three parts one by one.",
          cue: "write:3",
        },
        {
          say: "Plugging and the generator are both about the slip. One is near two, the other is below zero.",
          cue: "write:5",
        },
        {
          say: "And for a train, use metres per second, and the pitch in metres.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const amps = rand.of([90, 120, 150, 210]);
    const f = rand.of([20, 30, 35, 40]);
    const speed = rand.of([90, 108, 144, 180]);
    const hz = rand.of([50, 80, 100]);
    const p = rand.of([4, 6]);
    const n = rand.of([0.95, 0.96, 0.97]);
    const slip = 1 + n;
    return [
      number(
        `A motor takes ${amps} A from the line if it starts in delta. How much does it take if it starts in star?`,
        amps / 3,
        "A",
        `One third: $${amps}/3 = ${tidy(amps / 3)}$ A. The starting torque is one third too.`,
      ),
      number(
        `A 400 V, 50 Hz motor runs from an inverter at ${f} Hz. Which voltage keeps its flux the same?`,
        8 * f,
        "V",
        `$V/f = 400/50 = 8$, so $8 \\times ${f} = ${8 * f}$ V.`,
      ),
      sort(
        rand,
        "How does each method change the speed?",
        {
          "Moves the field speed": ["Inverter", "Another number of poles"],
          "Only adds slip": ["Less voltage", "More rotor resistance"],
        },
        "Slip is heat in the rotor. So the methods that only add slip are cheap, but waste energy.",
      ),
      number(
        `A ${p} pole, 50 Hz motor turns at ${tidy((6000 / p) * n, 0)} rpm. Two of its wires are swapped. What is its slip now?`,
        slip,
        "",
        `$s = (${6000 / p} + ${tidy((6000 / p) * n, 0)})/${6000 / p} = ${tidy(slip, 2)}$.`,
        1,
      ),
      number(
        `A linear motor drives a train at ${speed} km/h from ${hz} Hz. Neglect the slip. How long is its pole pitch, in cm?`,
        (speed / 3.6 / (2 * hz)) * 100,
        "cm",
        `$${speed}/3.6 = ${tidy(speed / 3.6)}$ m/s, and $\\tau = v/2f = ${tidy(speed / 3.6)}/${2 * hz} = ${tidy(speed / 3.6 / (2 * hz), 3)}$ m.`,
      ),
      order(
        rand,
        "How does a star delta starter work?",
        [
          "The main switch closes, with the coils in star",
          "Each coil gets $V/\\sqrt 3$, and the current stays low",
          "The motor speeds up",
          "Near full speed the star opens",
          "The coils close in delta and get the full voltage",
        ],
        "The star has to open before the delta closes. Together they would short the line.",
      ),
      choice(
        rand,
        "An induction generator stands alone in a village. Why does it need capacitors?",
        [
          "They give the reactive power for its flux",
          "They store its energy for the night",
          "They turn its current into direct current",
          "They keep its slip above zero",
        ],
        "It has no field winding. Without a line, something else has to supply its magnetizing current.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Why is a big induction motor not switched straight onto the line? Explain the star delta starter with the two connections, and show that both the line current and the starting torque fall to one third.",
      guide: [
        [
          1,
          "At $s = 1$ it takes 5 to 7 times the full current. The line voltage drops and the windings get hot",
        ],
        [1, "Sketch: coils in star for the start, in delta for running"],
        [
          1.5,
          "Star: coil current $V_L/(\\sqrt 3 Z)$, and the line carries the same. Delta: coil current $V_L/Z$, line current $\\sqrt 3 V_L/Z$. The ratio is $\\frac13$",
        ],
        [
          0.5,
          "$T \\propto V_{coil}^2$, so $(1/\\sqrt 3)^2 = \\frac13$. Only for a light start",
        ],
      ],
      figure: {
        label: "Three coils with their lower ends joined in star.",
        draw: [
          coils,
          path("M150 290V360H490V290M320 290V360", { tone: "action" }),
        ],
      },
    }),
    (rand) => {
      const n1 = rand.of([1440, 1455, 1470]);
      const v = rand.of([0.9, 0.95]);
      const f = rand.of([0.96, 0.98]);
      const kw = rand.of([7.5, 11, 22]);
      const s1 = (1500 - n1) / 1500;
      const s2 = (s1 * f) / (v * v);
      const ns2 = 1500 * f;
      const n2 = ns2 * (1 - s2);
      return {
        ask: `A 4 pole, 50 Hz motor gives ${kw} kW at ${n1} rpm. Its load needs the same torque at every speed. The voltage now falls to ${tidy(v * 100)}% and the frequency to ${tidy(f * 50)} Hz. Find the new slip, speed and output power.`,
        guide: [
          [
            1,
            `Before: $N_s = 1500$ rpm and $s_1 = ${tidy(s1, 3)}$. Now $N_s = ${tidy(ns2)}$ rpm`,
          ],
          [
            2,
            `Same torque, $T \\propto sV^2/f$: $s_2 = ${tidy(s1, 3)} \\times ${f}/${v}^2 = ${tidy(s2, 4)}$`,
          ],
          [
            1,
            `$N_2 = ${tidy(ns2)} \\times (1 - ${tidy(s2, 4)}) = ${tidy(n2, 0)}$ rpm`,
          ],
          [
            1,
            `Power goes with the speed: $${kw} \\times ${tidy(n2, 0)}/${n1} = ${tidy((kw * n2) / n1, 2)}$ kW`,
          ],
        ],
      };
    },
  ],
  past: {
    test: ["68f9f20c-f43b-49a1-97b0-482d8b2f709d"],
    final: [
      "786f6455-68af-4d9c-8e29-1fdcb5dca46d",
      "a287cfd2-bfb0-48b0-8280-3d8e95224460",
      "8a1bab71-b511-4b86-8a9f-eb802f26ba8e",
      "c8583366-d6ee-45f0-9671-b5663d76617b",
      "f45dd094-291c-4a68-8c99-40725a3b2900",
    ],
  },
};
export default lesson;
