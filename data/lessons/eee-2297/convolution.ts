import { graph, text } from "@/lib/lessons/draw";
import { choice, number, order } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { area, axes, impulse, pieces, type Frame } from "./parts";

const kicks: Frame = {
  at: [40, 50, 590, 130],
  x: [0, 10],
  y: [0, 1.6],
};
const echoes: Frame = { ...kicks, at: [40, 230, 590, 130], xName: "t" };
const echo = (from: number, high: number) => (t: number) =>
  t < from ? NaN : high * Math.exp(-0.75 * (t - from));
const slices: [number, number][] = [
  [1, 0.9],
  [2.5, 1.2],
  [4, 0.8],
];

const slide: Frame = {
  at: [40, 60, 590, 240],
  x: [-2.5, 5.5],
  y: [0, 2.7],
  xName: "τ",
  xMarks: [3],
};
const steep: Frame = { ...slide, y: [0, 3.4] };
/** x stays, and h turned around stands with its front at `t`. */
const overlap = (t: number, name: string) => {
  const from = Math.max(0, t - 2);
  const to = Math.min(3, t);
  return [
    axes(slide),
    pieces(
      slide,
      [
        [0, 0],
        [0, 2],
        [3, 2],
        [3, 0],
      ],
      { part: "x" },
    ),
    text(t < 1.5 ? 400 : 290, 90, "x(τ)", { part: "x" }),
    pieces(
      slide,
      [
        [t - 2, 0],
        [t - 2, 1],
        [t, 1],
        [t, 0],
      ],
      { part: "h", tone: "action" },
    ),
    text(
      40 + ((t < 1.5 ? -0.9 : t > 3 ? 4.3 : 4.4) + 2.5) * 73.75,
      185,
      "h(t − τ)",
      { part: "h", tone: "action" },
    ),
    to > from
      ? area(slide, () => 1, [from, to, Math.round((to - from) * 9)], {
          part: "common",
          tone: "soft",
        })
      : [],
    text(40 + (t + 2.5) * 73.75, 345, name, { part: "h", tone: "action" }),
  ];
};

