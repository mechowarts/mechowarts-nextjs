import {
  arrow,
  box,
  coil,
  dot,
  graph,
  line,
  path,
  placeIn,
  resistor,
  source,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { pull, tidy } from "./parts";

const plot = {
  at: [80, 50, 540, 300] as [number, number, number, number],
  x: [0, 1] as [number, number],
  y: [0, 1.15] as [number, number],
};
const place = placeIn(plot);

/** The rotor of one phase, with the slip in its EMF and reactance. */
const rotor = (names: [string, string, string]): Draw => [
  source(90, 100, 230, names[0], { down: true, part: "emf", tone: "action" }),
  line(90, 100, 180, 100, { part: "wire" }),
  resistor(180, 100, 170, names[1], { part: "r" }),
  coil(350, 100, 170, names[2], { part: "x", tone: "action" }),
  path("M520 100H590V330H90", { part: "wire" }),
  text(340, 290, "shorted by the rings", { part: "wire" }),
];

const curve: Draw = [
  graph({
    ...plot,
    curves: [
      { f: (x) => pull(1 - x, 0.2), part: "far", to: 0.8 },
      {
        f: (x) => pull(1 - x, 0.2),
        part: "work",
        from: 0.8,
        tone: "action",
      },
    ],
  }),
  text(110, 20, "torque", { at: "start" }),
  text(80, 382, "s = 1", {}),
  text(612, 382, "s = 0", {}),
  text(350, 382, "speed"),
  dot(...place(0.8, 1), { part: "top" }),
  line(...place(0.8, 1), ...place(0.8, 0), { part: "top", dashed: true }),
  text(...place(0.77, 1.09), "highest, R_2 = s X_2", {
    part: "top",
    at: "end",
  }),
  text(150, 200, "start", { part: "far", at: "start" }),
  text(628, 100, "works", { part: "work", tone: "action" }),
  text(628, 132, "here", { part: "work", tone: "action" }),
];

const lesson: Lesson = {
  id: "induction-torque",
  course: "EEE 2287",
  title: "Induction motor: equivalent circuit and torque",
  topics: ["Equivalent circuit", "Starting"],
  asked:
    "Finals ask for the torque equation, the highest torque or the torque curve for 4 or 5 marks, in four of eight years. Class tests gave 4 marks for the curve and 10 for a slip ring rotor in numbers.",
  recap: "write",
  stages: {
    still: {
      label:
        "One phase of the rotor at standstill: a source E2, a resistance R2 and a reactance X2 in one closed loop.",
      draw: rotor(["E_2", "R_2", "X_2"]),
    },
    running: {
      label:
        "One phase of the running rotor. The source is now s times E2, and the reactance s times X2. The resistance is the same.",
      draw: rotor(["sE_2", "R_2", "s X_2"]),
    },
    circuit: {
      label:
        "The equivalent circuit of one phase. The stator with R1 and X1, the magnetizing coil Xm across, then X2 and a resistance R2 over s.",
      draw: [
        source(50, 110, 220, "V", { down: true, part: "stator" }),
        resistor(50, 110, 120, "R_1", { part: "stator" }),
        coil(170, 110, 130, "X_1", { part: "stator" }),
        coil(300, 110, 220, "X_m", { down: true, part: "mag" }),
        dot(300, 110, { part: "mag" }),
        coil(300, 110, 150, "X_2'", { part: "rotor", tone: "action" }),
        line(450, 110, 540, 110, { part: "rotor", tone: "action" }),
        resistor(540, 110, 220, "R_2'/s", {
          down: true,
          part: "load",
          tone: "action",
        }),
        line(50, 330, 540, 330, { part: "stator" }),
      ],
    },
    curve: {
      label:
        "Torque against speed. It starts at a medium value, rises to its highest point where R2 equals s X2, and then falls steeply to zero at the synchronous speed.",
      draw: curve,
    },
    three: {
      label:
        "Three torque curves for a small, a medium and a big rotor resistance. All have the same top, but it moves towards the start.",
      draw: [
        graph({
          ...plot,
          curves: [0.15, 0.45, 1].map((r, i) => ({
            f: (x: number) => pull(1 - x, r),
            part: ["small", "medium", "big"][i],
            tone: i === 2 ? ("action" as const) : undefined,
            dashed: i === 1,
          })),
        }),
        text(110, 20, "torque", { at: "start" }),
        text(80, 382, "s = 1"),
        text(612, 382, "s = 0"),
        text(104, 292, "small R_2", { part: "small", at: "start" }),
        text(180, 58, "R_2 = X_2", {
          part: "big",
          tone: "action",
          at: "start",
        }),
        dot(...place(0, 1), { part: "big", tone: "action" }),
      ],
    },
    volts: {
      label:
        "Two torque curves, for full voltage and for 80 percent. The lower one is only 64 percent as high. The load line meets it at a lower speed.",
      draw: [
        graph({
          ...plot,
          curves: [
            { f: (x) => pull(1 - x, 0.25), part: "full" },
            {
              f: (x) => 0.64 * pull(1 - x, 0.25),
              part: "low",
              tone: "action",
            },
            { f: () => 0.5, part: "load", dashed: true },
          ],
        }),
        text(110, 20, "torque", { at: "start" }),
        text(80, 382, "s = 1"),
        text(612, 382, "s = 0"),
        text(330, 90, "full V", { part: "full" }),
        text(250, 280, "0.8 V", { part: "low", tone: "action" }),
        text(130, 192, "load", { part: "load" }),
      ],
    },
    power: {
      label:
        "Power flows across the air gap into the rotor. The slip share becomes heat in the rotor, the rest becomes mechanical power.",
      draw: [
        box(20, 130, 190, 100, ["Air gap", "P_2"], { part: "gap" }),
        arrow(214, 180, 296, 180, { part: "gap" }),
        box(300, 130, 100, 100, "Rotor", { part: "gap" }),
        arrow(404, 180, 456, 180, { part: "out", tone: "action" }),
        box(460, 130, 210, 100, ["Mechanical", "(1 − s) P_2"], {
          part: "out",
          tone: "action",
        }),
        arrow(350, 234, 350, 304, { part: "heat" }),
        text(350, 336, "heat, s P_2", { part: "heat" }),
      ],
    },
    write: {
      steps: [
        "Rotor circuit: $sE_2$, $R_2$, $sX_2$",
        "$T = \\dfrac{k\\,sE_2^2R_2}{R_2^2 + (sX_2)^2}$, $k = \\dfrac{3}{2\\pi n_s}$",
        "Start: $s = 1$. Top: $R_2 = sX_2$",
        "$T_{max} \\propto E_2^2/2X_2$, without $R_2$",
        "$T \\propto V^2$",
        "$P_2 : P_{cu} : P_m = 1 : s : (1 - s)$",
      ],
    },
  },
  scenes: [
    {
      id: "circuit",
      title: "The rotor circuit",
      lines: [
        {
          say: "Hold the rotor still. Each phase is then a small circuit: the induced EMF, a resistance, and a reactance.",
          cue: "still",
        },
        {
          say: "Now let it run. The field cuts the bars more slowly, so both the EMF and the reactance get smaller with the slip. The resistance stays.",
          cue: "running:emf,x",
        },
        {
          say: "So the current is this EMF over the impedance.",
          cue: "running",
          formula: "I_2 = \\dfrac{sE_2}{\\sqrt{R_2^2 + (sX_2)^2}}",
        },
        {
          say: "Divide top and bottom by the slip. Then the EMF is full again, and only the resistance changes. This gives the equivalent circuit.",
          cue: "circuit:rotor,load",
          formula: "\\dfrac{R_2}{s} = R_2 + \\dfrac{R_2(1 - s)}{s}",
        },
      ],
      stop: {
        question:
          "A star connected rotor gives 104 V between its slip rings at standstill. $R_2$ = 3 Ω and $X_2$ = 4 Ω for each phase. How big is its current when the rings are shorted?",
        choices: ["20.8 A", "12 A", "20 A", "15 A"],
        answer: 1,
        because:
          "One phase has $104/\\sqrt 3 = 60$ V, and the impedance is $\\sqrt{3^2 + 4^2} = 5$ Ω. So 12 A. Without the $\\sqrt 3$ you get 20.8 A.",
      },
    },
    {
      id: "torque",
      title: "The torque curve",
      lines: [
        {
          say: "Torque needs flux, rotor current, and a good power factor. A rotor with only reactance would give no torque at all.",
          cue: "running:r,emf",
          formula: "T \\propto \\Phi I_2\\cos\\varphi_2",
        },
        {
          say: "Put the current and the power factor in, and you get the torque equation.",
          cue: "curve",
          formula: "T = \\dfrac{k\\,sE_2^2R_2}{R_2^2 + (sX_2)^2}",
        },
        {
          say: "Near full speed the slip is tiny, so the reactance hardly counts. More slip gives more torque. Here the motor works.",
          cue: "curve:work",
          formula: "T \\propto s",
        },
        {
          say: "At a big slip the reactance wins. More slip now gives less torque.",
          cue: "curve:far",
          formula: "T \\propto \\dfrac{1}{s}",
        },
        {
          say: "Between them is the top. There, the resistance of the rotor equals its reactance.",
          cue: "curve:top",
          formula: "R_2 = sX_2",
        },
      ],
    },
    {
      id: "start",
      title: "Rotor resistance and voltage",
      lines: [
        {
          say: "More rotor resistance does not change the height of the top. It only moves the top to a lower speed.",
          cue: "three:small,medium,big",
          formula: "T_{max} \\propto \\dfrac{E_2^2}{2X_2}",
        },
        {
          say: "For the start, the slip is one. So the starting torque is the highest when R two equals X two. That is why slip rings get a rheostat.",
          text: "For the start, the slip is 1. So the starting torque is the highest when $R_2 = X_2$. That is why slip rings get a rheostat.",
          cue: "three:big",
          formula: "T_{st} = \\dfrac{kE_2^2R_2}{R_2^2 + X_2^2}",
        },
        {
          say: "Torque goes with the square of the voltage. With eighty percent of the voltage, only sixty four percent of the torque is left.",
          cue: "volts:full,low",
          formula: "T \\propto V^2",
        },
        {
          say: "In the irrigation season the voltage is low. The pump motors slip more and take more current, and many of them burn.",
          cue: "volts:low,load",
        },
      ],
      stop: {
        question:
          "You add resistance to a slip ring rotor, still below $X_2$. What changes?",
        choices: [
          "More starting torque, same highest torque",
          "More starting torque, more highest torque",
          "Less starting torque, same highest torque",
          "Same starting torque, less highest torque",
        ],
        answer: 0,
        because:
          "The top keeps its height $E_2^2/2X_2$ and moves towards the start. So the curve is higher at $s = 1$.",
      },
    },
    {
      id: "power",
      title: "Power in the rotor",
      lines: [
        {
          say: "Now follow the power across the air gap. The slip decides how it is shared. This part becomes heat in the rotor.",
          cue: "power:gap,heat",
          formula: "P_{cu} = sP_2",
        },
        {
          say: "The rest becomes mechanical power. So a motor with a big slip has a hot rotor and a bad efficiency.",
          cue: "power:out",
          formula: "P_m = (1 - s)P_2",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Begin with the rotor circuit. Put the slip into the EMF and into the reactance.",
          cue: "write:1",
        },
        {
          say: "Then write the torque equation, with the field speed in turns per second. For the starting torque, set the slip to one.",
          cue: "write:2",
        },
        {
          say: "For the highest torque, set the derivative to zero. It gives this simple condition.",
          cue: "write:3",
        },
        {
          say: "Sketch the curve, and mark the start, the top, and the part where the motor works.",
          cue: "curve",
        },
        {
          say: "Power problems need only the last line. Heat is the slip share, and the rest is mechanical.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const phase = rand.of([50, 60, 80, 100]);
    const r2 = rand.of([1, 2, 3]);
    const x2 = rand.of([4, 5, 8]);
    const extra = rand.of([2, 3, 4]);
    const between = tidy(phase * Math.sqrt(3));
    const z = Math.hypot(r2 + extra, x2);
    const rr = rand.of([0.2, 0.3, 0.4]);
    const xx = rand.of([2, 4, 5]);
    const p2 = rand.of([20, 40, 60]);
    const slip = rand.of([0.03, 0.04, 0.05]);
    const volts = rand.of([90, 80, 70]);
    return [
      number(
        `A star connected rotor has ${between} V between its slip rings at standstill, with $R_2$ = ${r2} Ω and $X_2$ = ${x2} Ω for each phase. A rheostat adds ${extra} Ω to each phase. How big is the current at standstill?`,
        phase / z,
        "A",
        `One phase has $${between}/\\sqrt 3 = ${phase}$ V. $Z = \\sqrt{(${r2} + ${extra})^2 + ${x2}^2} = ${tidy(z, 2)}$ Ω. So $${phase}/${tidy(z, 2)} = ${tidy(phase / z, 2)}$ A.`,
      ),
      number(
        `Another rotor has $R_2$ = ${rr} Ω and $X_2$ = ${xx} Ω. At which slip does it give its highest torque?`,
        rr / xx,
        "",
        `$R_2 = sX_2$, so $s = ${rr}/${xx} = ${tidy(rr / xx, 3)}$.`,
      ),
      number(
        `The rotor gets ${p2} kW across the air gap and runs with a slip of ${slip}. How much of it becomes heat in the rotor, in watts?`,
        p2 * 1000 * slip,
        "W",
        `$P_{cu} = sP_2 = ${slip} \\times ${p2 * 1000} = ${tidy(p2 * 1000 * slip)}$ W. The other ${tidy(p2 * (1 - slip), 2)} kW are mechanical.`,
      ),
      number(
        `The voltage of a village line falls to ${volts}%. How much of its starting torque does a pump motor still have, in percent?`,
        (volts * volts) / 100,
        "%",
        `$T \\propto V^2$, so $${volts / 100}^2 = ${tidy((volts * volts) / 10000, 2)}$, or ${tidy((volts * volts) / 100)}%.`,
      ),
      sort(
        rand,
        "You double the rotor resistance. Which values change?",
        {
          Change: ["Starting torque", "Slip at the highest torque"],
          "Stay the same": ["The highest torque", "Synchronous speed"],
        },
        "$T_{max} = kE_2^2/2X_2$ has no $R_2$ in it. The slip of the top, $R_2/X_2$, doubles.",
      ),
      choice(
        rand,
        "Why does a rotor with only reactance give no torque?",
        [
          "Its current lags its EMF by 90°, so $\\cos\\varphi_2 = 0$",
          "Its current is zero, because reactance blocks it",
          "Its current makes no flux, because it has no resistance",
          "Its slip is zero, because nothing slows it down",
        ],
        "A big current flows, but in every bar it is strong when the flux there is zero. The forces on the bars cancel.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Derive the torque equation of a running three phase induction motor. Find the condition for the highest torque, sketch the torque against the slip, and explain its shape.",
      guide: [
        [
          1.5,
          "$I_2 = sE_2/\\sqrt{R_2^2 + (sX_2)^2}$ and $\\cos\\varphi_2 = R_2/\\sqrt{R_2^2 + (sX_2)^2}$, into $T \\propto \\Phi I_2\\cos\\varphi_2$ with $\\Phi \\propto E_2$",
        ],
        [1, "$T = k\\,sE_2^2R_2/(R_2^2 + (sX_2)^2)$"],
        [1, "$dT/ds = 0$ gives $R_2 = sX_2$, and $T_{max} = kE_2^2/2X_2$"],
        [
          1.5,
          "The sketch with start, top and synchronous speed. Small slip: $T \\propto s$. Big slip: $T \\propto 1/s$",
        ],
      ],
      figure: { label: "The torque curve.", draw: curve },
    }),
    (rand) => {
      const phase = rand.of([80, 100, 120]);
      const r = rand.of([1, 1.5]);
      const add = rand.of([3, 4.5]);
      const x = 6;
      const between = tidy(phase * Math.sqrt(3));
      const z1 = Math.hypot(r, x);
      const z2 = Math.hypot(r + add, x);
      return {
        ask: `The star connected rotor of an induction motor has ${between} V between its slip rings at standstill. Each phase has ${r} Ω and ${x} Ω of reactance. Find the current and the power factor at the start with the rings shorted, and with ${add} Ω added to each phase. Which one gives the higher starting torque, and why?`,
        guide: [
          [0.5, `One phase: $${between}/\\sqrt 3 = ${phase}$ V`],
          [
            1.5,
            `Shorted: $Z = ${tidy(z1, 2)}$ Ω, $I = ${tidy(phase / z1)}$ A, $\\cos\\varphi = ${tidy(r / z1, 2)}$`,
          ],
          [
            1.5,
            `With the rheostat: $Z = ${tidy(z2, 2)}$ Ω, $I = ${tidy(phase / z2)}$ A, $\\cos\\varphi = ${tidy((r + add) / z2, 2)}$`,
          ],
          [
            1.5,
            `Torque goes with $I\\cos\\varphi$: ${tidy((phase / z1) * (r / z1))} against ${tidy((phase / z2) * ((r + add) / z2))}. The rheostat gives more, with less current, because $R_2$ is closer to $X_2$`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "abab5b15-7d39-4932-b90b-6e980d81f4b2",
      "47b09740-3092-41f8-83d5-3ec5bec98e51",
    ],
    final: [
      "97d0fe2a-b200-425e-89e4-58b8bd277487",
      "25604640-0c5d-42e9-b5ec-3cfbb3f75837",
      "384ef88c-705a-4f3d-bc04-bdec6bfbc658",
      "15122550-35c0-4e55-8b2e-3e6a991ae362",
      "a5a8fd46-2f33-456b-9477-5f319bc27dbe",
      "7170d343-4607-4f56-bfa1-44f7f8228c22",
    ],
  },
};
export default lesson;
