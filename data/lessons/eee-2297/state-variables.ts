import {
  arrow,
  box,
  coil,
  dot,
  line,
  path,
  placeIn,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { axes, condenser, pieces, type Frame } from "./parts";

/** A coil that feeds a capacitor and a resistor beside each other. */
const circuit = [
  source(80, 100, 230, "v_s", { down: true, part: "source" }),
  coil(80, 100, 260, "L", { part: "coil" }),
  arrow(270, 78, 330, 78, { part: "coil", tone: "action" }),
  text(300, 48, "i", { part: "coil", tone: "action" }),
  dot(340, 100),
  dot(340, 330),
  condenser(340, 100, 230, "C", { part: "cap" }),
  text(300, 215, "v", { part: "cap", tone: "action", at: "end" }),
  line(340, 100, 520, 100),
  resistor(520, 100, 230, "R", { down: true, part: "ohm" }),
  line(80, 330, 520, 330),
  text(600, 125, "+", { part: "out" }),
  text(600, 215, "v_o", { part: "out" }),
  text(600, 305, "−", { part: "out" }),
];

const plane: Frame = { at: [90, 40, 500, 300], x: [-1, 1], y: [-0.7, 0.8] };

/** The two brackets around a matrix. */
const brackets = (
  [from, to]: [number, number],
  [top, bottom]: [number, number],
  part?: string,
) =>
  path(
    `M${from + 14} ${top}H${from}V${bottom}H${from + 14}M${to - 14} ${top}H${to}V${bottom}H${to - 14}`,
    { part },
  );

const matrix = (rows: (string | number)[][], gap = "") =>
  `\\begin{bmatrix}${rows.map((row) => row.join(" & ")).join(` \\\\${gap} `)}\\end{bmatrix}`;
/** Fractions below each other need more room. */
const wide = "[7pt]";

const lesson: Lesson = {
  id: "state-variables",
  course: "EEE 2297",
  title: "State variables and state equations",
  topics: [
    "State variable-basic concept",
    "Static equation and time domain solution",
  ],
  asked:
    "In eight of the nine finals, for 2 to 5 marks a part, and in the class test of 2023. Write the state equations of a circuit, or turn matrices into a transfer function.",
  recap: "write",
  stages: {
    circuit: {
      label:
        "A source feeds a coil L. Behind it a capacitor C and a resistor R are side by side. The coil current is i, the capacitor voltage is v.",
      draw: circuit,
    },
    blocks: {
      label:
        "The input u goes into a box with the states x inside, and the output y comes out. The states also act back on themselves.",
      draw: [
        text(40, 210, "u"),
        arrow(65, 210, 146, 210, { part: "in" }),
        text(108, 175, "B", { part: "in", tone: "action" }),
        box(150, 150, 210, 120, ["states x", "i, v"], { part: "state" }),
        arrow(363, 210, 566, 210, { part: "out" }),
        text(465, 175, "C", { part: "out", tone: "action" }),
        text(610, 210, "y"),
        path("M330 150V80H180V146", { part: "back" }),
        path("M174 133L180 146L186 133", { part: "back" }),
        text(255, 45, "A", { part: "back", tone: "action" }),
        path("M100 210V340H510V220", { part: "past", dashed: true }),
        text(300, 372, "D", { part: "past", tone: "action" }),
      ],
    },
    space: {
      label:
        "Two axes, the coil current i and the capacitor voltage v. One point is the state now. From there it winds towards zero, where nothing moves.",
      draw: [
        axes(plane),
        text(610, 235, "i"),
        text(365, 40, "v"),
        pieces(
          plane,
          Array.from({ length: 90 }, (_, k): [number, number] => {
            const t = 0.6 + k * 0.15;
            const size = Math.exp(-0.25 * t);
            return [size * Math.cos(t), size * Math.sin(t)];
          }),
          { part: "way", tone: "action" },
        ),
        dot(...placeIn(plane)(0.71, 0.486), { part: "now" }),
        text(536, 90, "now", { part: "now", at: "start" }),
      ],
    },
    letters: {
      head: ["Matrix", "What it says"],
      rows: [
        ["$A$", "how the states change each other"],
        ["$B$", "how the input changes them"],
        ["$C$", "how the output reads them"],
        ["$D$", "what the input gives directly"],
      ],
    },
    swap: {
      label:
        "Left, a matrix with a and b above c and d. Right, a and d have changed places, and b and c have a minus.",
      draw: [
        brackets([60, 270], [90, 310]),
        text(110, 140, "a", { part: "diagonal", tone: "action" }),
        text(220, 140, "b", { part: "others" }),
        text(110, 260, "c", { part: "others" }),
        text(220, 260, "d", { part: "diagonal", tone: "action" }),
        path("M128 158L204 242", { part: "diagonal", dashed: true }),
        arrow(300, 200, 370, 200),
        brackets([400, 620], [90, 310]),
        text(455, 140, "d", { part: "diagonal", tone: "action" }),
        text(565, 140, "−b", { part: "others" }),
        text(455, 260, "−c", { part: "others" }),
        text(565, 260, "a", { part: "diagonal", tone: "action" }),
        text(510, 355, "divided by ad − bc", { part: "divide" }),
      ],
    },
    read: {
      label:
        "The fraction 2s plus 5 over s squared plus 6s plus 8. Its lower numbers stand in the last row of A as minus 8 and minus 6. Its upper numbers stand in C as 5 and 2.",
      draw: [
        text(300, 40, "2", { part: "upper", tone: "action" }),
        text(332, 40, "s +", { at: "middle" }),
        text(378, 40, "5", { part: "upper", tone: "action" }),
        line(230, 72, 450, 72),
        text(268, 108, "s^2 +"),
        text(318, 108, "6", { part: "lower", tone: "action" }),
        text(352, 108, "s +"),
        text(398, 108, "8", { part: "lower", tone: "action" }),
        text(50, 270, "A ="),
        brackets([90, 310], [195, 345]),
        text(145, 235, "0", { part: "ones" }),
        text(250, 235, "1", { part: "ones" }),
        text(145, 305, "−8", { part: "lower", tone: "action" }),
        text(250, 305, "−6", { part: "lower", tone: "action" }),
        text(410, 270, "C ="),
        brackets([450, 630], [235, 305]),
        text(495, 270, "5", { part: "upper", tone: "action" }),
        text(585, 270, "2", { part: "upper", tone: "action" }),
      ],
    },
    better: {
      points: [
        "Many inputs and outputs at once",
        "Starting values are part of it",
        "Shows what happens inside",
        "Also for nonlinear and time variant systems",
        "Made for computers",
      ],
    },
    write: {
      steps: [
        "States: each $i_L$ and each $v_C$",
        "KVL with each $L$, KCL at each $C$",
        "$\\dot x = Ax + Bu, \\quad y = Cx + Du$",
        "$G(s) = C(sI - A)^{-1}B + D$",
        "Poles: $\\det(sI - A) = 0$",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What the circuit remembers",
      lines: [
        {
          say: "Stop the time for a moment. What must you know about this circuit to say how it goes on?",
          cue: "circuit",
        },
        {
          say: "The current of the coil, and the voltage of the capacitor. There the energy is stored. They are the state variables.",
          cue: "circuit:coil,cap",
        },
        {
          say: "So the state is the smallest set of values that, together with the input, fixes everything that follows.",
          cue: "blocks:state",
          formula: "x = " + matrix([["i"], ["v"]]),
        },
        {
          say: "Draw one axis for each state, and you have the state space. The circuit is always at one point of it, and moves along a path.",
          cue: "space:way,now",
          formula: "",
        },
      ],
      stop: {
        question: "Which of these is a good state variable?",
        choices: [
          "The voltage of a resistor",
          "The source voltage",
          "The voltage of a capacitor",
          "The current of a capacitor",
        ],
        answer: 2,
        because:
          "It can’t jump, because it stands for stored energy. The current of a capacitor can jump at any time.",
      },
    },
    {
      id: "equations",
      title: "Write the equations",
      lines: [
        {
          say: "Every state gets one equation, with its derivative on the left. For the coil use the voltage law around the loop.",
          cue: "circuit:source,coil,cap",
          formula: "L\\dot i = v_s - v",
        },
        {
          say: "For the capacitor use the current law at its node. The coil current splits into two.",
          cue: "circuit:coil,cap,ohm",
          formula: "C\\dot v = i - \\dfrac{v}{R}",
        },
        {
          say: "On the right there may only be states and inputs. Now sort the factors into two matrices.",
          cue: "circuit:source,coil,cap,ohm",
          formula:
            matrix([["\\dot i"], ["\\dot v"]]) +
            " = " +
            matrix(
              [
                [0, "-\\frac1L"],
                ["\\frac1C", "-\\frac{1}{RC}"],
              ],
              wide,
            ) +
            matrix([["i"], ["v"]]) +
            " + " +
            matrix([["\\frac1L"], [0]], wide) +
            "v_s",
        },
        {
          say: "The output needs a line of its own. Here it is just v.",
          cue: "circuit:out,cap",
          formula:
            "v_o = " +
            matrix([[0, 1]]) +
            matrix([["i"], ["v"]]) +
            " + 0 \\cdot v_s",
        },
        {
          say: "Every linear circuit can be written like this. The four matrices are called A, B, C and D.",
          cue: "blocks:in,back,out,past",
          formula: "\\dot x = Ax + Bu \\qquad y = Cx + Du",
        },
        {
          say: "A says how the states change each other. B brings the input in, and C reads the output.",
          cue: "letters",
        },
      ],
    },
    {
      id: "back",
      title: "From matrices to a transfer function",
      lines: [
        {
          say: "Start from rest, and take the Laplace transform. Every derivative becomes a factor s.",
          cue: "blocks:state,in,back",
          formula: "sX = AX + BU",
        },
        {
          say: "Bring X to one side. We can't divide by a matrix, so we use its inverse.",
          cue: "blocks:state,in,back",
          formula: "X = (sI - A)^{-1}BU",
        },
        {
          say: "Put this into the output equation, and divide by the input.",
          cue: "blocks:out,past",
          formula: "G(s) = C(sI - A)^{-1}B + D",
        },
        {
          say: "The inverse of a two by two matrix is easy. Swap the diagonal, turn the other two signs, and divide by the determinant.",
          cue: "swap:diagonal,others",
          formula:
            matrix([
              ["a", "b"],
              ["c", "d"],
            ]) +
            "^{-1} = \\dfrac{1}{ad - bc}" +
            matrix([
              ["d", "-b"],
              ["-c", "a"],
            ]),
        },
        {
          say: "This determinant is the denominator of G. So its zeros are the poles of the system.",
          cue: "swap:divide",
          formula: "\\det(sI - A) = 0",
        },
        {
          say: "In time, the solution looks like one number would: the start dies out, and the input is convolved with it.",
          cue: "blocks:state,in,back",
          formula: "x(t) = e^{At}x(0) + e^{At}B * u(t)",
        },
      ],
      stop: {
        question:
          "$A = " +
          matrix([
            ["-1", 0],
            [0, "-4"],
          ]) +
          "$. Where are the poles?",
        choices: [
          "At $-1$ and $-4$",
          "At $1$ and $4$",
          "At $0$ and $4$",
          "At $-5$ only",
        ],
        answer: 0,
        because:
          "$sI - A$ has $s + 1$ and $s + 4$ on its diagonal. Its determinant is $(s + 1)(s + 4)$.",
      },
    },
    {
      id: "forward",
      title: "The other way round",
      lines: [
        {
          say: "Now a transfer function is given, and you want the matrices. Take this one.",
          cue: "read",
          formula: "G(s) = \\dfrac{2s + 5}{s^2 + 6s + 8}",
        },
        {
          say: "The lower numbers go into the last row of A, backwards and with a minus. Above them stand zero and one.",
          cue: "read:lower,ones",
          formula:
            "A = " +
            matrix([
              [0, 1],
              ["-8", "-6"],
            ]) +
            " \\qquad B = " +
            matrix([[0], [1]]),
        },
        {
          say: "The upper numbers go into C, also backwards. D is zero, because the top has a lower power.",
          cue: "read:upper",
          formula: "C = " + matrix([[5, 2]]) + " \\qquad D = 0",
        },
        {
          say: "Why do this at all? A transfer function has one input, one output, and starts from rest. States can do more.",
          cue: "better",
          formula: "",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Name the states first: one for each coil, and one for each capacitor.",
          cue: "write:1",
        },
        {
          say: "Then one Kirchhoff equation for each. Remove every current and voltage that is not a state or an input.",
          cue: "write:2",
        },
        {
          say: "Write the matrices with their names, and don't forget the output line.",
          cue: "write:3",
        },
        {
          say: "For the transfer function, show s I minus A, its determinant, and its inverse. Each earns marks.",
          text: "For the transfer function, show $sI - A$, its determinant, and its inverse. Each earns marks.",
          cue: "write:4",
        },
        {
          say: "The poles come from the determinant alone.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [r, c] = rand.of([
      [2, 0.25],
      [4, 0.05],
      [5, 0.1],
      [10, 0.02],
    ]);
    const [p, q] = rand.of([
      [1, 5],
      [2, 3],
      [2, 6],
      [3, 4],
    ]);
    const top = rand.of([3, 7, 9]);
    const a = rand.of([1, 2]);
    const d = rand.of([3, 5]);
    const b = rand.of([2, 4]);
    return [
      order(
        rand,
        "You want the state equations of a circuit. Put the steps in order.",
        [
          "Choose $i_L$ and $v_C$ as the states",
          "Write KVL for the coil and KCL for the capacitor",
          "Remove everything that is no state and no input",
          "Solve for the derivatives",
          "Read off the matrices",
        ],
        "The derivatives stand alone on the left. Only then can you see $A$ and $B$.",
      ),
      number(
        `A capacitor of ${c} F and a resistor of ${r} Ω are side by side, fed by a current $i$. Its equation is $\\dot v = \\frac{i}{C} + a_{22}v$. How big is $a_{22}$?`,
        -1 / (r * c),
        "",
        `$C\\dot v = i - v/R$, so $a_{22} = -1/RC = -1/(${r} \\times ${c}) = ${Number((-1 / (r * c)).toFixed(3))}$.`,
      ),
      number(
        `$G(s) = \\dfrac{s + ${top}}{s^2 + ${p + q}s + ${p * q}}$. Its $A$ has the first row 0, 1. What is the first number of the second row?`,
        -p * q,
        "",
        `The last row holds the lower numbers backwards and with a minus: $-${p * q}$ and $-${p + q}$.`,
      ),
      choice(
        rand,
        `And what is $C$ for $G(s) = \\dfrac{s + ${top}}{s^2 + ${p + q}s + ${p * q}}$, with $B$ = [0; 1]?`,
        [
          `$[\\,${top} \\;\\; 1\\,]$`,
          `$[\\,1 \\;\\; ${top}\\,]$`,
          `$[\\,-${top} \\;\\; -1\\,]$`,
          `$[\\,${p * q} \\;\\; ${p + q}\\,]$`,
        ],
        `The upper numbers go in backwards: first ${top}, then the 1 in front of $s$.`,
      ),
      number(
        `$A = ${matrix([
          [`-${a}`, b],
          [0, `-${d}`],
        ])}$. One pole is at $-${a}$. Where is the other one?`,
        -d,
        "",
        `$\\det(sI - A) = (s + ${a})(s + ${d}) - 0$. The ${b} is multiplied by zero, so it doesn’t matter for the poles.`,
      ),
      sort(
        rand,
        "What can each description do?",
        {
          "Only states": [
            "Several inputs and outputs in one model",
            "Starting values that are not zero",
          ],
          "Transfer function too": [
            "The poles of a linear system",
            "The answer to one input, from rest",
          ],
        },
        "A transfer function is one fraction from one input to one output, with all starting values zero.",
      ),
    ];
  },
  written: [
    (rand) => {
      const l = rand.of([0.5, 0.2, 0.1]);
      const c = rand.of([0.5, 0.25]);
      const r = rand.of([2, 4]);
      const n = (value: number) => Number(value.toFixed(3));
      return {
        ask: `In the circuit, $L$ = ${l} H, $C$ = ${c} F and $R$ = ${r} Ω. The states are $i$ and $v$, and the output is $v_o$. Find the state space model.`,
        guide: [
          [1, `Coil, KVL: $${l}\\,\\dot i = v_s - v$`],
          [1, `Capacitor, KCL: $${c}\\,\\dot v = i - v/${r}$`],
          [
            1,
            `$A = ${matrix([
              [0, n(-1 / l)],
              [n(1 / c), n(-1 / (r * c))],
            ])}$, $\\; B = ${matrix([[n(1 / l)], [0]])}$`,
          ],
          [1, `$C = ${matrix([[0, 1]])}$, $\\; D = 0$, because $v_o = v$`],
        ],
        figure: {
          label:
            "A source feeds a coil L. Behind it a capacitor C and a resistor R are side by side.",
          draw: circuit,
        },
      };
    },
    (rand) => {
      const [p, q] = rand.of([
        [1, 2],
        [1, 3],
        [2, 4],
      ]);
      const gain = rand.of([3, 5]);
      return {
        ask: `Derive $G(s) = C(sI - A)^{-1}B + D$. Then find it for $A = ${matrix(
          [
            [0, 1],
            [-p * q, -(p + q)],
          ],
        )}$, $B = ${matrix([[0], [1]])}$, $C = ${matrix([[gain, 0]])}$ and $D = 0$.`,
        guide: [
          [1, "Laplace, from rest: $sX = AX + BU$, so $X = (sI - A)^{-1}BU$"],
          [1, "$Y = CX + DU$, and $G = Y/U = C(sI - A)^{-1}B + D$"],
          [
            1,
            `$\\det(sI - A) = s(s + ${p + q}) + ${p * q} = s^2 + ${p + q}s + ${p * q}$`,
          ],
          [1, `$G(s) = \\dfrac{${gain}}{s^2 + ${p + q}s + ${p * q}}$`],
        ],
      };
    },
  ],
  past: {
    test: ["9bc7c6b2-6806-4e4e-a91d-41f9c4f19b0a"],
    final: [
      "6783e08b-8af8-4840-9877-39d6c818f637",
      "ebeaa5eb-5ae9-4ce4-b83f-845d8e698caf",
      "9db590c9-ea9e-4c63-bc90-5440ead89567",
      "33504680-3b78-4be6-8ff8-ad848c236f94",
      "5d628178-b404-461e-bbd9-4e8869f8617b",
      "1038d61c-72b6-4530-bb47-0a49bc7e8a16",
    ],
  },
};
export default lesson;