const lesson: Lesson = {
  id: "convolution",
  course: "EEE 2297",
  title: "Convolution: flip, slide and add",
  topics: ["Impulse response", "Convolution integral"],
  asked:
    "In seven of the nine finals and two class tests, for 4 to 6 marks each time. You get two shapes, find their convolution and sketch it.",
  recap: "write",
  stages: {
    kicks: {
      label:
        "Above, three kicks of different heights. Below, each kick starts its own copy of the impulse response, and the copies overlap.",
      draw: [
        axes(kicks),
        slices.map(([t, high], i) =>
          impulse(kicks, t, high, "", {
            part: i ? "all" : "one all",
            tone: "action",
          }),
        ),
        text(560, 70, "input", { part: "one all" }),
        graph({
          ...echoes,
          curves: slices.map(([t, high], i) => ({
            f: echo(t, high),
            from: t,
            part: i ? "all" : "one all",
          })),
        }),
        graph({
          ...echoes,
          xName: undefined,
          curves: [
            {
              f: (t) =>
                slices.reduce(
                  (sum, [at, high]) =>
                    sum + (t < at ? 0 : high * Math.exp(-0.75 * (t - at))),
                  0,
                ),
              part: "sum",
              only: true,
              tone: "action",
            },
          ],
        }),
        text(560, 250, "output", { part: "one all sum" }),
      ],
    },
    before: {
      label:
        "x is a block from 0 to 3. The flipped h stands left of it and does not touch it.",
      draw: overlap(-0.3, "t"),
    },
    enter: {
      label:
        "The flipped h has moved to t = 1. It covers x from 0 to 1. The common part is marked.",
      draw: overlap(1, "t"),
    },
    inside: {
      label: "The flipped h is at t = 2.5. All of it lies inside x.",
      draw: overlap(2.5, "t"),
    },
    leave: {
      label:
        "The flipped h is at t = 4. Only its left half still covers x, from 2 to 3.",
      draw: overlap(4, "t"),
    },
    result: {
      label:
        "The output. It rises from 0 to 4 in the first two seconds, stays at 4 until second 3, and falls to 0 at second 5.",
      draw: [
        axes({
          at: [70, 60, 540, 250],
          x: [0, 6],
          y: [0, 4.8],
          xName: "t",
          yName: "y(t)",
          xMarks: [2, 3, 5],
          yMarks: [4],
        }),
        pieces(
          { at: [70, 60, 540, 250], x: [0, 6], y: [0, 4.8] },
          [
            [0, 0],
            [2, 4],
          ],
          { part: "up", tone: "action" },
        ),
        pieces(
          { at: [70, 60, 540, 250], x: [0, 6], y: [0, 4.8] },
          [
            [2, 4],
            [3, 4],
          ],
          { part: "flat", tone: "action" },
        ),
        pieces(
          { at: [70, 60, 540, 250], x: [0, 6], y: [0, 4.8] },
          [
            [3, 4],
            [5, 0],
          ],
          { part: "down", tone: "action" },
        ),
        text(125, 175, "2t", { part: "up" }),
        text(505, 170, "2(5 − t)", { part: "down" }),
      ],
    },
    curved: {
      label:
        "x is a step, always 1 after zero. The flipped h rises towards its front at t. The area between 0 and t is marked.",
      draw: [
        axes({ ...slide, xMarks: [] }),
        pieces(
          slide,
          [
            [0, 0],
            [0, 2],
            [5.3, 2],
          ],
          { part: "x" },
        ),
        text(450, 90, "x(τ)", { part: "x" }),
        graph({
          ...slide,
          xName: undefined,
          xMarks: [],
          curves: [
            {
              f: (tau) => 1.7 * Math.exp(tau - 2.5),
              to: 2.5,
              part: "h",
              tone: "action",
            },
          ],
        }),
        pieces(
          slide,
          [
            [2.5, 1.7],
            [2.5, 0],
          ],
          { part: "h", tone: "action" },
        ),
        area(slide, (tau) => 1.7 * Math.exp(tau - 2.5), [0, 2.5, 20], {
          part: "common",
          tone: "soft",
        }),
        text(409, 330, "t", { part: "h", tone: "action" }),
        text(490, 190, "h(t − τ)", { part: "h", tone: "action" }),
      ],
    },
    sloped: {
      label:
        "x is a slope from 0 to 3. The block h is one long and stands with its front at t. The part of the slope inside it is marked.",
      draw: [
        axes(steep),
        pieces(
          steep,
          [
            [0, 0],
            [3, 3],
            [3, 0],
          ],
          { part: "x" },
        ),
        text(305, 95, "x(τ) = τ", { part: "x" }),
        pieces(
          steep,
          [
            [1.2, 0],
            [1.2, 1],
            [2.2, 1],
            [2.2, 0],
          ],
          { part: "h", tone: "action" },
        ),
        text(140, 230, "h(t − τ)", { part: "h", tone: "action" }),
        area(steep, (tau) => tau, [1.2, 2.2, 9], {
          part: "common",
          tone: "soft",
        }),
        text(300, 345, "t − 1", { part: "h", tone: "action" }),
        text(389, 345, "t", { part: "h", tone: "action" }),
      ],
    },
    rules: {
      points: [
        "$x * h = h * x$: flip the simpler one",
        "$x(t) * \\delta(t) = x(t)$",
        "$x(t) * \\delta(t - a) = x(t - a)$",
        "$u(t) * u(t) = t\\,u(t)$",
      ],
    },
    write: {
      steps: [
        "Sketch $x(\\tau)$, and $h$ flipped: $h(-\\tau)$",
        "Slide by $t$: when does the overlap start, change, end?",
        "One integral for each case, over the overlap",
        "Sketch $y(t)$",
        "Check: length of $y$ = both lengths together",
      ],
    },
  },
  scenes: [
    {
      id: "kicks",
      title: "An input is many kicks",
      lines: [
        {
          say: "You know what one kick does to a system. It starts the impulse response h.",
          cue: "kicks:one",
          formula: "\\delta(t) \\;\\to\\; h(t)",
        },
        {
          say: "Now cut any input into thin slices. Each slice is a small kick, and starts its own copy of h.",
          cue: "kicks:all",
        },
        {
          say: "At every moment the output is the sum of all these copies. This sum is called convolution.",
          cue: "kicks:all,sum",
          formula:
            "y(t) = \\displaystyle\\int_{-\\infty}^{\\infty} x(\\tau)\\,h(t - \\tau)\\,d\\tau",
        },
        {
          say: "Tau is the time of the kick. And t minus tau is the time that has passed since then.",
          text: "$\\tau$ is the time of the kick. And $t - \\tau$ is the time that has passed since then.",
          cue: "kicks:all,sum",
        },
      ],
    },
    {
      id: "slide",
      title: "Flip and slide",
      lines: [
        {
          say: "In an exam you do it with a drawing. Here x is two high and three long. And h is one high and two long.",
          cue: "before:x",
        },
        {
          say: "Draw x over tau, and leave it there. Flip h, and slide it to the right. Its front stands at t.",
          cue: "before:h",
        },
        {
          say: "Multiply both where they overlap, and take the area. While h moves in, the area grows.",
          cue: "enter:common,h",
          formula: "0 < t < 2: \\quad y = 2 \\cdot 1 \\cdot t",
        },
        {
          say: "From t equal to two, h is completely inside. The area stays the same.",
          cue: "inside:common,h",
          formula: "2 < t < 3: \\quad y = 2 \\cdot 1 \\cdot 2 = 4",
        },
        {
          say: "After three, h moves out. The overlap goes from t minus two to three, so it gets shorter.",
          cue: "leave:common,h",
          formula: "3 < t < 5: \\quad y = 2(5 - t)",
        },
        {
          say: "Put the three pieces together. Two blocks of different length always give this shape.",
          cue: "result",
          formula: "y(t) = x(t) * h(t)",
        },
      ],
      stop: {
        question:
          "$x$ is on from 0 to 4, and $h$ from 0 to 1. When is $y(t)$ over?",
        choices: ["At $t = 4$", "At $t = 5$", "At $t = 3$", "At $t = 8$"],
        answer: 1,
        because:
          "The back of $h$ leaves $x$ when $t - 1 = 4$. The length of $y$ is always both lengths together.",
      },
    },
    {
      id: "curved",
      title: "When a shape is not flat",
      lines: [
        {
          say: "If one shape is a curve, you need a real integral. The method stays the same. Find where both are on.",
          cue: "curved:common,x,h",
        },
        {
          say: "The step starts at zero, and the flipped h ends at t. So these are the limits.",
          cue: "curved:common,h",
          formula:
            "y(t) = \\displaystyle\\int_0^t 1 \\cdot e^{-(t - \\tau)}\\,d\\tau",
        },
        {
          say: "That is one minus e to the minus t. It is the voltage of a capacitor that fills up, as you know it.",
          cue: "curved:common",
          formula: "y(t) = 1 - e^{-t}, \\quad t > 0",
        },
        {
          say: "Or let x be a slope, and h a block one second long. Then integrate tau over the window, from t minus one to t.",
          text: "Or let $x$ be a slope, and $h$ a block 1 s long. Then integrate $\\tau$ over the window, from $t - 1$ to $t$.",
          cue: "sloped:common,x,h",
          formula:
            "\\begin{gathered}1 < t < 3: \\\\ y = \\textstyle\\int_{t-1}^{t} \\tau\\,d\\tau = t - \\tfrac12\\end{gathered}",
        },
        {
          say: "Some short cuts help. You may swap the two signals, so flip the simpler one.",
          cue: "rules:1",
          formula: "",
        },
        {
          say: "And an impulse only copies the other signal to the place where it stands.",
          cue: "rules:3",
        },
      ],
      stop: {
        question: "What is $e^{-t}u(t) * \\delta(t - 2)$?",
        choices: [
          "$e^{-2}$",
          "$e^{-t}u(t)$",
          "$e^{-(t - 2)}u(t - 2)$",
          "$e^{-t}u(t - 2)$",
        ],
        answer: 2,
        because:
          "The impulse stands at 2, so the whole signal moves there: every $t$ becomes $t - 2$.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Write the integral, and sketch both shapes over tau. One of them flipped.",
          cue: "write:1",
          formula:
            "y(t) = \\displaystyle\\int_{-\\infty}^{\\infty} x(\\tau)\\,h(t - \\tau)\\,d\\tau",
        },
        {
          say: "Slide it, and note each value of t where the picture changes. These are your cases.",
          cue: "write:2",
        },
        {
          say: "For each case write one integral. It starts at the later start, and stops at the earlier end.",
          cue: "write:3",
        },
        {
          say: "Then sketch y. At the edge of two cases both formulas must give the same value.",
          cue: "write:4",
        },
        {
          say: "Last, check the length. A quick test for blocks: the area of y is the two areas multiplied.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const a = rand.of([2, 3]);
    const b = rand.of([4, 5]);
    const high = rand.of([2, 3, 5]);
    const tall = rand.of([1, 2]);
    const [now, over] = rand.of([
      [1, 1],
      [1.5, 1.5],
      [0.5, 0.5],
    ]);
    const late = rand.of([2, 3, 4]);
    const rise = rand.of([4, 6]);
    const from = b + 1;
    return [
      order(
        rand,
        "You find a convolution with drawings. Put the steps in order.",
        [
          "Draw $x(\\tau)$ and $h(\\tau)$",
          "Flip $h$ to get $h(-\\tau)$",
          "Slide it to $h(t - \\tau)$",
          "Integrate the product over the overlap",
          "Sketch $y(t)$",
        ],
        "Flip first, then slide. The slide is what makes $y$ a function of $t$.",
      ),
      number(
        `$x$ is ${high} high from 0 to ${b}. $h$ is ${tall} high from 0 to ${a}. How big is $y = x * h$ at $t = ${now}$?`,
        high * tall * over,
        "",
        `$h$ has moved in by ${over}. The area is $${high} \\times ${tall} \\times ${over} = ${high * tall * over}$.`,
      ),
      number(
        "What is the highest value of $y = x * h$? " +
          `($x$ is ${high} high from 0 to ${b}, $h$ is ${tall} high from 0 to ${a}.)`,
        high * tall * a,
        "",
        `When $h$ lies completely inside $x$, the overlap is ${a} long: $${high} \\times ${tall} \\times ${a} = ${high * tall * a}$.`,
      ),
      number(
        `How big is $y = x * h$ at $t = ${from}$? ($x$ is ${high} high from 0 to ${b}, $h$ is ${tall} high from 0 to ${a}.)`,
        high * tall * (a - 1),
        "",
        `$h$ covers the time from $${from} - ${a} = ${from - a}$ to ${from}. Only ${from - a} to ${b} is common, so $${high} \\times ${tall} \\times ${a - 1} = ${high * tall * (a - 1)}$.`,
      ),
      choice(
        rand,
        "Two equal blocks, both 1 high and 2 long, are convolved. What comes out?",
        [
          "A triangle, 4 long and 2 high",
          "A block, 2 long and 1 high",
          "A block, 4 long and 2 high",
          "A triangle, 2 long and 1 high",
        ],
        "The overlap grows until both lie on each other at $t = 2$, and then shrinks at once. There is no flat part.",
      ),
      number(
        `Now a slope: $x(t) = ${rise}t$ from 0 to 4, and $h$ is 1 high from 0 to 1. How big is $y = x * h$ at $t = ${late}$?`,
        rise * (late - 0.5),
        "",
        `The window covers $\\tau$ from ${late - 1} to ${late}. $\\int_{${late - 1}}^{${late}} ${rise}\\tau\\,d\\tau = ${rise / 2}(${late}^2 - ${late - 1}^2) = ${rise * (late - 0.5)}$.`,
      ),
      choice(
        rand,
        "$x(\\tau) = u(\\tau)$ and $h(\\tau) = e^{-3\\tau}u(\\tau)$. What are the limits of the integral for $t > 0$?",
        [
          "From $0$ to $t$",
          "From $0$ to $\\infty$",
          "From $-\\infty$ to $t$",
          "From $t$ to $\\infty$",
        ],
        "$x$ is on after 0, and $h(t - \\tau)$ is on before $t$. Both are on only between 0 and $t$.",
      ),
    ];
  },
  written: [
    (rand) => {
      const long = rand.of([3, 4]);
      const high = rand.of([2, 3]);
      const top = high * 1;
      return {
        ask: `$x(t) = ${high}[u(t) - u(t - ${long})]$ goes into an LTI system with $h(t) = u(t) - u(t - 1)$. Find $y(t) = x(t) * h(t)$ with drawings, and sketch it.`,
        guide: [
          [
            1,
            "Sketches of $x(\\tau)$ and of the flipped $h(t - \\tau)$, with its ends at $t - 1$ and $t$",
          ],
          [1, `$0 < t < 1$: $y = \\int_0^t ${high}\\,d\\tau = ${high}t$`],
          [
            1,
            `$1 < t < ${long}$: $y = \\int_{t-1}^{t} ${high}\\,d\\tau = ${top}$`,
          ],
          [
            1,
            `$${long} < t < ${long + 1}$: $y = \\int_{t-1}^{${long}} ${high}\\,d\\tau = ${high}(${long + 1} - t)$. Zero elsewhere`,
          ],
          [
            1,
            `Sketch: up to ${top} at $t = 1$, flat until ${long}, down to 0 at ${long + 1}`,
          ],
        ],
      };
    },
    (rand) => {
      const a = rand.of([2, 3, 4]);
      return {
        ask: `The input $x(t) = u(t)$ goes into a system with the impulse response $h(t) = e^{-${a}t}u(t)$. What is convolution? Find the output with it, and its value after a long time.`,
        guide: [
          [
            1,
            "Convolution adds the answers to all slices of the input: $y(t) = \\int x(\\tau)h(t - \\tau)\\,d\\tau$",
          ],
          [1, "Both are on for $0 < \\tau < t$, so $y = 0$ for $t < 0$"],
          [
            1,
            `$y = \\int_0^t e^{-${a}(t - \\tau)}\\,d\\tau = \\frac{1}{${a}}(1 - e^{-${a}t})$ for $t > 0$`,
          ],
          [
            1,
            `After a long time $y = 1/${a}$. Sketch: a curve from 0 up to $1/${a}$`,
          ],
        ],
      };
    },
  ],
  past: {
    test: ["2fa77648-49e8-4079-9223-f102899a54e1"],
    final: [
      "341de05f-bec5-4a89-85b2-2d8ee3feebec",
      "630cccd9-c5df-4954-82a5-ad61c651bc10",
      "89cff189-5bc6-4ad8-94a2-ce0c4c12396d",
      "d4970c03-8f99-48ba-b19b-ef71eaca150b",
      "f88c74dc-baed-4392-820b-0921fd3d9617",
      "680e73ae-48c7-4577-ace2-6881b8086fff",
    ],
  },
};
export default lesson;
