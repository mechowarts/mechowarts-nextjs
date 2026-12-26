import {
  arrow,
  coil,
  graph,
  line,
  path,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { condenser } from "./parts";

/** A source, a coil, a resistor and a capacitor in one loop. */
const loop = [
  source(80, 100, 230, "v_s", { down: true, part: "source" }),
  coil(80, 100, 220, "L", { part: "coil" }),
  resistor(300, 100, 220, "R", { part: "ohm" }),
  condenser(520, 100, 230, "C", { part: "cap" }),
  text(575, 260, "v", { part: "cap", tone: "action", at: "start" }),
  line(80, 330, 520, 330),
  path("M110 125H495V305", { part: "current", only: true, moves: true }),
  text(300, 170, "i", { part: "current", tone: "action" }),
];

const plot = {
  at: [60, 50, 560, 290] as [number, number, number, number],
  x: [0, 6] as [number, number],
  xName: "t",
};
/** The three answers to y'' + 3y' + 2y = 4 with y = 1 at the start. */
const fromStore = (t: number) => 2 * Math.exp(-t) - Math.exp(-2 * t);
const fromInput = (t: number) => 2 - 4 * Math.exp(-t) + 2 * Math.exp(-2 * t);

const lesson: Lesson = {
  id: "differential-equations",
  course: "EEE 2297",
  title: "System equations: zero input and zero state response",
  topics: [
    "Differential equations-system representation",
    "Order of the system",
    "Zero state and zero input response",
    "Solution techniques",
  ],
  asked:
    "In seven of the nine finals, for 3 to 5 marks a part, and in the class test of 2022. Write the equation of a circuit, or split its answer into zero input and zero state.",
  recap: "write",
  stages: {
    loop: {
      label:
        "A source, a coil L, a resistor R and a capacitor C in one loop. The voltage v of the capacitor is the output.",
      draw: loop,
    },
    causes: {
      label:
        "Two arrows go into a system: the energy stored before time zero, and the input after it. One output comes out.",
      draw: [
        text(130, 90, "stored energy", { part: "store" }),
        arrow(230, 100, 306, 160, { part: "store" }),
        text(100, 320, "input", { part: "input" }),
        arrow(150, 315, 306, 250, { part: "input" }),
        path("M310 130h160v150h-160z"),
        text(390, 205, "System"),
        arrow(474, 205, 560, 205, { tone: "action" }),
        text(610, 205, "y(t)", { tone: "action" }),
        path("M230 100L300 155", { part: "store", only: true, moves: true }),
        path("M150 315L300 253", { part: "input", only: true, moves: true }),
      ],
    },
    parts: {
      label:
        "Three curves. The zero input response starts at one and dies out. The zero state response starts at zero and rises to two. Their sum goes from one to two.",
      draw: [
        graph({
          ...plot,
          y: [0, 2.4],
          yMarks: [1, 2],
          curves: [
            { f: fromStore, part: "store" },
            { f: fromInput, part: "input" },
            {
              f: (t) => fromStore(t) + fromInput(t),
              part: "total",
              tone: "action",
            },
          ],
        }),
        text(235, 270, "zero input", { part: "store", at: "start" }),
        text(290, 190, "zero state", { part: "input", at: "start" }),
        text(330, 65, "total", { part: "total", tone: "action" }),
      ],
    },
    damping: {
      label:
        "Three ways to a new value. Overdamped creeps up slowly. Critically damped is fast and does not go too far. Underdamped goes too far and swings.",
      draw: [
        graph({
          at: [60, 60, 560, 280],
          x: [0, 10],
          y: [0, 1.6],
          xName: "t",
          curves: [
            {
              f: (t) =>
                1 - 1.127 * Math.exp(-0.268 * t) + 0.127 * Math.exp(-2.38 * t),
              part: "over",
            },
            {
              f: (t) => 1 - (1 + t) * Math.exp(-t),
              part: "critical",
              dashed: true,
            },
            {
              f: (t) =>
                1 -
                Math.exp(-0.25 * t) *
                  (Math.cos(0.968 * t) + 0.258 * Math.sin(0.968 * t)),
              part: "under",
              tone: "action",
            },
          ],
        }),
        text(330, 60, "underdamped", { part: "under", tone: "action" }),
        text(330, 265, "overdamped", { part: "over", at: "start" }),
        text(75, 25, "critical", { part: "critical", at: "start" }),
        line(125, 45, 180, 238, { part: "critical", tone: "soft" }),
      ],
    },
    roots: {
      head: ["Roots", "Damping", "$y(t)$"],
      rows: [
        ["two real", "over", "${Ae^{s_1t} + Be^{s_2t}}$"],
        ["two equal", "critical", "${(A + Bt)e^{st}}$"],
        [
          "${-\\alpha \\pm j\\omega_d}$",
          "under",
          "$e^{-\\alpha t}$ and a swing",
        ],
      ],
    },
    write: {
      steps: [
        "KVL or KCL, then only one unknown",
        "Order = the highest derivative",
        "$s$ for each $d/dt$: roots, then exponentials",
        "Zero input: input 0, real $y(0)$, $\\dot y(0)$",
        "Zero state: input on, $y(0) = \\dot y(0) = 0$",
        "Total = the sum of both",
      ],
    },
  },
  scenes: [
    {
      id: "equation",
      title: "From circuit to equation",
      lines: [
        {
          say: "How does a circuit become an equation? Take a coil, a resistor and a capacitor in one loop.",
          cue: "loop",
        },
        {
          say: "By Kirchhoff's voltage law, the three voltages add up to the source.",
          cue: "loop:coil,ohm,cap,source",
          formula: "L\\dfrac{di}{dt} + Ri + v = v_s",
        },
        {
          say: "There are two unknowns, i and v. But the same current fills the capacitor, so write it with v.",
          cue: "loop:cap,current",
          formula: "i = C\\dfrac{dv}{dt}",
        },
        {
          say: "Now only v is left. That is the system equation.",
          cue: "loop:cap",
          formula: "LC\\,\\ddot v + RC\\,\\dot v + v = v_s",
        },
        {
          say: "The highest derivative is the second, so the order is two. Each part with a store of its own adds one.",
          cue: "loop:coil,cap",
        },
      ],
    },
    {
      id: "causes",
      title: "Two causes, two answers",
      lines: [
        {
          say: "The output has two causes: energy that was stored before time zero, and the input after it.",
          cue: "causes:store,input",
        },
        {
          say: "Switch the input off, and keep the stored energy. What comes out is the zero input response. It usually dies out.",
          cue: "parts:store",
        },
        {
          say: "Now empty the store, and switch the input on. That gives the zero state response.",
          cue: "parts:input",
        },
        {
          say: "The system is linear, so the whole answer is simply the sum.",
          cue: "parts:store,input,total",
          formula: "y = y_{zi} + y_{zs}",
        },
      ],
      stop: {
        question:
          "A charged capacitor empties through a resistor. There is no source. What do you see?",
        choices: [
          "Only the zero state response",
          "Both responses",
          "Only the zero input response",
          "Only a steady state",
        ],
        answer: 2,
        because:
          "The only cause is the stored charge. The zero state response needs an input, and there is none.",
      },
    },
    {
      id: "solve",
      title: "Solve one",
      lines: [
        {
          say: "Take this equation. At time zero, y is one, and its slope is zero.",
          cue: "parts:total",
          formula: "\\ddot y + 3\\dot y + 2y = 4u(t)",
        },
        {
          say: "Write s for each derivative, and leave the input out. The roots tell you the exponentials.",
          cue: "parts:store",
          formula: "s^2 + 3s + 2 = 0 \\;\\Rightarrow\\; s = -1, -2",
        },
        {
          say: "For zero input, find the two constants from the starting values: y is one, slope is zero.",
          cue: "parts:store",
          formula: "y_{zi} = 2e^{-t} - e^{-2t}",
        },
        {
          say: "For zero state, find the end first. Nothing changes there, so two y is four, and y is two.",
          cue: "parts:input",
          formula: "2y = 4 \\;\\Rightarrow\\; y(\\infty) = 2",
        },
        {
          say: "Add the same two exponentials. Now both starting values are zero, and that gives the constants.",
          cue: "parts:input",
          formula: "y_{zs} = 2 - 4e^{-t} + 2e^{-2t}",
        },
      ],
      stop: {
        question: "What is the total response here?",
        choices: [
          "$2 - 2e^{-t} + e^{-2t}$",
          "$2 - 4e^{-t} + 2e^{-2t}$",
          "$2 + 6e^{-t} - 3e^{-2t}$",
          "$2e^{-t} - e^{-2t}$",
        ],
        answer: 0,
        because:
          "Add $2e^{-t} - e^{-2t}$ and $2 - 4e^{-t} + 2e^{-2t}$. Check: at $t = 0$ it is $2 - 2 + 1 = 1$.",
      },
    },
    {
      id: "damping",
      title: "The roots show the damping",
      lines: [
        {
          say: "The roots also say how the system moves. Two different real roots: it creeps to its end, and is overdamped.",
          cue: "damping:over",
        },
        {
          say: "Two equal roots: it is critically damped. That is the fastest way without going too far.",
          cue: "damping:critical",
          formula: "\\alpha = \\omega_0",
        },
        {
          say: "Complex roots: it goes too far, and swings until it settles. That is underdamped.",
          cue: "damping:under",
          formula: "s = -\\alpha \\pm j\\omega_d",
        },
        {
          say: "For a series circuit, compare these two numbers. If alpha is bigger it is overdamped, if smaller, underdamped.",
          text: "For a series circuit, compare these two numbers. If $\\alpha$ is bigger it is overdamped, if smaller, underdamped.",
          cue: "roots",
          formula:
            "\\alpha = \\dfrac{R}{2L} \\qquad \\omega_0 = \\dfrac{1}{\\sqrt{LC}}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Write one Kirchhoff equation, and replace the current, until only one unknown is left.",
          cue: "write:2",
        },
        {
          say: "Find the roots. Every root gives one exponential. If two are equal, the second one gets a factor t.",
          cue: "write:3",
        },
        {
          say: "For zero input, set the input to zero, and use the real starting values.",
          cue: "write:4",
        },
        {
          say: "For zero state, use the input, but set all starting values to zero.",
          cue: "write:5",
        },
        {
          say: "Add both, and check the sum at time zero. It has to give back the starting value.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [a, b] = rand.of([
      [1, 3],
      [2, 5],
      [1, 4],
      [3, 4],
    ]);
    const twin = rand.of([3, 4, 5]);
    const push = rand.of([2, 3, 5]);
    const henry = rand.of([1, 2]);
    const micro = rand.of([0.25, 0.04]);
    const critical = 2 * Math.sqrt(henry / micro);
    const show = (value: number) => Number(value.toFixed(2));
    const first = rand.of([2, 4, 6]);
    return [
      order(
        rand,
        "You want the equation of a series RLC circuit in $v$. Put the steps in order.",
        [
          "Write KVL around the loop",
          "Replace $i$ by $C\\,dv/dt$",
          "Sort the terms: $\\ddot v$, $\\dot v$, $v$",
          "Read the order from the highest derivative",
        ],
        "The trick is always the same: get rid of every unknown except the one you are asked for.",
      ),
      number(
        `$\\ddot y + ${2 * twin}\\dot y + ${twin * twin}y = 0$ has two equal roots, so $y = (A + Bt)e^{-${twin}t}$. It starts with $y(0) = ${first}$ and $\\dot y(0) = 0$. How big is $B$?`,
        twin * first,
        "",
        `$y(0) = A = ${first}$. The slope at zero is $B - ${twin}A = 0$, so $B = ${twin} \\times ${first} = ${twin * first}$.`,
      ),
      number(
        `$\\ddot y + ${a + b}\\dot y + ${a * b}y = ${a * b * push}u(t)$. Where does $y$ end after a long time?`,
        push,
        "",
        `In the end all derivatives are zero: $${a * b}y = ${a * b * push}$, so $y = ${push}$.`,
      ),
      number(
        `A system has the zero input response $y(t) = Ae^{-t} + Be^{-2t}$, with $y(0) = ${first}$ and $\\dot y(0) = 0$. How big is $A$?`,
        2 * first,
        "",
        `$A + B = ${first}$ and $-A - 2B = 0$. So $A = -2B$, which gives $B = -${first}$ and $A = ${2 * first}$.`,
      ),
      sort(
        rand,
        "Which answer is it?",
        {
          "Zero input": [
            "The input is off, the capacitor is charged",
            "It comes only from the starting values",
          ],
          "Zero state": [
            "The input is on, the capacitor is empty",
            "All starting values are set to zero",
          ],
        },
        "Zero input means no input. Zero state means nothing is stored.",
      ),
      number(
        `A series circuit has $L$ = ${henry} H and $C$ = ${micro} F. For which $R$ is it critically damped, in Ω?`,
        critical,
        "Ω",
        `$R/2L = 1/\\sqrt{LC}$ gives $R = 2\\sqrt{L/C} = 2\\sqrt{${henry}/${micro}} = ${show(critical)}$ Ω.`,
      ),
      choice(
        rand,
        "A second order system has the roots $-2 \\pm j5$. What does its answer to a step do?",
        [
          "It goes too far, swings, and settles",
          "It creeps up without going too far",
          "It swings forever with the same height",
          "It swings more and more",
        ],
        "The $j5$ makes it swing, and the $-2$ makes the swing die out with $e^{-2t}$.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [a, b, end] = rand.of([
        [1, 2, 2],
        [1, 2, 3],
        [1, 3, 4],
        [2, 3, 2],
        [2, 3, 3],
      ]);
      const force = a * b * end;
      const e = (n: number) => `e^{-${n === 1 ? "" : n}t}`;
      // y(0) = b - a, slope 0: A + B = b - a and aA + bB = 0 give A = b, B = -a.
      const start = b - a;
      // Zero state: A + B = -end and aA + bB = 0.
      const inputA = (-end * b) / (b - a);
      const inputB = (end * a) / (b - a);
      const term = (n: number, tail: string, first = false) =>
        `${n < 0 ? "-" : first ? "" : "+"} ${Math.abs(n) === 1 ? "" : Number(Math.abs(n).toFixed(2))}${tail}`.trim();
      return {
        ask: `A system follows $\\ddot y + ${a + b}\\dot y + ${a * b}y = ${force}u(t)$, with $y(0) = ${start}$ and $\\dot y(0) = 0$. Find the zero input response, the zero state response and the total response.`,
        guide: [
          [
            1,
            `$s^2 + ${a + b}s + ${a * b} = 0$ gives $s = -${a}$ and $s = -${b}$`,
          ],
          [
            1,
            `Zero input: $A + B = ${start}$ and $${a === 1 ? "" : a}A + ${b}B = 0$, so $y_{zi} = ${term(b, e(a), true)} ${term(-a, e(b))}$`,
          ],
          [
            1,
            `Zero state: $y(\\infty) = ${force}/${a * b} = ${end}$, with zero starting values $y_{zs} = ${end} ${term(inputA, e(a))} ${term(inputB, e(b))}$`,
          ],
          [
            1,
            `Total: $y = ${end} ${term(inputA + b, e(a))} ${term(inputB - a, e(b))}$. At $t = 0$ it gives ${start}`,
          ],
        ],
      };
    },
    () => ({
      ask: "In the circuit, the input is $v_s$ and the output is the capacitor voltage $v$. Find the differential equation of the system. What is its order, and why?",
      guide: [
        [1, "KVL: $L\\,di/dt + Ri + v = v_s$"],
        [1, "The same current fills the capacitor: $i = C\\,dv/dt$"],
        [1, "$LC\\,\\ddot v + RC\\,\\dot v + v = v_s$"],
        [
          1,
          "Second order: the highest derivative is the second, because the coil and the capacitor both store energy",
        ],
      ],
      figure: {
        label:
          "A source, a coil L, a resistor R and a capacitor C in one loop.",
        draw: loop,
      },
    }),
  ],
  past: {
    test: ["535c638e-7740-4675-b3f3-5dd42064da84"],
    final: [
      "ab6a5924-7a47-4004-b523-08bb76bb69b1",
      "607b7bc0-5a22-4964-8944-358e59d84c60",
      "5885ac0a-7e91-461d-a7a3-870cbabbfff6",
      "39d03c27-7e51-4ac4-8f75-cb71f1815097",
      "8cc6203e-7ef2-4bcc-8bc4-8bd4e03dcadf",
      "6b06ef5a-2fb2-4ba0-b6a3-f2947ad1bde0",
    ],
  },
};
export default lesson;
