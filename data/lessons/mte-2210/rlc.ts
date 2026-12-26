import {
  capacitor,
  coil,
  graph,
  path,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { fraction, stepAnswer, stepBlock, wire } from "./parts";

const rows = [
  { y: 74, top: "RCs", name: "v_{R}", part: "resistor" },
  { y: 206, top: "LCs^{2}", name: "v_{L}", part: "coil" },
  { y: 338, top: "1", name: "v_{C}", part: "capacitor" },
] as const;

const lesson: Lesson = {
  id: "lab-rlc",
  course: "MTE 2210",
  title: "RLC circuit: three voltages from one loop",
  topics: ["Simulation of a series RLC circuit"],
  asked:
    "You find the voltage of the resistor, the coil and the capacitor in MATLAB and in Simulink, and compare the curves for some values of R.",
  recap: "board",
  stages: {
    circuit: {
      label:
        "A voltage source with a resistor, a coil and a capacitor in one loop. The same current i flows through all.",
      draw: [
        source(130, 100, 220, "V", { part: "source", down: true }),
        resistor(130, 100, 190, "R", { part: "resistor" }),
        coil(320, 100, 190, "L", { part: "coil" }),
        path("M510 100H550", { part: "source" }),
        capacitor(550, 100, 220, "C", {
          part: "capacitor",
          down: true,
          tone: "action",
        }),
        path("M130 320H550", { part: "source" }),
        path(
          "M289 212A56 56 0 1 1 305.4 251.6M320.4 257.1L305.4 251.6L310.9 266.6",
          {
            part: "current",
            tone: "action",
          },
        ),
        text(345, 212, "i", { part: "current", tone: "action" }),
      ],
    },
    blocks: {
      label:
        "The Simulink diagram. One step goes into three transfer functions. All have the same bottom. The tops are RCs for the resistor, LCs squared for the coil and 1 for the capacitor. All end in one scope.",
      draw: [
        stepBlock(4, 206, { part: "step" }),
        text(32, 256, "step", { part: "step" }),
        rows.map(({ y, top, name, part }) => [
          wire(
            y === 206
              ? [
                  [60, 206],
                  [150, 206],
                ]
              : [
                  [104, 206],
                  [104, y],
                  [150, y],
                ],
            { part: `step ${part}` },
          ),
          fraction(150, y, 270, top, "LCs^{2} + RCs + 1", {
            part,
            tone: part === "capacitor" ? "action" : undefined,
          }),
          wire(
            [
              [420, y],
              [580, y],
            ],
            { part, tone: part === "capacitor" ? "action" : undefined },
          ),
          text(500, y - 26, name, {
            part,
            tone: part === "capacitor" ? "action" : undefined,
          }),
        ]),
        path("M580 30H664V382H580ZM594 160H650V250H594Z", { part: "scope" }),
        path("M600 236q10 -90 24 -40t22 -6", { part: "scope" }),
      ],
    },
    code: {
      head: ["In MATLAB", "What it does"],
      rows: [
        ["`R=40;`", "In Ω"],
        ["`L=10e-3; C=1e-6;`", "In H and F"],
        ["`D=[L*C R*C 1];`", "The bottom"],
        ["`G=tf(1,D);`", "$v_C$ over $V$"],
        ["`step(G)`", "Switches 1 V on"],
      ],
    },
    curves: {
      label:
        "The voltage of the capacitor for three resistors. With 40 ohms it rings up to 1.5 volt, with 200 ohms it goes straight to 1 volt, and with 600 ohms it creeps.",
      draw: [
        graph({
          at: [80, 50, 540, 300],
          x: [0, 1.5],
          y: [0, 1.7],
          xName: "ms",
          yName: "v_{C} in V",
          xMarks: [0.5, 1],
          yMarks: [1],
          curves: [
            { f: stepAnswer(10, 0.2), part: "low" },
            { f: stepAnswer(10, 1), part: "best", tone: "action" },
            { f: stepAnswer(10, 3), part: "high" },
            { f: () => 1, part: "end", dashed: true, tone: "soft" },
          ],
        }),
        text(228, 74, "40 Ω", { part: "low", at: "start" }),
        text(228, 226, "200 Ω", {
          part: "best",
          tone: "action",
          small: true,
        }),
        text(450, 250, "600 Ω", { part: "high" }),
      ],
    },
    three: {
      label:
        "All three voltages after the switch closes, for 40 ohms. The coil starts at 1 volt, the resistor and the capacitor start at zero. At the end only the capacitor keeps 1 volt.",
      draw: [
        graph({
          at: [80, 40, 540, 340],
          x: [0, 2],
          y: [-1, 1.7],
          xName: "ms",
          yName: "V",
          yMarks: [1],
          curves: [
            { f: stepAnswer(10, 0.2), part: "capacitor", tone: "action" },
            {
              f: (t) => {
                const w = 10 * Math.sqrt(0.96);
                return (4 / w) * Math.exp(-2 * t) * Math.sin(w * t);
              },
              part: "resistor",
            },
            {
              f: (t) => {
                const w = 10 * Math.sqrt(0.96);
                return (
                  Math.exp(-2 * t) *
                  (Math.cos(w * t) - (2 / w) * Math.sin(w * t))
                );
              },
              part: "coil",
              dashed: true,
            },
          ],
        }),
        text(560, 108, "v_{C}", { part: "capacitor", tone: "action" }),
        text(226, 298, "v_{R}", { part: "resistor" }),
        text(130, 338, "v_{L}", { part: "coil" }),
      ],
    },
    board: {
      points: [
        "**One loop:** $v_R + v_L + v_C = V$",
        "**Same bottom:** $LCs^2 + RCs + 1$",
        "**Tops:** $RCs$, $LCs^2$ and $1$",
        "**At the end:** all on the capacitor",
        "**Critical:** $R = 2\\sqrt{L/C}$",
        "**Flat scope:** short stop time, step time 0",
      ],
    },
  },
  scenes: [
    {
      id: "loop",
      title: "One loop, three voltages",
      lines: [
        {
          say: "Switch a voltage on, and look at the three parts. The same current flows through all of them.",
          cue: "circuit:source,current,resistor,coil,capacitor",
        },
        {
          say: "At first the coil blocks the current. So in the first moment the whole voltage is on the coil.",
          cue: "three:coil",
        },
        {
          say: "Then current flows, and the capacitor fills. When it is full, nothing flows any more.",
          cue: "three:resistor,capacitor",
        },
        {
          say: "At every moment the three voltages add up to the source. Use this to check your curves.",
          cue: "three:resistor,coil,capacitor",
          formula: "v_R + v_L + v_C = V",
        },
      ],
      stop: {
        question:
          "You wait long enough. Which part has the voltage of the source?",
        choices: ["The resistor", "The coil", "The capacitor", "Each a third"],
        answer: 2,
        because:
          "No current flows any more. So the resistor has $Ri = 0$, the coil has no change of current, and all is on the capacitor.",
      },
    },
    {
      id: "transfer",
      title: "Three transfer functions",
      lines: [
        {
          say: "It is a voltage divider. Each part gets its own share of the source. In s, the shares are R, L s and one over C s.",
          text: "It is a voltage divider. Each part gets its own share of the source. In $s$, the shares are $R$, $Ls$ and $1/(Cs)$.",
          cue: "circuit:resistor,coil,capacitor",
          formula: "\\dfrac{V_C}{V} = \\dfrac{1/(Cs)}{R + Ls + 1/(Cs)}",
        },
        {
          say: "Multiply the top and the bottom by C s, and it gets clean.",
          text: "Multiply the top and the bottom by $Cs$, and it gets clean.",
          cue: "blocks:capacitor",
          formula: "\\dfrac{V_C}{V} = \\dfrac{1}{LCs^2 + RCs + 1}",
        },
        {
          say: "The bottom is the same for all three. Only the top changes. So all three ring in the same way.",
          cue: "blocks:resistor,coil,capacitor",
          formula: "\\dfrac{V_C}{V} = \\dfrac{1}{LCs^2 + RCs + 1}",
        },
      ],
    },
    {
      id: "computer",
      title: "On the computer",
      lines: [
        {
          say: "In MATLAB, type the values in ohm, henry and farad. Ten milli henry is ten e minus three.",
          text: "In MATLAB, type the values in ohm, henry and farad. 10 mH is `10e-3`.",
          cue: "code:2",
        },
        {
          say: "Then write the numbers of the bottom, make the transfer function, and call step.",
          cue: "code:5",
        },
        {
          say: "In Simulink, put one step in front of three transfer functions, and lead all three to one scope.",
          cue: "blocks:step,resistor,coil,capacitor,scope",
        },
        {
          say: "Simulink runs for ten seconds, and its step comes only after one second. Our circuit needs two milliseconds. So make the stop time short, and set the step time to zero.",
          cue: "blocks:scope",
        },
      ],
      stop: {
        question:
          "Your scope shows only a flat line at 1 V. MATLAB shows a nice ringing. What is wrong?",
        choices: [
          "The stop time is far too long",
          "The resistor is too small",
          "The top of the fraction is wrong",
          "The source is switched off",
        ],
        answer: 0,
        because:
          "The ringing is there, but it is over after 2 ms. On a scope of 10 s you can't see it. Set the stop time to 0.002, and the step time to 0.",
      },
    },
    {
      id: "change",
      title: "Change the resistor",
      lines: [
        {
          say: "R is the damper of this circuit. With forty ohms the voltage shoots over and rings.",
          text: "$R$ is the damper of this circuit. With 40 Ω the voltage shoots over and rings.",
          cue: "curves:low,end",
        },
        {
          say: "With six hundred ohms the capacitor fills very slowly.",
          text: "With 600 Ω the capacitor fills very slowly.",
          cue: "curves:high,end",
        },
        {
          say: "At two hundred ohms it is quick and doesn't ring. This is the critical value.",
          text: "At 200 Ω it is quick and doesn't ring. This is the critical value.",
          cue: "curves:best,end",
          formula: "R = 2\\sqrt{\\dfrac{L}{C}} = 200\\ \\Omega",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "One loop, one current. The three voltages always add up to the source.",
          cue: "board:1",
        },
        {
          say: "All three transfer functions have the same bottom. Know the three tops.",
          cue: "board:3",
        },
        {
          say: "At the end the capacitor has all the voltage. The resistor and the coil have none.",
          cue: "board:4",
        },
        {
          say: "Give the critical resistance. Below it the circuit rings, and above it the circuit is slow.",
          cue: "board:5",
        },
        {
          say: "And if the scope is flat, look at the stop time and at your units.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [mh, uf, r] = rand.of([
      [40, 1, 400],
      [10, 4, 100],
      [90, 1, 600],
      [25, 1, 316],
    ] as const);
    const part = rand.of([0.2, 0.5, 0.8]);
    const vR = rand.of([2, 3]);
    const vL = rand.of([1, 4]);
    return [
      number(
        `$L = ${mh}$ mH and $C = ${uf}$ µF. Which resistance is critical?`,
        r,
        "Ω",
        `$2\\sqrt{L/C} = 2\\sqrt{${mh}\\cdot 10^{-3} / ${uf === 1 ? "" : `${uf}\\cdot `}10^{-6}} \\approx ${r}$ Ω.`,
      ),
      number(
        `The source has 12 V. Right now the resistor has ${vR} V and the coil has ${vL} V. What does the capacitor have?`,
        12 - vR - vL,
        "V",
        `The three add up to the source: $12 - ${vR} - ${vL} = ${12 - vR - vL}$ V.`,
      ),
      number(
        `The critical resistance of a circuit is 200 Ω. You put in ${200 * part} Ω. What is the damping ratio?`,
        part,
        "",
        `The ratio is $R$ over the critical $R$: $${200 * part}/200 = ${part}$. It is below 1, so the circuit rings.`,
      ),
      sort(
        rand,
        "What is the top of each transfer function?",
        {
          $RCs$: ["Resistor", "Zero at the end, follows the current"],
          "$LCs^2$": ["Coil", "Starts at the full voltage"],
          $1$: ["Capacitor", "Ends at the full voltage"],
        },
        "Multiply each share by $Cs$: $R$ becomes $RCs$, $Ls$ becomes $LCs^2$, and $1/(Cs)$ becomes 1.",
      ),
      choice(
        rand,
        "You type `L=10; C=1;` for 10 mH and 1 µF. What happens?",
        [
          "The curve has the wrong time and the wrong damping",
          "Nothing, MATLAB knows the units",
          "MATLAB stops with an error",
          "Only the end value is wrong",
        ],
        "MATLAB takes 10 H and 1 F. The end is still 1 V, but it takes many seconds. Write `10e-3` and `1e-6`.",
      ),
      order(
        rand,
        "Simulate the circuit in MATLAB. Put the steps in order.",
        [
          "Type R, L and C in their basic units",
          "Write the numbers of the bottom",
          "Make the transfer function with tf",
          "Call step",
          "Read the peak and the end value",
        ],
        "tf needs the top and the bottom, and these need R, L and C first.",
      ),
    ];
  },
  viva: [
    {
      ask: "Which law do you start with?",
      say: "With the voltage law of Kirchhoff. In one loop, the voltages of the three parts add up to the source.",
    },
    {
      ask: "Write the transfer function for the voltage of the capacitor.",
      say: "One, over L C s squared plus R C s plus one.",
    },
    {
      ask: "Why do all three transfer functions have the same bottom?",
      say: "It belongs to the loop and not to one part. So the poles are the same, and all voltages ring in the same way.",
    },
    {
      ask: "What does the resistor do to the curve?",
      say: "It damps it, because it turns energy into heat. With a small R the circuit rings, and with a big R it is slow.",
    },
    {
      ask: "Which voltage does the coil have at the start and at the end?",
      say: "At the start it has the full voltage, because no current flows yet. At the end it has zero, because the current doesn't change.",
    },
    {
      ask: "Why can the voltage of the capacitor go above the source?",
      say: "The coil keeps the current going when the capacitor is already full. So it pushes even more charge in.",
    },
    {
      ask: "What is resonance?",
      say: "At this frequency the coil and the capacitor cancel each other. Only the resistor is left, so the current is the biggest.",
    },
    {
      ask: "What is the twin of this circuit in mechanics?",
      say: "A mass with a spring and a damper. The coil is the mass, the resistor is the damper, and the capacitor is the spring.",
    },
    {
      ask: "Why must you change the stop time in Simulink?",
      say: "The standard is ten seconds, but our circuit is done after a few milliseconds. With ten seconds I would only see a line. The step time has to be zero as well.",
    },
    {
      ask: "How do you check your three curves?",
      say: "I add them. At every moment the sum must be the voltage of the source.",
    },
    {
      ask: "What happens if R is zero?",
      say: "Nothing takes the energy away, so the voltage swings for ever. In a real circuit the wires always have some resistance.",
    },
  ],
};
export default lesson;
