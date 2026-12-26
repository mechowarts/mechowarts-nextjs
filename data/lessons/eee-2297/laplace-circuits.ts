import {
  arrow,
  box,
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
import { battery, condenser } from "./parts";

const lesson: Lesson = {
  id: "laplace-circuits",
  course: "EEE 2297",
  title: "Circuits with Laplace, and the way back to time",
  topics: ["Inverse transform", "Solution of system equations"],
  asked:
    "In seven of the nine finals, for 3 or 4 marks a part, and in two class tests for 7 or 8. Find a current or voltage after switching, or go back from s to time.",
  recap: "write",
  stages: {
    detour: {
      label:
        "Four boxes. From the circuit in time to its answer in time there is a hard way on top. The detour goes down to s, does algebra there, and comes up again.",
      draw: [
        box(20, 50, 220, 90, "equation in t", { part: "start" }),
        box(440, 50, 220, 90, "i(t)", { part: "answer", tone: "action" }),
        arrow(244, 95, 436, 95, { part: "hard", dashed: true }),
        text(340, 60, "long", { part: "hard" }),
        box(20, 290, 220, 90, "algebra in s", { part: "below" }),
        box(440, 290, 220, 90, "I(s)", { part: "below" }),
        arrow(130, 144, 130, 286, { part: "down" }),
        text(150, 215, "transform", { part: "down", at: "start" }),
        arrow(244, 335, 436, 335, { part: "below" }),
        arrow(550, 286, 550, 144, { part: "up" }),
        text(530, 215, "back", { part: "up", at: "end" }),
      ],
    },
    models: {
      label:
        "Left, a coil s L in series with a small source L i zero. Right, a capacitor one over s C in series with a source v zero over s.",
      draw: [
        coil(150, 30, 170, "sL", { down: true, part: "coil" }),
        source(150, 200, 170, "", {
          down: true,
          part: "current",
          tone: "action",
        }),
        path("M150 291v18m-9 -9h18M141 271h18", {
          part: "current",
          tone: "action",
        }),
        text(196, 285, "L i(0)", {
          part: "current",
          tone: "action",
          at: "start",
        }),
        [105, 405].map((x) => [
          arrow(x, 50, x, 115),
          text(x - 20, 82, "I", { at: "end" }),
        ]),
        condenser(450, 30, 170, "1/sC", { part: "cap" }),
        source(450, 200, 170, "", {
          down: true,
          part: "voltage",
          tone: "action",
        }),
        path("M450 262v18m-9 -9h18M441 300h18", {
          part: "voltage",
          tone: "action",
        }),
        text(496, 285, "v(0)/s", {
          part: "voltage",
          tone: "action",
          at: "start",
        }),
      ],
    },
    circuit: {
      label:
        "One loop: a source of twelve over s, a resistor of six ohms, a coil of s, and a capacitor of five over s.",
      draw: [
        source(110, 90, 240, "", { down: true, part: "source" }),
        text(66, 210, "12/s", { part: "source", at: "end" }),
        resistor(110, 90, 200, "6", { part: "loads" }),
        coil(310, 90, 220, "s", { part: "loads" }),
        condenser(530, 90, 240, "5/s", { part: "loads" }),
        line(110, 330, 530, 330),
        arrow(250, 210, 390, 210, { part: "current", tone: "action" }),
        text(320, 180, "I(s)", { part: "current", tone: "action" }),
      ],
    },
    cover: {
      head: ["Pole", "The rest", "Value"],
      rows: [
        ["$s = -1$", "$12/(s + 5)$", "$A = 3$"],
        ["$s = -5$", "$12/(s + 1)$", "$B = -3$"],
      ],
    },
    answer: {
      label:
        "The current. It starts at zero, rises quickly to its highest value, and dies out slowly.",
      draw: graph({
        at: [80, 60, 530, 270],
        x: [0, 5],
        y: [0, 2],
        xName: "t (s)",
        yName: "i (A)",
        xMarks: [1, 2, 3],
        yMarks: [1],
        curves: [
          {
            f: (t) => 3 * (Math.exp(-t) - Math.exp(-5 * t)),
            tone: "action",
            part: "i",
          },
        ],
      }),
    },
    swing: {
      label: "A sine that dies out, between two curves that go down to zero.",
      draw: graph({
        at: [80, 60, 530, 270],
        x: [0, 3],
        y: [-0.6, 1],
        xName: "t",
        curves: [
          {
            f: (t) => Math.exp(-t),
            dashed: true,
            tone: "soft",
            part: "edge",
          },
          {
            f: (t) => -Math.exp(-t),
            dashed: true,
            tone: "soft",
            part: "edge",
          },
          {
            f: (t) => Math.exp(-t) * Math.sin(6 * t),
            tone: "action",
            part: "wave",
          },
        ],
      }),
    },
    forms: {
      head: ["In $s$", "In time"],
      rows: [
        ["$1/(s + a)$", "$e^{-at}$"],
        ["$1/(s + a)^2$", "$t\\,e^{-at}$"],
        [
          "$\\frac{\\omega}{(s + a)^2 + \\omega^2}$",
          "$e^{-at}\\sin \\omega t$",
        ],
        ["$\\frac{s + a}{(s + a)^2 + \\omega^2}$", "$e^{-at}\\cos \\omega t$"],
      ],
    },
    rules: {
      head: ["In time", "In $s$"],
      rows: [
        ["$y'$", "$sY - y(0)$"],
        ["$y''$", "$s^2Y - s\\,y(0) - y'(0)$"],
        ["$\\int_0^t y\\,d\\tau$", "$Y/s$"],
      ],
    },
    write: {
      steps: [
        "Source: $12$ V becomes $12/s$",
        "$L \\to sL$, $\\;C \\to 1/(sC)$",
        "Starting values as sources",
        "Solve for $I(s)$ or $V(s)$",
        "Split it, and go back to time",
        "Check $t = 0$ and $t \\to \\infty$",
      ],
    },
  },
  scenes: [
    {
      id: "detour",
      title: "A detour that is shorter",
      lines: [
        {
          say: "A circuit with a coil and a capacitor gives a differential equation. To solve it in time takes long.",
          cue: "detour:start,hard,answer",
        },
        {
          say: "So take a detour through s. There a derivative is only a multiplication, and you solve with plain algebra.",
          cue: "detour:start,down,below",
        },
        {
          say: "Then you come back to time. The way back is where most marks are.",
          cue: "detour:below,up,answer",
        },
      ],
    },
    {
      id: "circuit",
      title: "The circuit in s",
      lines: [
        {
          say: "You can even transform the drawing. A coil becomes s L, and a capacitor one over s C. A resistor stays the same.",
          cue: "models:coil,cap",
        },
        {
          say: "What was stored at the start becomes a source. For the coil it is L times the starting current, and it drives the same way.",
          cue: "models:coil,current",
          formula: "V = sL\\,I - L\\,i(0^-)",
        },
        {
          say: "For the capacitor it is the starting voltage over s, like a small battery.",
          cue: "models:cap,voltage",
          formula: "V = \\dfrac{I}{sC} + \\dfrac{v(0^-)}{s}",
        },
        {
          say: "An example without stored energy. At time zero a switch puts twelve volts on these three parts.",
          text: "An example without stored energy. At $t = 0$ a switch puts 12 V on 6 Ω, 1 H and 0.2 F.",
          cue: "circuit:source,loads",
          formula: "V(s) = \\dfrac{12}{s}",
        },
        {
          say: "It is one loop. So the current is the voltage over the sum of the impedances.",
          cue: "circuit:current,source,loads",
          formula: "I = \\dfrac{12/s}{6 + s + 5/s} = \\dfrac{12}{s^2 + 6s + 5}",
        },
      ],
      stop: {
        question:
          "A capacitor of 0.5 F has no voltage at the start. What does it become in $s$?",
        choices: ["$0.5s$", "$2/s$", "$0.5/s$", "$2s$"],
        answer: 1,
        because:
          "$\\dfrac{1}{sC} = \\dfrac{1}{0.5s} = \\dfrac{2}{s}$. $0.5s$ would be a coil of 0.5 H.",
      },
    },
    {
      id: "split",
      title: "Partial fractions",
      lines: [
        {
          say: "To go back, factor the bottom, and split the fraction. Each part then belongs to one pole.",
          cue: "cover:0",
          formula:
            "\\dfrac{12}{(s + 1)(s + 5)} = \\dfrac{A}{s + 1} + \\dfrac{B}{s + 5}",
        },
        {
          say: "To find A, cover its own factor, and put minus one into the rest. Twelve over four is three.",
          cue: "cover:1",
        },
        {
          say: "Do the same for B, with minus five.",
          cue: "cover:2",
        },
        {
          say: "Each part is an exponential. The current rises fast, and then dies out.",
          cue: "answer",
          formula: "i(t) = 3(e^{-t} - e^{-5t})\\,u(t)",
        },
      ],
    },
    {
      id: "complex",
      title: "When it swings",
      lines: [
        {
          say: "Sometimes the bottom has no real roots. Then don't factor it. Complete the square.",
          cue: "swing:wave,edge",
          formula: "s^2 + 2s + 37 = (s + 1)^2 + 6^2",
        },
        {
          say: "That is a sine that dies out. The top must hold omega, here six. Many students forget the one sixth.",
          cue: "swing:wave",
          formula:
            "\\dfrac{1}{(s + 1)^2 + 6^2} \\;\\to\\; \\tfrac{1}{6}e^{-t}\\sin 6t",
        },
        {
          say: "With an s on top, build s plus a first. That part is a cosine, and the rest is a sine.",
          cue: "forms",
        },
        {
          say: "Next to a real pole, the square gets two unknowns on top.",
          cue: "forms",
          formula: "\\dfrac{A}{s + 4} + \\dfrac{Bs + C}{(s + 1)^2 + 6^2}",
        },
      ],
      stop: {
        question: "Which signal belongs to $\\dfrac{6}{(s + 1)^2 + 4}$?",
        choices: [
          "$6e^{-t}\\sin 2t$",
          "$6e^{-t}\\cos 2t$",
          "$3e^{-t}\\sin 4t$",
          "$3e^{-t}\\sin 2t$",
        ],
        answer: 3,
        because:
          "$\\omega^2 = 4$, so $\\omega = 2$. The sine needs a 2 on top, and $6 = 3 \\times 2$.",
      },
    },
    {
      id: "equation",
      title: "Only an equation",
      lines: [
        {
          say: "Without a circuit, use these rules on each term. The starting values go in at once, so no constants are left over.",
          cue: "rules:2",
        },
        {
          say: "An integral over time becomes a division by s. Here y starts at zero. Multiply the whole line by s, and solve for Y.",
          text: "An integral over time becomes a division by $s$. Here $y(0) = 0$. Multiply the whole line by $s$, and solve for $Y$.",
          cue: "rules",
          formula:
            "\\begin{gathered} y' + 4y + 3\\textstyle\\int_0^t y\\,d\\tau = u(t) \\\\ sY + 4Y + 3Y/s = 1/s \\end{gathered}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the circuit again with its values in s. That drawing earns the first mark.",
          cue: "write:3",
        },
        {
          say: "Find the current or voltage as one fraction, with no number in front of the highest power of s.",
          cue: "write:4",
        },
        {
          say: "Split it: cover up for real poles, complete the square for complex ones.",
          cue: "write:5",
        },
        {
          say: "At the end, put in time zero, and a very long time. Both have to fit the circuit.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const a = rand.of([1, 2]);
    const b = a + rand.of([2, 3, 4]);
    const share = rand.of([2, 3, 5]);
    const top = share * (b - a);
    const more = rand.of([2, 3, 4]);
    const henry = rand.of([0.5, 2, 3]);
    const amp = rand.of([2, 4]);
    const farad = rand.of([0.1, 0.2, 0.25]);
    const s = rand.of([1, 2]);
    const [d, w] = rand.of([
      [1, 3],
      [2, 5],
      [3, 4],
      [1, 5],
    ]);
    return [
      number(
        `$\\dfrac{${top}}{(s + ${a})(s + ${b})} = \\dfrac{A}{s + ${a}} + \\dfrac{B}{s + ${b}}$. How big is $A$?`,
        share,
        "",
        `Cover $(s + ${a})$, and put $s = -${a}$ into the rest: $${top}/(${b} - ${a}) = ${share}$.`,
      ),
      number(
        `$F(s) = \\dfrac{s + ${more * b}}{s(s + ${b})} = \\dfrac{A}{s} + \\dfrac{B}{s + ${b}}$. How big is $B$?`,
        1 - more,
        "",
        `Cover $(s + ${b})$, and put in $s = -${b}$: $(-${b} + ${more * b})/(-${b}) = ${1 - more}$. Watch the sign at the bottom.`,
      ),
      choice(
        rand,
        `A coil of ${henry} H carries ${amp} A when the switch moves. How do you draw it in $s$?`,
        [
          `$${henry}s$ in series with a source of ${henry * amp}`,
          `$${henry}s$ in series with a source of $${amp}/s$`,
          `$1/(${henry}s)$ in series with a source of $${amp}/s$`,
          `$${henry}s$ alone`,
        ],
        `$V = sLI - L\\,i(0)$. So the source is $L\\,i(0) = ${henry} \\times ${amp} = ${henry * amp}$. A source of the kind $v(0)/s$ belongs to a capacitor.`,
      ),
      number(
        `How big is the impedance of a capacitor of ${farad} F at $s = ${s}$, in ohms?`,
        1 / (s * farad),
        "Ω",
        `$1/(sC) = 1/(${s} \\times ${farad}) = ${Number((1 / (s * farad)).toFixed(3))}$ Ω.`,
      ),
      sort(
        rand,
        "How will the signal look?",
        {
          "Only exponentials": [
            "$\\dfrac{1}{s^2 + 5s + 4}$",
            "$\\dfrac{1}{s^2 + 7s + 10}$",
          ],
          "A sine that dies out": [
            "$\\dfrac{1}{s^2 + 2s + 5}$",
            "$\\dfrac{1}{s^2 + 4s + 20}$",
          ],
        },
        "Look at $b^2 - 4c$ of $s^2 + bs + c$. If it is positive, there are two real poles. If it is negative, the poles are complex and the signal swings.",
      ),
      number(
        `$F(s) = \\dfrac{1}{s^2 + ${2 * d}s + ${d * d + w * w}}$ belongs to a sine that dies out. How big is its $\\omega$?`,
        w,
        "rad/s",
        `Complete the square: $(s + ${d})^2 + ${w * w}$. So $\\omega = ${w}$ rad/s, and the sine dies out with $e^{-${d === 1 ? "" : d}t}$.`,
      ),
      order(
        rand,
        "How do you find a current with the Laplace transform?",
        [
          "Draw the circuit with $sL$, $1/(sC)$ and the starting values",
          "Write the loop or node equation",
          "Solve it for $I(s)$",
          "Split $I(s)$ into partial fractions",
          "Take each part back to time",
        ],
        "The starting values go in with the first step. So nothing has to be fitted at the end.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [ohm, farad, rate] = rand.of([
        [2, 0.25, 2],
        [5, 0.05, 4],
        [4, 0.05, 5],
      ]);
      const volts = rand.of([10, 12]);
      const first = rand.of([2, 5]);
      const gap = volts - first;
      const c = 1 / farad;
      return {
        ask: `The switch closes at $t = 0$. The capacitor already has ${first} V. Draw the circuit in the $s$-domain, and find $v_C(t)$ for $t > 0$ with the Laplace transform.`,
        guide: [
          [
            1,
            `Drawing: source $${volts}/s$, resistor ${ohm}, capacitor $${c}/s$ in series with a source of $${first}/s$`,
          ],
          [
            1,
            `$I(s) = \\dfrac{${volts}/s - ${first}/s}{${ohm} + ${c}/s} = \\dfrac{${gap}}{${ohm}s + ${c}}$`,
          ],
          [
            1,
            `$V_C = \\dfrac{${first}}{s} + \\dfrac{${c}}{s}I = \\dfrac{${first}}{s} + \\dfrac{${gap * rate}}{s(s + ${rate})}$`,
          ],
          [
            1,
            `$= \\dfrac{${volts}}{s} - \\dfrac{${gap}}{s + ${rate}}$, so $v_C(t) = ${volts} - ${gap}e^{-${rate}t}$ V`,
          ],
        ],
        figure: {
          label: `A battery of ${volts} volts, a switch, a resistor of ${ohm} ohms and a capacitor of ${farad} farads in one loop.`,
          draw: [
            battery(130, 90, 240, `${volts} V`),
            line(130, 90, 170, 90),
            line(170, 90, 228, 56),
            line(240, 90, 280, 90),
            resistor(280, 90, 250, `${ohm} Ω`),
            condenser(530, 90, 240, `${farad} F`),
            line(130, 330, 530, 330),
          ],
        },
      };
    },
    (rand) => {
      const [a, w] = rand.of([
        [1, 2],
        [2, 1],
        [3, 4],
      ]);
      const size = rand.of([2, 3]);
      const c = a * a + w * w;
      const at = a === 1 ? "t" : `${a}t`;
      const wt = w === 1 ? "t" : `${w}t`;
      const by = a / w === 1 ? "" : String(a / w);
      return {
        ask: `Find $f(t)$ if $F(s) = \\dfrac{${size * c}}{s(s^2 + ${2 * a}s + ${c})}$.`,
        guide: [
          [
            1,
            `$F = \\dfrac{A}{s} + \\dfrac{Bs + C}{s^2 + ${2 * a}s + ${c}}$, with $A = ${size * c}/${c} = ${size}$`,
          ],
          [
            1,
            `Compare the tops: $A + B = 0$ and $${2 * a}A + C = 0$, so $B = -${size}$ and $C = -${2 * a * size}$`,
          ],
          [
            1,
            `$F = \\dfrac{${size}}{s} - ${size}\\,\\dfrac{(s + ${a}) + ${a}}{(s + ${a})^2 + ${w * w}}$`,
          ],
          [
            1,
            `$f(t) = ${size}\\left[1 - e^{-${at}}(\\cos ${wt} + ${by}\\sin ${wt})\\right]u(t)$`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "f0826055-21b0-40d9-8d66-45a221c75c6a",
      "3316b5da-cd67-45c0-900f-b4123fd2f70f",
    ],
    final: [
      "6c7cbe2b-9b80-43c6-b7f9-6c407113fb38",
      "01597616-4b6f-40ab-80b6-0f6303bb5965",
      "9d3b001c-c45b-489b-951b-3cc4377f3487",
      "c2011cbd-24d1-44d9-8e92-683127055aa0",
      "02668934-b023-48b0-8ef0-901a54fcad40",
      "a6368b26-5adb-40cc-9ae1-4c510a067b54",
    ],
  },
};
export default lesson;
