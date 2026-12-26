import { arrow, box, graph, line, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { axes, pieces, type Frame } from "./parts";

/** A signal that goes through a box and comes out as another one. */
const through = (y: number, into: string, out: string, part: string) => [
  text(100, y, into, { part }),
  arrow(180, y, 256, y, { part }),
  box(260, y - 42, 150, 84, "System", { part }),
  arrow(414, y, 490, y, { part }),
  text(580, y, out, { part, tone: "action" }),
];

const time = (top: number): Frame => ({
  at: [40, top, 590, 90],
  x: [0, 10],
  y: [0, 1.15],
});
const answer = (from: number) => (t: number) =>
  t < from
    ? 0
    : t < from + 1
      ? 1 - Math.exp(-2 * (t - from))
      : 0.865 * Math.exp(-1.6 * (t - from - 1));
const kick = (from: number): [number, number][] => [
  [from, 0],
  [from, 1],
  [from + 1, 1],
  [from + 1, 0],
];

const lesson: Lesson = {
  id: "linear-time-invariant",
  course: "EEE 2297",
  title: "Linear and time invariant systems",
  topics: [
    "Systems-classification",
    "Linearity",
    "Time invariance",
    "determination of system properties",
  ],
  asked:
    "In eight of the nine finals, for 2 to 5 marks a part, and in the class test of 2025. Test a given system, or say why linear systems matter.",
  recap: "write",
  stages: {
    super: {
      label:
        "Three times the same system. The input x1 gives y1, the input x2 gives y2, and their sum gives y1 plus y2.",
      draw: [
        through(60, "x_1", "y_1", "one"),
        through(190, "x_2", "y_2", "two"),
        through(330, "x_1 + x_2", "y_1 + y_2", "both"),
      ],
    },
    roads: {
      label:
        "Two roads from the inputs to the outputs. The upper one mixes first, and then uses the system. The lower one uses the system first, and mixes afterwards.",
      draw: [
        text(60, 205, "x_1, x_2"),
        arrow(75, 170, 146, 100, { part: "first" }),
        box(150, 55, 170, 90, "Mix", { part: "first" }),
        arrow(323, 100, 376, 100, { part: "first" }),
        box(380, 55, 170, 90, "System", { part: "first" }),
        arrow(553, 100, 610, 165, { part: "first" }),
        arrow(75, 240, 146, 310, { part: "second" }),
        box(150, 265, 170, 90, "System", { part: "second" }),
        arrow(323, 310, 376, 310, { part: "second" }),
        box(380, 265, 170, 90, "Mix", { part: "second" }),
        arrow(553, 310, 610, 245, { part: "second" }),
        text(615, 205, "same?", { part: "end", tone: "action" }),
      ],
    },
    terms: {
      head: ["Term", "Linear?"],
      rows: [
        ["$t^2\\,\\ddot y$, $\\;e^{-t}y$", "yes"],
        ["$y\\,\\dot y$", "no, $y$ times $\\dot y$"],
        ["$(\\dot y)^2$", "no, a power"],
        ["$\\sin y$", "no, not $y$ alone"],
      ],
    },
    delay: {
      label:
        "Two rows. Above, a pulse at time 1 gives a rounded output. Below, the same pulse comes 4 seconds later, and the same output comes 4 seconds later.",
      draw: [
        axes(time(40)),
        pieces(time(40), kick(1), { part: "now" }),
        graph({
          ...time(40),
          curves: [
            { f: answer(1), from: 1, to: 5, part: "now", tone: "action" },
          ],
        }),
        text(520, 65, "today", { part: "now" }),
        axes({ ...time(220), xName: "t" }),
        pieces(time(220), kick(5), { part: "later" }),
        graph({
          ...time(220),
          curves: [
            { f: answer(5), from: 5, to: 9, part: "later", tone: "action" },
          ],
        }),
        text(190, 245, "tomorrow", { part: "later" }),
        line(99, 135, 99, 345, { part: "gap", dashed: true, tone: "soft" }),
        arrow(215, 365, 331, 365, { part: "gap" }),
        arrow(215, 365, 102, 365, { part: "gap" }),
        text(215, 392, "t_0", { part: "gap" }),
      ],
    },
    limit: {
      label:
        "Output against input of an amplifier. The line is straight in the middle, and gets flat on both ends, where the supply ends.",
      draw: [
        graph({
          at: [60, 50, 550, 310],
          x: [-3, 3],
          y: [-1.4, 1.4],
          xName: "in",
          yName: "out",
          curves: [
            { f: (x) => Math.tanh(1.1 * x), part: "bent" },
            {
              f: (x) => 1.02 * x,
              from: -0.62,
              to: 0.62,
              part: "straight",
              tone: "action",
            },
          ],
        }),
        text(510, 168, "almost straight", { part: "straight", tone: "action" }),
        text(520, 65, "limit", { part: "bent" }),
        text(150, 345, "limit", { part: "bent" }),
      ],
    },
    write: {
      steps: [
        "Mix, then system: $T\\{ax_1 + bx_2\\}$",
        "System, then mix: $a y_1 + b y_2$",
        "The same? Then it is linear",
        "Delay the input: only $x$ gets $t - t_0$",
        "Delay the output: every $t$ gets $t - t_0$",
        "The same? Then it is time invariant",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "Superposition",
      lines: [
        {
          say: "Send one sound through an amplifier, and note what comes out. Do the same with another sound.",
          cue: "super:one,two",
        },
        {
          say: "Now send both at once. A linear system gives the sum of the two old outputs. The sounds do not disturb each other.",
          cue: "super:both",
          formula: "x_1 + x_2 \\;\\to\\; y_1 + y_2",
        },
        {
          say: "It also scales. An input twice as big gives an output twice as big.",
          cue: "super:one",
          formula: "a\\,x_1 \\;\\to\\; a\\,y_1",
        },
        {
          say: "Both rules together are called the superposition principle. A system that follows it is linear.",
          cue: "super",
          formula: "T\\{ax_1 + bx_2\\} = ay_1 + by_2",
        },
      ],
    },
    {
      id: "test",
      title: "Test it on two roads",
      lines: [
        {
          say: "To test a system, take two roads. On the first, mix the inputs, and then use the system.",
          cue: "roads:first",
        },
        {
          say: "On the second, use the system for each input alone, and then mix the outputs. Compare the two results.",
          cue: "roads:second,end",
        },
        {
          say: "Take x of t times cosine t. Both roads give the same, so this system is linear.",
          text: "Take $y(t) = x(t)\\cos t$. Both roads give the same, so this system is linear.",
          cue: "roads",
          formula:
            "\\begin{gathered}(ax_1 + bx_2)\\cos t\\\\ = ax_1\\cos t + bx_2\\cos t\\end{gathered}",
        },
        {
          say: "Now take the square. Mixing first leaves an extra term, so the square is not linear.",
          cue: "roads:first,end",
          formula: "(ax_1 + bx_2)^2 = \\dots + 2ab\\,x_1x_2",
        },
        {
          say: "Here is a quick check. A linear system gives zero for zero. So two x plus three is not linear.",
          text: "Here is a quick check. A linear system gives zero for zero. So $y = 2x + 3$ is not linear.",
          cue: "roads:end",
          formula: "x = 0 \\;\\Rightarrow\\; y = 3 \\ne 0",
        },
      ],
      stop: {
        question: "Which system is linear?",
        choices: [
          "$y(t) = 4x(t) - 1$",
          "$y(t) = t^3x(t)$",
          "$y(t) = \\sin x(t)$",
          "$y(t) = |x(t)|$",
        ],
        answer: 1,
        because:
          "$t^3$ is only a factor in front, so the mix of inputs gives the mix of outputs. $4x - 1$ gives $-1$ for a zero input.",
      },
    },
    {
      id: "equation",
      title: "In a differential equation",
      lines: [
        {
          say: "Is the system given as a differential equation? Then look only at the output y and its derivatives.",
          cue: "terms:1",
        },
        {
          say: "Factors in front may depend on time. That is still linear.",
          cue: "terms:1",
        },
        {
          say: "But no products of them, no powers, and no functions of y. One such term, and the whole system is not linear.",
          cue: "terms:4",
        },
      ],
    },
    {
      id: "delay",
      title: "Time invariant",
      lines: [
        {
          say: "A time invariant system is the same today and tomorrow. If the input comes later, the output comes later by the same time.",
          cue: "delay:now,later,gap",
          formula: "x(t - t_0) \\;\\to\\; y(t - t_0)",
        },
        {
          say: "Test this on two roads as well. First delay only the input. Then delay the whole output, so change every t.",
          cue: "delay:later,gap",
        },
        {
          say: "With x times cosine t, the first road leaves the cosine as it is. The second one moves it too. So it is time variant.",
          text: "With $x(t)\\cos t$, the first road leaves the cosine as it is. The second one moves it too. So it is time variant.",
          cue: "delay:later,gap",
          formula:
            "\\begin{gathered}x(t - t_0)\\cos t\\\\ \\ne x(t - t_0)\\cos(t - t_0)\\end{gathered}",
        },
      ],
      stop: {
        question: "What is $y(t) = x^2(t) + x(t - 1)$?",
        choices: [
          "Linear and time invariant",
          "Linear, but time variant",
          "Neither of the two",
          "Not linear, but time invariant",
        ],
        answer: 3,
        because:
          "The square breaks superposition. But $t$ stands only inside $x$, so a delay of the input delays the output, and nothing else.",
      },
    },
    {
      id: "real",
      title: "Why linear, if nothing is?",
      lines: [
        {
          say: "No real system is linear forever. An amplifier can't give more than its supply, and iron can't carry more and more flux.",
          cue: "limit:bent",
        },
        {
          say: "But for small changes the curve is almost straight. So we use a linear model there, because superposition makes it easy.",
          cue: "limit:straight",
        },
        {
          say: "Beyond that part the output gets bent. New frequencies appear, and that is distortion.",
          cue: "limit:bent",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For linearity, write the first road: mix the inputs, and put the mix into the system.",
          cue: "write:1",
        },
        {
          say: "Then the second road: mix the two outputs. Say if both are the same.",
          cue: "write:3",
        },
        {
          say: "For time invariance, delay the input. Only x changes.",
          cue: "write:4",
        },
        {
          say: "Then delay the output, and change every t. Compare again.",
          cue: "write:6",
        },
        {
          say: "A system that passes both tests is called L T I. Everything later in this course is about such systems.",
          text: "A system that passes both tests is called LTI. Everything later in this course is about such systems.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const y1 = rand.of([4, 5, 7]);
    const y2 = rand.of([2, 3]);
    const a = rand.of([2, 3]);
    const b = rand.of([2, 4]);
    const late = rand.of([3, 5, 8]);
    const peak = rand.of([2, 4]);
    return [
      sort(
        rand,
        "Linear or not?",
        {
          Linear: ["$y = \\dfrac{dx}{dt}$", "$y = t^2x(t)$", "$y = x(t - 3)$"],
          "Not linear": ["$y = x(t) + 2$", "$y = e^{x(t)}$"],
        },
        "Differentiating, delaying and multiplying by a function of time all keep superposition. An added constant and a function of $x$ don’t.",
      ),
      number(
        `At some moment a linear system answers $x_1$ with ${y1} V and $x_2$ with $-${y2}$ V. What does it answer to $${a}x_1 + ${b}x_2$?`,
        a * y1 - b * y2,
        "V",
        `Superposition: $${a} \\times ${y1} + ${b} \\times (-${y2}) = ${a * y1 - b * y2}$ V.`,
      ),
      order(
        rand,
        "You test a system for linearity. Put the steps in order.",
        [
          "Write the outputs $y_1$ and $y_2$ for $x_1$ and $x_2$",
          "Put $ax_1 + bx_2$ into the system",
          "Write $ay_1 + by_2$ below it",
          "Compare the two, and give the answer",
        ],
        "The two lines below each other are the proof. An answer without them earns little.",
      ),
      sort(
        rand,
        "Does the system change with time?",
        {
          "Time invariant": ["$y = 3x^2(t)$", "$y = x(t) - x(t - 2)$"],
          "Time variant": ["$y = t\\,x(t)$", "$y = x(2t)$"],
        },
        "In $x(2t)$ a delay of the input gives $x(2t - t_0)$, but a delay of the output gives $x(2t - 2t_0)$.",
      ),
      choice(
        rand,
        "Which differential equation belongs to a linear system? The output is $y$.",
        [
          "$\\ddot y + t^2\\dot y + 5y = \\sin t$",
          "$\\ddot y + y\\,\\dot y = \\sin t$",
          "$\\dot y + y^2 = 3t$",
          "$\\ddot y + 5\\sin y = 0$",
        ],
        "There, $y$, $\\dot y$ and $\\ddot y$ stand alone, with factors that depend only on time. $\\sin t$ is just the input.",
      ),
      number(
        `The input of an LTI system starts at $t = 0$, and its output has a peak of ${peak} V at $t = 2$ s. Now the same input starts at $t = ${late}$ s. When does the peak come, in seconds?`,
        late + 2,
        "s",
        `The output is delayed by the same ${late} s, so the peak comes at $2 + ${late} = ${late + 2}$ s. It is still ${peak} V high.`,
      ),
      choice(
        rand,
        "Why does an amplifier lose its linearity for a big input?",
        [
          "Its output can’t go beyond its supply voltage",
          "Its gain depends on the time of the day",
          "Its input resistance is too high",
          "It has memory, because of its capacitors",
        ],
        "The top of the wave is cut off. A bigger input then gives no bigger output, so it does not scale any more.",
      ),
    ];
  },
  written: [
    (rand) => {
      const power = rand.of(["t", "t^3", "e^{-t}"]);
      const late = rand.of([1, 3]);
      const plus = rand.of([2, 5]);
      const moved = {
        t: "(t - t_0)",
        "t^3": "(t - t_0)^3",
        "e^{-t}": "e^{-(t - t_0)}",
      }[power];
      return {
        ask: `Test these systems for linearity and time invariance: $y_1(t) = ${power}\\,x(t - ${late})$ and $y_2(t) = x(t) + ${plus}$.`,
        guide: [
          [
            1,
            `$y_1$ is linear: $${power}[ax_1(t - ${late}) + bx_2(t - ${late})]$ is $a$ times the first output plus $b$ times the second`,
          ],
          [
            1,
            `$y_1$ is time variant: a delayed input gives $${power}\\,x(t - ${late} - t_0)$, but the delayed output is $${moved}\\,x(t - ${late} - t_0)$`,
          ],
          [
            1,
            `$y_2$ is not linear: the mix gives $ax_1 + bx_2 + ${plus}$, but the outputs give $ax_1 + bx_2 + ${plus}a + ${plus}b$`,
          ],
          [
            1,
            `$y_2$ is time invariant: both roads give $x(t - t_0) + ${plus}$`,
          ],
        ],
      };
    },
    () => ({
      ask: "What is a linear system? Real systems are not perfectly linear. Why do we still study linear ones?",
      guide: [
        [1, "It follows superposition: $T\\{ax_1 + bx_2\\} = ay_1 + by_2$"],
        [
          1,
          "Real parts have limits: an amplifier saturates at its supply, a spring stops being proportional",
        ],
        [
          1,
          "For small changes around a working point the curve is almost straight, so a linear model is good enough",
        ],
        [
          1,
          "Linear systems can be solved in general: split the input into simple parts, and add the answers",
        ],
      ],
    }),
  ],
  past: {
    test: ["1db7afa0-4ceb-4cd4-a40a-a7e6c20a1715"],
    final: [
      "c844f865-f39d-4a38-a5d2-ccb925c7d21e",
      "4b012cc0-cadc-43f4-bba4-32081adaefa4",
      "7d8051ba-ae21-46e3-b0fe-061ea4fa1337",
      "93ccdb43-70bc-475d-a238-fa4a7469e7a3",
      "9f331f2c-d9c1-4db7-a824-07d5b61c56d4",
      "ddf3d018-897b-4c8a-8ffa-4dd6e9fe8511",
    ],
  },
};
export default lesson;
