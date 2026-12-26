import { arrow, box, graph, text } from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { area, axes, impulse, pieces, type Frame } from "./parts";

const line: Frame = {
  at: [40, 60, 590, 250],
  x: [0, 10],
  y: [0, 5],
};
const input = (t: number) => 2.4 + 1.3 * Math.sin(0.8 * t + 0.4);

const left = [40, 80, 260, 240] as [number, number, number, number];
const right = [385, 80, 260, 240] as [number, number, number, number];
const settles: Frame = { at: left, x: [0, 6], y: [0, 3], xName: "t" };
const grows: Frame = { at: right, x: [0, 6], y: [0, 3], xName: "t" };

const doubled: Frame = {
  at: left,
  x: [-2.4, 2.4],
  y: [0, 4.6],
  xName: "x",
  yName: "y",
};
const squared: Frame = { ...doubled, at: right };

const kicked: Frame = { at: left, x: [-1, 4], y: [0, 1.4], xName: "t" };
const replied: Frame = { at: right, x: [-1, 4], y: [0, 1.4], xName: "t" };
const fading = (t: number) => (t < 0 ? 0 : 1.2 * Math.exp(-0.9 * t));

const lesson: Lesson = {
  id: "system-properties",
  course: "EEE 2297",
  title: "Memory, causality, stability and going back",
  topics: ["Causality", "Memory", "Stability", "Invertibility"],
  asked:
    "In eight of the nine finals, for 2 to 4 marks a part, and in two class tests. You get an equation or an impulse response, and test it.",
  recap: "write",
  stages: {
    time: {
      label:
        "An input against time, cut into past, now and future. A dashed line stands at the present moment.",
      draw: [
        axes(line),
        graph({
          ...line,
          curves: [
            { f: input, to: 5, part: "past", tone: "action" },
            { f: input, from: 5, part: "future" },
          ],
        }),
        pieces(
          line,
          [
            [5, 0],
            [5, 4.9],
          ],
          { part: "now", dashed: true },
        ),
        text(335, 40, "now", { part: "now" }),
        text(180, 345, "past", { part: "past" }),
        text(490, 345, "future", { part: "future" }),
        text(100, 60, "x(t)", { part: "past" }),
      ],
    },
    bound: {
      label:
        "Two answers to the same steady input. The left one settles at a value. The right one grows without end.",
      draw: [
        graph({
          ...settles,
          curves: [
            {
              f: (t) => 1.8 * (1 - Math.exp(-0.9 * t)),
              part: "stable",
              tone: "action",
            },
            { f: () => 1, dashed: true, part: "input" },
          ],
        }),
        text(170, 40, "stable", { part: "stable" }),
        graph({
          ...grows,
          curves: [
            { f: (t) => 0.55 * t, part: "unstable", tone: "action", to: 5.4 },
            { f: () => 1, dashed: true, part: "input" },
          ],
        }),
        text(515, 40, "not stable", { part: "unstable" }),
        text(290, 268, "x = 1", { part: "input", small: true, at: "end" }),
      ],
    },
    back: {
      label:
        "Left, y is two x plus two: each height belongs to one input. Right, y is x squared: the height 4 belongs to minus 2 and to 2.",
      draw: [
        graph({
          ...doubled,
          curves: [{ f: (x) => x + 2.3, part: "one", tone: "action" }],
        }),
        pieces(
          doubled,
          [
            [0, 3.3],
            [1, 3.3],
            [1, 0],
          ],
          { part: "one", dashed: true },
        ),
        text(90, 40, "one x", { part: "one" }),
        graph({
          ...squared,
          curves: [{ f: (x) => x * x, part: "two", tone: "action" }],
        }),
        pieces(
          squared,
          [
            [-1.7, 0],
            [-1.7, 2.89],
            [1.7, 2.89],
            [1.7, 0],
          ],
          { part: "two", dashed: true },
        ),
        text(425, 40, "two x", { part: "two" }),
      ],
    },
    kick: {
      label:
        "An impulse at time zero goes into the system. The answer h of t jumps up at time zero and dies out.",
      draw: [
        arrow(40, 320, 320, 320),
        text(316, 352, "t", { at: "end" }),
        impulse(kicked, 0, 1.3, "δ(t)", { part: "in", tone: "action" }),
        arrow(300, 130, 372, 130),
        text(336, 100, "LTI", { small: true }),
        graph({
          ...replied,
          curves: [{ f: fading, part: "out", tone: "action", from: 0 }],
        }),
        pieces(
          replied,
          [
            [-1, 0],
            [0, 0],
            [0, 1.2],
          ],
          { part: "out before", tone: "action" },
        ),
        text(545, 105, "h(t)", { part: "out" }),
        area(replied, fading, [0, 3.6, 18], { part: "area", tone: "soft" }),
        text(420, 345, "0", { part: "before", small: true }),
      ],
    },
    step: {
      label:
        "An impulse response that is a step. It never gets higher than one, but the area under it never stops growing.",
      draw: [
        axes({
          at: [60, 80, 540, 230],
          x: [-1, 6],
          y: [0, 1.6],
          xName: "t",
        }),
        pieces(
          { at: [60, 80, 540, 230], x: [-1, 6], y: [0, 1.6] },
          [
            [-1, 0],
            [0, 0],
            [0, 1],
            [6, 1],
          ],
          { tone: "action" },
        ),
        area(
          { at: [60, 80, 540, 230], x: [-1, 6], y: [0, 1.6] },
          () => 1,
          [0, 6, 28],
          { tone: "soft" },
        ),
        text(390, 125, "h(t) = u(t)"),
      ],
    },
    paths: {
      label:
        "A system and its inverse in a row. x goes in, y comes out, and the inverse system gives x back.",
      draw: [
        text(25, 200, "x"),
        arrow(45, 200, 116, 200),
        box(120, 145, 150, 110, "System"),
        arrow(274, 200, 366, 200),
        text(318, 165, "y"),
        box(370, 145, 160, 110, "Inverse", { tone: "action" }),
        arrow(534, 200, 610, 200, { tone: "action" }),
        text(645, 200, "x", { tone: "action" }),
      ],
    },
    write: {
      head: ["Property", "Equation", "$h(t)$"],
      rows: [
        ["Static", "only $x(t)$", "$K\\delta(t)$"],
        ["Causal", "no future $x$", "${0,\\; t < 0}$"],
        ["Stable", "bounded", "${\\int |h|\\,dt < \\infty}$"],
        ["Invertible", "one $x$ per $y$", "${h * h_1 = \\delta}$"],
      ],
    },
  },
  scenes: [
    {
      id: "time",
      title: "Which moments does it need?",
      lines: [
        {
          say: "Ask one question about a system. Which moments of the input does it need to give the output now?",
          cue: "time:past,now,future",
        },
        {
          say: "A resistor needs only this moment. It has no memory. Such a system is also called static.",
          cue: "time:now",
          formula: "v(t) = R\\,i(t)",
        },
        {
          say: "A capacitor collects all the current of the past. It has memory, so it is a dynamic system.",
          cue: "time:past,now",
          formula:
            "v(t) = \\dfrac{1}{C}\\displaystyle\\int_{-\\infty}^{t} i(\\tau)\\,d\\tau",
        },
        {
          say: "If only the present and the past count, the system is causal. Everything that works in real time is causal.",
          cue: "time:past,now",
          formula: "y(t) = x(t) + 2x(t - 1)",
        },
        {
          say: "So a causal system may have memory, like the capacitor. To remember the past is allowed. To know the future is not.",
          cue: "time:past,now",
        },
        {
          say: "If it needs a value from the future, it is not causal. That is only possible with a recorded signal.",
          cue: "time:future",
          formula: "y(t) = x(t + 1)",
        },
      ],
      stop: {
        question: "What is $y(t) = x(3t)$?",
        choices: [
          "Causal, because there is no plus",
          "Without memory, because there is one $x$",
          "Not causal",
          "Causal, but with memory",
        ],
        answer: 2,
        because:
          "At $t = 1$ it needs $x(3)$, which is still in the future. Always put in a number for $t$ to see it.",
      },
    },
    {
      id: "bound",
      title: "Does it stay in bounds?",
      lines: [
        {
          say: "Stable means that a limited input never gives an unlimited output. The short name is BIBO: bounded input, bounded output.",
          cue: "bound:stable,input",
        },
        {
          say: "An integrator is not stable. Feed it a steady one, and its output grows forever.",
          cue: "bound:unstable,input",
          formula: "\\displaystyle\\int_{0}^{t} 1\\,d\\tau = t \\to \\infty",
        },
      ],
    },
    {
      id: "back",
      title: "Can you go back?",
      lines: [
        {
          say: "A system is invertible if you can find the input from the output. Then a second system can undo the first.",
          cue: "paths",
        },
        {
          say: "For that, every output may belong to one input only. On this straight line you can always go back.",
          cue: "back:one",
        },
        {
          say: "A square is not invertible. Two and minus two both give four, and nobody can say which one it was.",
          cue: "back:two",
          formula: "y = x^2",
        },
      ],
      stop: {
        question: "Which system is not invertible?",
        choices: [
          "$y(t) = x(t - 2)$",
          "$y(t) = |x(t)|$",
          "$y(t) = 5x(t)$",
          "$y(t) = x^3(t)$",
        ],
        answer: 1,
        because:
          "3 and $-3$ both give 3. A delay can be undone by looking earlier, and a cube has only one real root.",
      },
    },
    {
      id: "kick",
      title: "Ask the impulse response",
      lines: [
        {
          say: "A linear, time invariant system shows all of this in one signal. Hit it with an impulse. Its answer is the impulse response.",
          cue: "kick:in,out",
          formula: "\\delta(t) \\;\\to\\; h(t)",
        },
        {
          say: "Causal means that nothing comes out before the kick.",
          cue: "kick:before",
          formula: "h(t) = 0 \\;\\text{ for }\\; t < 0",
        },
        {
          say: "Without memory, the answer is over at once. Then h is only an impulse itself.",
          cue: "kick:in",
          formula: "h(t) = K\\,\\delta(t)",
        },
        {
          say: "Stable means that the area under the size of h is finite.",
          cue: "kick:out,area",
          formula:
            "\\displaystyle\\int_{-\\infty}^{\\infty} |h(t)|\\,dt < \\infty",
        },
        {
          say: "A bounded h is not enough. A step is never higher than one, but its area is infinite. That is the integrator again.",
          cue: "step",
        },
      ],
      stop: {
        question: "What does $h(t) = e^{-3t}u(t)$ tell you?",
        choices: [
          "Causal, with memory, stable",
          "Causal, without memory, stable",
          "Causal, with memory, not stable",
          "Not causal, but stable",
        ],
        answer: 0,
        because:
          "$u(t)$ makes it zero before the kick. It is no impulse, so it has memory. The area is $1/3$, so it is stable. It is invertible too: $x = \\dot y + 3y$.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For each property, write its condition first, then the test, then the answer in words.",
          cue: "write",
        },
        {
          say: "Static, so no memory: only x of t may stand there. Or, h is only an impulse.",
          text: "Static, so no memory: only $x(t)$ may stand there. Or, $h$ is only an impulse.",
          cue: "write:1",
        },
        {
          say: "Causal: no moment from the future. Put in a number for t. Or, h is zero before zero.",
          text: "Causal: no moment from the future. Put in a number for $t$. Or, $h$ is zero before zero.",
          cue: "write:2",
        },
        {
          say: "Stable: work out the area under the size of h, and say that it is finite.",
          text: "Stable: work out the area under $|h|$, and say that it is finite.",
          cue: "write:3",
        },
        {
          say: "Invertible: name the inverse system, or give two inputs with the same output.",
          cue: "write:4",
        },
      ],
    },
  ],
  practice: (rand) => {
    const top = rand.of([6, 12, 18]);
    const rate = rand.of([3, 4, 6]);
    const late = rand.of([1, 2, 3]);
    const early = rand.of([1, 2, 3]);
    return [
      sort(
        rand,
        "Static or dynamic?",
        {
          Static: ["$y = 4x(t)$", "$y = x^2(t) + 1$"],
          Dynamic: ["$y = 3x(t) - x(t - 1)$", "$y = \\dfrac{dx}{dt}$"],
        },
        "A static system needs only $x$ at this moment. For a slope you need the moments around it as well.",
      ),
      sort(
        rand,
        "Causal or not?",
        {
          Causal: ["$y = x(t - 2)$", "$y = (t + 1)\\,x(t)$"],
          "Not causal": ["$y = x(t) + x(t + 2)$", "$y = x(-t)$"],
        },
        "$t + 1$ in front is only a factor. $x(-t)$ needs $x(1)$ at $t = -1$, which is in the future.",
      ),
      number(
        `$h(t) = ${top}e^{-${rate}t}u(t)$. How big is $\\int |h(t)|\\,dt$?`,
        top / rate,
        "",
        `$\\int_0^\\infty ${top}e^{-${rate}t}\\,dt = ${top}/${rate} = ${Number((top / rate).toFixed(2))}$. It is finite, so the system is stable.`,
      ),
      choice(
        rand,
        `What is an LTI system with $h(t) = u(t - ${late})$?`,
        [
          "Causal, with memory, not stable",
          "Causal, with memory, stable",
          "Not causal, with memory, not stable",
          "Causal, without memory, not stable",
        ],
        `It starts at $t = ${late}$, after the kick, so it is causal. But a step never ends, so its area is infinite.`,
      ),
      choice(
        rand,
        `What is an LTI system with $h(t) = e^{${rate}t}u(-t)$?`,
        [
          "Stable, but not causal",
          "Causal, but not stable",
          "Causal and stable",
          "Neither causal nor stable",
        ],
        `It is on only before $t = 0$, so it answers before the kick. Going back in time it dies out, and its area is $1/${rate}$.`,
      ),
      choice(
        rand,
        `What is an LTI system with $h(t) = \\delta(2t + ${2 * early})$?`,
        [
          "Stable, with memory, not causal",
          "Stable, without memory, causal",
          "Stable, with memory, causal",
          "Not stable, with memory, not causal",
        ],
        `The impulse stands where its bracket is zero, at $t = -${early}$. That is before the kick. Without memory it would have to stand at 0. Its area is finite.`,
      ),
      choice(
        rand,
        "Is every system with a bounded impulse response stable?",
        [
          "No, the area under $|h|$ has to be finite",
          "Yes, bounded is the same as stable",
          "Yes, if the system is causal",
          "No, $h$ has to be an impulse",
        ],
        "The step $h(t) = u(t)$ is bounded, but a steady input makes the output grow forever.",
      ),
    ];
  },
  written: [
    (rand) => {
      const top = rand.of([2, 4, 5]);
      const rate = rand.of([1, 2]);
      const n = rate === 1 ? "" : String(rate);
      const early = rand.of([1, 3]);
      return {
        ask: `An LTI system has the impulse response $h(t) = ${top}e^{-${n}t}u(t + ${early})$. Is it causal? Has it memory? Is it stable? Give the reasons.`,
        guide: [
          [
            1,
            `Not causal: $h(t)$ is on from $t = -${early}$, so $h(t) \\ne 0$ for some $t < 0$`,
          ],
          [1, "It has memory: $h(t)$ is not of the form $K\\delta(t)$"],
          [
            1,
            `$\\int |h|\\,dt = \\int_{-${early}}^{\\infty} ${top}e^{-${n}t}\\,dt = ${top === rate ? "" : Number((top / rate).toFixed(2))}e^{${rate * early}}$`,
          ],
          [1, "This is finite, so it is BIBO stable"],
        ],
      };
    },
    (rand) => {
      const k = rand.of([3, 7]);
      const late = rand.of([2, 5]);
      return {
        ask: `Define static, dynamic, causal and non-causal systems. Then classify $y_1 = ${k}x(t)$, $y_2 = x(t) - ${k}x(t - ${late})$ and $y_3 = x(t + ${late})$.`,
        guide: [
          [
            1,
            "Static: only the input of the same moment counts. Dynamic: other moments count as well",
          ],
          [
            1,
            "Causal: only present and past count. Non-causal: it needs the future",
          ],
          [
            1,
            `$y_1$ is static and causal. $y_2$ is dynamic and causal, because it needs the input of ${late} s ago`,
          ],
          [
            1,
            `$y_3$ is dynamic and non-causal: at $t = 0$ it needs $x(${late})$`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "f84eb4f2-2e59-434c-b7bb-30b4ad62a55c",
      "ac40c865-83b6-40cf-9ad3-ffdb2444c4d0",
      "93e6523c-61f7-45fc-8eca-74015f73b20b",
    ],
    final: [
      "883cfa34-f8eb-4518-9cfd-968d040f4d9d",
      "b3a4c215-fdef-4620-a01d-fc720d8e2640",
      "7691b19f-5a55-4d34-85d3-580044ea4b42",
      "11cadcc5-7126-4745-9e09-5158001de947",
      "f10ab77f-d103-4857-97d7-64468fb6b4bd",
      "b1ad5184-b701-491b-8ff5-87e5eb3c73a4",
    ],
  },
};
export default lesson;
