import {
  arrow,
  box,
  circle,
  dot,
  graph,
  line,
  path,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { lvdt } from "./parts";

/** Two fixed plates with a third one between them that moves up by x. */
const three = [
  path("M120 60H400", { part: "fixed" }),
  path("M120 340H400", { part: "fixed" }),
  path("M120 200H400", { part: "middle", dashed: true, tone: "soft" }),
  path("M120 165H440", { part: "middle", tone: "action" }),
  dot(440, 165, { part: "middle", tone: "action" }),
  arrow(90, 200, 90, 169, { part: "middle", tone: "action" }),
  text(62, 184, "x", { part: "middle", tone: "action" }),
  path("M400 60H570M400 340H570", { part: "fixed" }),
  source(570, 60, 280, "V_s", { down: true, part: "fixed" }),
  text(260, 112, "d \u2212 x", { part: "one" }),
  text(260, 256, "d + x", { part: "two" }),
  text(440, 112, "V_1", { part: "one" }),
  text(440, 256, "V_2", { part: "two" }),
];

/** The circuit of an LVDT with its output. */
const whole = [
  lvdt(),
  text(580, 210, "V_o", { part: "out", tone: "action", at: "start" }),
  arrow(592, 185, 592, 60, { part: "out", tone: "action" }),
  arrow(592, 235, 592, 360, { part: "out", tone: "action" }),
];

const lesson: Lesson = {
  id: "displacement-lvdt",
  course: "MTE 2205",
  title: "Displacement: potentiometer, capacitor and LVDT",
  topics: ["Displacement sensors", "LVDT"],
  asked:
    "Every final asks for one of the three, for 2 to 6 marks: how it works, or its sensitivity and resolution. Class tests ask it for 4 or 5 marks.",
  recap: "write",
  stages: {
    pot: {
      label:
        "A potentiometer. A supply feeds a resistive track. A slider at the distance x taps off a part of the voltage.",
      draw: [
        box(100, 90, 480, 40, [], { part: "track" }),
        text(500, 110, "L", { part: "track" }),
        arrow(250, 50, 103, 50, { part: "x" }),
        arrow(250, 50, 397, 50, { part: "x" }),
        text(250, 20, "x", { part: "x" }),
        path("M100 110H60V350H310M580 110H640V350H370", { part: "supply" }),
        circle(340, 350, 30, "V_s", { part: "supply" }),
        arrow(400, 230, 400, 134, { part: "slider", tone: "action" }),
        text(420, 200, "slider", {
          part: "slider",
          tone: "action",
          at: "start",
        }),
        path("M400 230H280M200 230H60", { part: "meter" }),
        circle(240, 230, 40, "V_o", { part: "meter" }),
      ],
    },
    trouble: {
      head: ["Trouble", "What helps"],
      rows: [
        ["Contact wears", "plastic track"],
        ["Dust, noise", "sealed case"],
        ["Meter loads it", "high resistance meter"],
        ["Steps of the wire", "film, no turns"],
      ],
    },
    cap: {
      label:
        "Three ways to change a capacitor: move a plate closer, slide a plate sideways, or put another material between the plates.",
      draw: [
        path("M40 90H180", { part: "gap" }),
        path("M40 190H180", { part: "gap", tone: "action" }),
        arrow(110, 184, 110, 120, { part: "gap", tone: "action" }),
        text(110, 250, "gap d", { part: "gap" }),
        text(110, 292, "distance", {
          part: "gap",
          tone: "action",
          small: true,
        }),
        path("M260 100H390", { part: "area" }),
        path("M310 180H440", { part: "area", tone: "action" }),
        arrow(330, 212, 420, 212, { part: "area", tone: "action" }),
        text(345, 250, "area A", { part: "area" }),
        text(345, 292, "angle", { part: "area", tone: "action", small: true }),
        path("M510 90H650M510 190H650", { part: "material" }),
        path("M510 140H650", {
          part: "material",
          tone: "action",
          dashed: true,
        }),
        path("M525 158h20M565 158h20M605 158h20M545 174h20M585 174h20", {
          part: "material",
          tone: "action",
        }),
        text(578, 250, "material \u03b5", { part: "material" }),
        text(578, 292, "liquid level", {
          part: "material",
          tone: "action",
          small: true,
        }),
      ],
    },
    three: {
      label:
        "Three plates across a supply. The middle plate moved up by x, so the upper gap is d minus x and the lower gap d plus x.",
      draw: three,
    },
    lvdt: {
      label:
        "An LVDT as a circuit. The primary coil has an AC supply. Two secondary coils are joined against each other. A core moves between them.",
      draw: whole,
    },
    vee: {
      label:
        "The size of the output against the position of the core. It is zero in the middle and grows in a straight line to both sides. The phase is opposite on the two sides.",
      draw: [
        graph({
          at: [70, 70, 540, 260],
          x: [-5, 5],
          y: [0, 5],
          xName: "x",
          yName: "size of V_o",
          curves: [
            { f: (x) => -x, to: 0, part: "left", tone: "action" },
            { f: (x) => x, from: 0, part: "right", tone: "action" },
          ],
        }),
        dot(340, 330, { part: "null" }),
        text(340, 370, "null", { part: "null" }),
        text(170, 290, "V_1 < V_2", { part: "left" }),
        text(510, 290, "V_1 > V_2", { part: "right" }),
      ],
    },
    judge: {
      head: ["Good", "Bad"],
      rows: [
        ["no contact, no wear", "needs AC and a demodulator"],
        ["reads down to 1 \u00b5m", "stray magnetic fields disturb it"],
        ["strong, works sealed", "heat shifts it a little"],
      ],
    },
    pressure: {
      label:
        "Pressure enters a bellows from the left. The bellows pushes a rod, and the rod moves the core between the coils of an LVDT.",
      draw: [
        path(
          "M20 195H110V120L140 140L170 120L200 140L230 120L260 140V280L230 300L200 280L170 300L140 280L110 300V225H20",
          {
            part: "bellows",
          },
        ),
        arrow(10, 210, 90, 210, { part: "press", tone: "action" }),
        text(75, 60, "pressure", { part: "press", tone: "action" }),
        text(190, 345, "bellows", { part: "bellows" }),
        line(260, 210, 390, 210, { part: "core" }),
        path("M390 188h130v44h-130z", {
          part: "core",
          tone: "action",
          fill: true,
        }),
        arrow(300, 180, 360, 180, { part: "core", tone: "action" }),
        ["V_2", "P", "V_1"].map((name, i) => [
          box(350 + i * 80, 100, 66, 56, name, { part: "coils" }),
          box(350 + i * 80, 264, 66, 56, [], { part: "coils" }),
        ]),
        text(463, 360, "LVDT", { part: "coils" }),
        text(463, 60, "core", { part: "core", tone: "action" }),
      ],
    },
    write: {
      steps: [
        "Potentiometer: $V_o = V_s\\,x/L$",
        "Capacitor: $C = \\varepsilon A/d$",
        "Three plates: $V_2 - V_1 = V_s\\,x/d$",
        "LVDT: $V_o = V_1 - V_2$, a null at $x = 0$",
        "Sensitivity: $S_{total} = A\\,V_o/x$",
        "Resolution: $V_{smallest}/S_{total}$",
      ],
    },
  },
  scenes: [
    {
      id: "pot",
      title: "A sliding contact",
      lines: [
        {
          say: "The simplest position sensor is a potentiometer. A slider moves on a resistive track, and taps off a part of the supply.",
          cue: "pot:track,slider,x",
          formula: "V_o = \\dfrac{x}{L}\\,V_s",
        },
        {
          say: "It is cheap, and its signal is large. But the slider rubs on the track.",
          cue: "pot:slider,meter",
        },
        {
          say: "Know its troubles and their cures. The contact wears, dust makes noise, and the meter itself draws current.",
          cue: "trouble",
        },
      ],
    },
    {
      id: "plates",
      title: "Two plates",
      lines: [
        {
          say: "When nothing may touch the part, use two metal plates as a capacitor. Three things can change it.",
          cue: "cap:gap,area,material",
          formula: "C = \\dfrac{\\varepsilon A}{d}",
        },
        {
          say: "First the gap. It tells the distance to a metal sheet, or how thick the sheet is.",
          cue: "cap:gap",
        },
        {
          say: "Then the area, when one plate slides or turns. Or the material between, when a liquid rises in a tank.",
          cue: "cap:area,material",
        },
        {
          say: "One gap alone is not linear. So take three plates. The outer two are fixed, and the middle one moves by x.",
          cue: "three:fixed,middle",
        },
        {
          say: "One gap shrinks as the other grows. In series, each voltage follows its gap. So their difference is a straight line in x.",
          cue: "three:one,two",
          formula: "V_2 - V_1 = V_s\\dfrac{2x}{2d} = V_s\\dfrac{x}{d}",
        },
      ],
      stop: {
        question:
          "The gap of a two-plate sensor becomes half as big. What does $C$ do?",
        choices: [
          "It becomes half as big",
          "It doubles",
          "It becomes four times as big",
          "It stays, only the area counts",
        ],
        answer: 1,
        because:
          "$d$ stands below the line in $C = \\varepsilon A/d$. Half the gap gives twice the capacitance.",
      },
    },
    {
      id: "lvdt",
      title: "The LVDT",
      lines: [
        {
          say: "An LVDT is a transformer with a moving iron core. Its primary coil gets an alternating voltage.",
          cue: "lvdt:primary,core",
        },
        {
          say: "Through the core it makes a voltage in two more coils. They are joined against each other, so the output is the difference.",
          cue: "lvdt:one,two,out",
          formula: "V_o = V_1 - V_2",
        },
        {
          say: "With the core in the middle both are equal, and the output is zero. This is the null position.",
          cue: "vee:null",
        },
        {
          say: "Move the core, and one coil gets more than the other. The output grows in a straight line.",
          cue: "vee:right",
        },
        {
          say: "On the other side its phase turns around. So the size tells how far, and the phase tells which way.",
          cue: "vee:left,right",
        },
        {
          say: "Nothing rubs, so it lasts for years and still reads a micrometre. But it needs an AC supply, and magnetic fields disturb it.",
          cue: "judge",
        },
      ],
      stop: {
        question:
          "An LVDT gives the same size of output for +2 mm and for −2 mm. How do you know the side?",
        choices: [
          "From the frequency",
          "From the phase",
          "From the primary current",
          "You can't know it",
        ],
        answer: 1,
        because:
          "On one side $V_1$ is bigger, on the other $V_2$. That turns the sign of the difference, which is a phase shift of 180°.",
      },
    },
    {
      id: "use",
      title: "Pressure and numbers",
      lines: [
        {
          say: "To measure pressure, let it stretch a bellows. The bellows moves the core, and the voltage tells the pressure.",
          cue: "pressure:press,bellows,core",
        },
        {
          say: "Problems ask for two sensitivities. For the LVDT, it is output over displacement. For the whole setup, multiply by the gain.",
          cue: "pressure:coils,core",
          formula: "S = \\dfrac{V_o}{x} \\qquad S_{total} = A \\cdot S",
        },
        {
          say: "Resolution comes last. Take the smallest voltage you can read on the meter, and divide it by the total sensitivity.",
          cue: "pressure:coils",
          formula: "\\Delta x = \\dfrac{V_{smallest}}{S_{total}}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For a potentiometer, write the divider, and three troubles with their cures.",
          cue: "write:1",
        },
        {
          say: "For a capacitor, write the formula, and give one example for each letter in it.",
          cue: "write:2",
        },
        {
          say: "For three plates, start from the two gaps, and take the difference.",
          cue: "write:3",
        },
        {
          say: "For an LVDT, draw the coils against each other, the core, and the line through the null.",
          cue: "write:4",
        },
        {
          say: "In a problem, keep the order: sensitivity, total sensitivity, resolution.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const length = rand.of([40, 50, 80]);
    const share = rand.of([0.2, 0.35, 0.7, 0.85]);
    const area = rand.of([200, 400, 600]);
    const gap = rand.of([0.1, 0.2, 0.3]);
    const pf = (8.85 * area) / gap / 1000;
    const [out, move] = rand.of([
      [2, 0.5],
      [3, 0.6],
      [1.5, 0.3],
      [4, 0.8],
    ]);
    const gain = rand.of([200, 250, 500]);
    const s = out / move;
    const total = (s * gain) / 1000;
    return [
      number(
        `A track of 10 kΩ is ${length} mm long. Between one end and the slider you measure ${10000 * share} Ω. How far is the slider from the middle, in mm?`,
        Math.abs(share - 0.5) * length,
        "mm",
        `From that end it is $${share} \\times ${length} = ${Number((share * length).toFixed(2))}$ mm. The middle is at ${length / 2} mm, so the distance is ${Number((Math.abs(share - 0.5) * length).toFixed(2))} mm.`,
      ),
      number(
        `Two plates of ${area} mm² are ${gap} mm apart in air, with $\\varepsilon = 8.85 \\times 10^{-12}$ F/m. How big is the capacitance in pF?`,
        pf,
        "pF",
        `$C = \\varepsilon A/d = \\frac{8.85 \\times 10^{-12} \\times ${area} \\times 10^{-6}}{${gap} \\times 10^{-3}} = ${Number(pf.toFixed(2))}$ pF.`,
      ),
      sort(
        rand,
        "What changes in the capacitor?",
        {
          Gap: [
            "A steel sheet comes nearer",
            "A membrane bends under pressure",
          ],
          Area: ["One plate turns over the other"],
          Material: [
            "Oil rises between two rods",
            "A film takes up water from the air",
          ],
        },
        "In $C = \\varepsilon A/d$ each letter is one kind of sensor.",
      ),
      number(
        `An LVDT gives ${out} mV when its core moves ${move} mm. An amplifier with a gain of ${gain} follows. How big is the total sensitivity in V/mm?`,
        total,
        "V/mm",
        `The LVDT alone gives $${out}/${move} = ${Number(s.toFixed(2))}$ mV/mm. Times ${gain} this is ${Number(total.toFixed(3))} V/mm.`,
      ),
      number(
        `The voltmeter of an LVDT has 100 divisions for 5 V, and you can read a fifth of a division. The total sensitivity is ${Number(total.toFixed(3))} V/mm. What is the resolution in µm?`,
        10 / Number(total.toFixed(3)),
        "µm",
        `One division is 50 mV, so you can read 10 mV. Then $0.01/${Number(total.toFixed(3))}$ mm $= ${Number((10 / Number(total.toFixed(3))).toFixed(2))}$ µm.`,
      ),
      order(
        rand,
        "An LVDT with a bellows measures a pressure. Put what happens in order.",
        [
          "The pressure stretches the bellows",
          "The rod pushes the core off the middle",
          "$V_1$ grows and $V_2$ falls",
          "Their difference is amplified",
          "The meter shows the pressure",
        ],
        "The bellows turns pressure into motion, and the LVDT turns motion into voltage.",
      ),
      choice(
        rand,
        "Thin copper foil runs fast under a gauge. It must not be scratched. Which sensor fits?",
        [
          "Capacitor plates above and below the foil",
          "A potentiometer with a light slider",
          "An LVDT with its rod pressed on the foil",
          "A strain gauge glued on the foil",
        ],
        "Only the plates work without touching. The foil changes the gaps, and with them the capacitance.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Sketch the coils and the core of an LVDT, and its output over the position of the core. Why is the output zero in the middle, and how do you know the direction? Add two good points and two limits.",
      guide: [
        [
          1,
          "A transformer with one primary coil, two equal secondary coils and a core that moves with the object",
        ],
        [
          1,
          "The circuit: the secondary coils in series against each other, $V_o = V_1 - V_2$",
        ],
        [
          1,
          "Core in the middle: $V_1 = V_2$ and $V_o = 0$. Core moved: $V_o$ grows in a straight line, with the opposite phase on the other side",
        ],
        [1, "The graph: a V with its lowest point at the null position"],
        [
          1,
          "Good: no wear, very fine resolution. Limits: needs AC and a demodulator, disturbed by magnetic fields",
        ],
      ],
      figure: { label: "An LVDT as a circuit.", draw: whole },
    }),
    () => ({
      ask: "Three plates stand in a row, with the gap $d$ on both sides of the middle one. The outer two lie on $V_s$. Move the middle plate by $x$ and derive $V_2 - V_1$. What is the advantage over a single pair of plates?",
      guide: [
        [1, "The figure, with gaps $d - x$ and $d + x$"],
        [
          1,
          "$C_1 = \\frac{\\varepsilon A}{d - x}$ and $C_2 = \\frac{\\varepsilon A}{d + x}$",
        ],
        [
          1,
          "In series: $V_1 = V_s\\frac{C_2}{C_1 + C_2} = V_s\\frac{d - x}{2d}$",
        ],
        [1, "In the same way $V_2 = V_s\\frac{d + x}{2d}$"],
        [
          1,
          "$V_2 - V_1 = V_s\\frac{x}{d}$ is a straight line through zero. A single pair gives a curve, because $C$ goes with $1/d$",
        ],
      ],
      figure: { label: "Three plates across a supply.", draw: three },
    }),
  ],
  past: {
    test: [
      "140e9124-2560-40b9-9669-19b1dc25811a",
      "a661b3da-aa6f-4037-9b3d-ecb9624dd02f",
      "7648671c-ac0c-40f6-92d4-11351c84b5a7",
    ],
    final: [
      "a05120f1-bc14-4378-8a30-b31fb27f33ab",
      "615e6054-6628-4235-8558-0f6b225f3987",
      "2f21bd4a-4925-4440-b73a-3a23088bab76",
      "dc66bbdf-9400-467b-9abf-7e5f0d709739",
      "07fac553-3b11-43de-a087-a41ef895be39",
      "398ab09d-e71c-4907-9208-1a5709c5e999",
    ],
  },
};
export default lesson;
