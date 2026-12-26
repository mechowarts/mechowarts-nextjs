import { arrow, graph, line, placeIn, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { axes, impulse, pieces, type Frame } from "./parts";

/** Four small graphs, two in a row. */
const small = (left: number, top: number): Frame => ({
  at: [left, top, 230, 115],
  x: [-1, 3],
  y: [0, 2.3],
  xName: "t",
});
const spots = {
  impulse: small(50, 40),
  step: small(390, 40),
  ramp: small(50, 245),
  parabola: small(390, 245),
};

const jumpFrame: Frame = {
  at: [30, 90, 250, 220],
  x: [-1, 2],
  y: [0, 5],
  xName: "t",
};
const pulseFrame: Frame = { ...jumpFrame, at: [385, 90, 250, 220] };

const pick: Frame = {
  at: [60, 60, 540, 260],
  x: [0, 6],
  y: [0, 5],
  xName: "t",
};
const course = (t: number) => 1 + 0.9 * t - 0.09 * t * t;

const built: Frame = {
  at: [60, 70, 540, 240],
  x: [0, 6],
  y: [0, 2.6],
  xName: "t",
  xMarks: [1, 3, 5],
};

const sampled: Frame = {
  at: [30, 50, 610, 270],
  x: [-10, 10],
  y: [-0.3, 1.1],
  xName: "t",
};
const sa = (t: number) => (t === 0 ? 1 : Math.sin(t) / t);

const lesson: Lesson = {
  id: "elementary-signals",
  course: "EEE 2297",
  title: "Step, ramp and impulse, and signals built from them",
  topics: [
    "Elementary signals",
    "Representation of signal using impulse function",
  ],
  asked:
    "In five of the nine finals, for 2 to 4 marks a part, and in the class test of 2022. Draw the basic signals, relate them, or write a waveform with steps and ramps.",
  recap: "write",
  stages: {
    family: {
      label:
        "Four graphs. The impulse is an arrow at zero. The step jumps to one. The ramp rises evenly. The parabola rises faster and faster.",
      draw: [
        arrow(50, 155, 300, 155),
        text(296, 187, "t", { at: "end" }),
        impulse(spots.impulse, 0, 2.3, "", { part: "impulse", tone: "action" }),
        text(150, 187, "impulse δ", { part: "impulse" }),
        axes(spots.step),
        pieces(
          spots.step,
          [
            [-1, 0],
            [0, 0],
            [0, 1],
            [3, 1],
          ],
          { part: "step", tone: "action" },
        ),
        text(500, 187, "step u", { part: "step" }),
        axes(spots.ramp),
        pieces(
          spots.ramp,
          [
            [-1, 0],
            [0, 0],
            [2.3, 2.3],
          ],
          { part: "ramp", tone: "action" },
        ),
        text(150, 392, "ramp r", { part: "ramp" }),
        graph({
          ...spots.parabola,
          curves: [
            {
              f: (t) => (t < 0 ? 0 : (t * t) / 2),
              to: 2.14,
              part: "parabola",
              tone: "action",
            },
          ],
        }),
        text(500, 392, "parabola p", { part: "parabola" }),
      ],
    },
    slow: {
      label:
        "Left, a step that rises from 0 to 1 in the time epsilon. Right, its slope: a pulse, epsilon wide and one over epsilon high.",
      draw: [
        axes(jumpFrame),
        pieces(
          jumpFrame,
          [
            [-1, 0],
            [0, 0],
            [0.7, 3],
            [2, 3],
          ],
          { part: "step", tone: "action" },
        ),
        text(195, 145, "1", { part: "step", at: "end" }),
        text(143, 345, "ε", { part: "step" }),
        text(210, 40, "step", { part: "step" }),
        axes(pulseFrame),
        pieces(
          pulseFrame,
          [
            [-1, 0],
            [0, 0],
            [0, 2.4],
            [0.7, 2.4],
            [0.7, 0],
            [2, 0],
          ],
          { part: "slope", tone: "action" },
        ),
        text(545, 205, "1/ε", { part: "slope", at: "start" }),
        text(498, 345, "ε", { part: "slope" }),
        text(565, 40, "slope", { part: "slope" }),
      ],
    },
    thin: {
      label:
        "Left, the step now rises almost at once. Right, its slope is a very thin and high pulse. Its area is still one.",
      draw: [
        axes(jumpFrame),
        pieces(
          jumpFrame,
          [
            [-1, 0],
            [0, 0],
            [0.12, 3],
            [2, 3],
          ],
          { part: "step", tone: "action" },
        ),
        text(210, 40, "step", { part: "step" }),
        axes(pulseFrame),
        pieces(
          pulseFrame,
          [
            [-1, 0],
            [0, 0],
            [0, 4.8],
            [0.12, 4.8],
            [0.12, 0],
            [2, 0],
          ],
          { part: "slope", tone: "action" },
        ),
        text(520, 180, "area = 1", { part: "slope", at: "start" }),
        text(565, 40, "slope", { part: "slope" }),
      ],
    },
    pick: {
      label:
        "A curve x of t. An impulse stands at the time a. Only the height of the curve at that time counts.",
      draw: [
        graph({
          ...pick,
          xMarks: [[3, "a"]],
          curves: [{ f: course, part: "curve" }],
        }),
        text(530, 90, "x(t)", { part: "curve" }),
        impulse(pick, 3, 4.6, "δ(t − a)", { part: "kick", tone: "action" }),
        line(60, 170, 330, 170, { part: "value", dashed: true }),
        text(150, 140, "x(a)", { part: "value" }),
      ],
    },
    build: {
      label:
        "A signal that jumps from 0 to 2 at second 1, stays there until second 3, and falls in a straight line to 0 at second 5.",
      draw: [
        axes(built),
        pieces(
          built,
          [
            [0, 0],
            [1, 0],
          ],
          { part: "jump fall end" },
        ),
        pieces(
          built,
          [
            [1, 0],
            [1, 2],
            [3, 2],
          ],
          { part: "jump", tone: "action" },
        ),
        text(100, 170, "+2", { part: "jump", tone: "action" }),
        pieces(
          built,
          [
            [3, 2],
            [5, 0],
          ],
          { part: "fall", tone: "action" },
        ),
        text(475, 175, "slope −1", {
          part: "fall",
          tone: "action",
          at: "start",
        }),
        pieces(
          built,
          [
            [5, 0],
            [5.9, 0],
          ],
          { part: "end", tone: "action" },
        ),
        text(555, 280, "slope 0", { part: "end", tone: "action" }),
      ],
    },
    sampling: {
      label:
        "The sampling function. It is one at zero, crosses zero at pi, two pi and three pi, and gets smaller to both sides.",
      draw: [
        graph({
          ...sampled,
          curves: [{ f: sa, tone: "action" }],
        }),
        (
          [
            [-2, "−2π"],
            [-1, "−π"],
            [1, "π"],
            [2, "2π"],
          ] as [number, string][]
        ).map(([n, name]) => {
          const [x, y] = placeIn(sampled)(n * Math.PI, 0);
          return [
            line(x, y, x, 345, { dashed: true, tone: "soft" }),
            text(x, 370, name, { small: true }),
          ];
        }),
      ],
    },
    twins: {
      head: ["", "$\\text{Sa}(t)$", "$\\text{sinc}(t)$"],
      rows: [
        ["Formula", "$\\dfrac{\\sin t}{t}$", "$\\dfrac{\\sin \\pi t}{\\pi t}$"],
        ["At $t = 0$", "1", "1"],
        ["Zeros", "$\\pm\\pi, \\pm 2\\pi, \\dots$", "$\\pm 1, \\pm 2, \\dots$"],
        ["Whole area", "$\\pi$", "1"],
      ],
    },
    sign: {
      label: "The signum function: minus one before zero, plus one after it.",
      draw: [
        axes({
          at: [60, 60, 540, 270],
          x: [-3, 3],
          y: [-1.5, 1.5],
          xName: "t",
          yMarks: [
            [1, ""],
            [-1, ""],
          ],
        }),
        pieces(
          { at: [60, 60, 540, 270], x: [-3, 3], y: [-1.5, 1.5] },
          [
            [-3, -1],
            [0, -1],
          ],
          { tone: "action" },
        ),
        pieces(
          { at: [60, 60, 540, 270], x: [-3, 3], y: [-1.5, 1.5] },
          [
            [0, 1],
            [3, 1],
          ],
          { tone: "action" },
        ),
        text(300, 105, "1", { at: "end" }),
        text(350, 285, "−1", { at: "start" }),
      ],
    },
    write: {
      steps: [
        "$u(t)$: 0, then 1. $\\;r(t) = t\\,u(t)$. $\\;p(t) = \\frac{t^2}{2}u(t)$",
        "$\\dfrac{dp}{dt} = r,\\quad \\dfrac{dr}{dt} = u,\\quad \\dfrac{du}{dt} = \\delta$",
        "A jump of $A$ at $a$: write $A\\,u(t - a)$",
        "Slope changes by $B$ at $b$: write $B\\,r(t - b)$",
        "Check one late time: does the sum fit the drawing?",
      ],
    },
  },
  scenes: [
    {
      id: "family",
      title: "One family",
      lines: [
        {
          say: "Close a switch at time zero. The voltage was zero, and from now on it is one. That is the unit step.",
          cue: "family:step",
          formula:
            "u(t) = \\begin{cases} 0 & t < 0 \\\\ 1 & t > 0 \\end{cases}",
        },
        {
          say: "Now collect the area under the step. After three seconds it is three. That is the unit ramp.",
          cue: "family:step,ramp",
          formula:
            "r(t) = \\displaystyle\\int_{-\\infty}^{t} u\\,d\\tau = t\\,u(t)",
        },
        {
          say: "Collect the area under the ramp, and you get the unit parabola.",
          cue: "family:ramp,parabola",
          formula:
            "p(t) = \\displaystyle\\int_{-\\infty}^{t} r\\,d\\tau = \\frac{t^2}{2}u(t)",
        },
        {
          say: "Slopes take you back. The slope of the parabola is the ramp, and the slope of the ramp is the step.",
          cue: "family:parabola,ramp,step",
          formula: "\\dfrac{dp}{dt} = r(t) \\qquad \\dfrac{dr}{dt} = u(t)",
        },
      ],
    },
    {
      id: "impulse",
      title: "The impulse",
      lines: [
        {
          say: "But what is the slope of the step? Let it rise slowly at first, in a short time epsilon.",
          cue: "slow:step",
        },
        {
          say: "Its slope is then a pulse: epsilon wide and one over epsilon high. So the area is one.",
          cue: "slow:slope",
          formula: "\\varepsilon \\times \\dfrac{1}{\\varepsilon} = 1",
        },
        {
          say: "Make epsilon smaller and smaller. The pulse gets thin and high, but its area stays one. In the end it is the impulse.",
          cue: "thin",
          formula:
            "\\dfrac{du}{dt} = \\delta(t) \\qquad \\displaystyle\\int_{-\\infty}^{\\infty}\\delta(t)\\,dt = 1",
        },
        {
          say: "Multiply a signal by an impulse and integrate. You get one value: the height of the signal where the impulse stands.",
          cue: "pick:kick,value,curve",
          formula:
            "\\displaystyle\\int_{-\\infty}^{\\infty} x(t)\\,\\delta(t - a)\\,dt = x(a)",
        },
      ],
      stop: {
        question:
          "How big is $\\displaystyle\\int_{-\\infty}^{\\infty} t^2\\,\\delta(t - 3)\\,dt$?",
        choices: ["1", "3", "9", "0"],
        answer: 2,
        because:
          "The impulse stands at $t = 3$. So only the value there counts: $3^2 = 9$.",
      },
    },
    {
      id: "build",
      title: "Build any waveform",
      lines: [
        {
          say: "A waveform of straight pieces is a sum of steps and ramps. Walk along it from the left, and write down each change.",
          cue: "build",
        },
        {
          say: "A jump needs a step. Here the signal jumps up by two, at time one.",
          cue: "build:jump",
          formula: "x(t) = 2u(t - 1) \\;\\dots",
        },
        {
          say: "A change of slope needs a ramp. At time three the slope goes from zero to minus one.",
          cue: "build:fall",
          formula: "2u(t - 1) - r(t - 3) \\;\\dots",
        },
        {
          say: "At time five it goes back to zero. New minus old is plus one, so add one more ramp.",
          cue: "build:end",
          formula: "2u(t - 1) - r(t - 3) + r(t - 5)",
        },
        {
          say: "Now check a time after the end. The steps and ramps have to cancel.",
          cue: "build:end",
          formula: "2 - (t - 3) + (t - 5) = 0",
        },
      ],
      stop: {
        question:
          "A pulse is 4 high from $t = 2$ to $t = 5$. What is it in steps?",
        choices: [
          "$4u(t - 2) + 4u(t - 5)$",
          "$4u(t - 2) - 4u(t - 5)$",
          "$4u(t - 2) - u(t - 5)$",
          "$4u(t + 2) - 4u(t + 5)$",
        ],
        answer: 1,
        because:
          "It jumps up by 4 at $t = 2$ and down by 4 at $t = 5$. With a plus it would go up to 8 and stay there.",
      },
    },
    {
      id: "others",
      title: "Three more names",
      lines: [
        {
          say: "The sampling function is sine t over t. It is one at zero, and zero at every multiple of pi.",
          cue: "sampling",
          formula: "\\text{Sa}(t) = \\dfrac{\\sin t}{t}",
        },
        {
          say: "The sinc function has the same shape, but its zeros are at whole numbers.",
          cue: "twins:4",
          formula: "\\text{sinc}(t) = \\text{Sa}(\\pi t)",
        },
        {
          say: "The signum function only tells the sign: minus one before zero, and plus one after it.",
          cue: "sign",
          formula: "\\text{sgn}(t) = 2u(t) - 1",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw step, ramp and parabola with their formulas. Each one is the area under the one before.",
          cue: "write:1",
        },
        {
          say: "Slopes go the other way, down to the impulse. It is zero everywhere but at time zero, and its area is one.",
          cue: "write:2",
        },
        {
          say: "For a waveform, walk from the left. Every jump gives a step, and every new slope gives a ramp.",
          cue: "write:4",
        },
        {
          say: "The number in front is always new minus old.",
          cue: "write:4",
        },
        {
          say: "At the end, put in one late time. If the sum does not give the height of the drawing there, a term is missing.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const place = rand.of([2, 3, 4]);
    const more = rand.of([1, 5, 10]);
    const low = rand.of([4, 6, 8]);
    const high = rand.of([3, 12]);
    const steep = rand.of([2, 3, 5]);
    const until = rand.of([2, 4]);
    const rise = rand.of([2, 3, 4]);
    const from = rand.of([1, 2]);
    const to = from + rand.of([2, 3]);
    const top = rise * (to - from);
    return [
      order(
        rand,
        "Each signal is the area under the one before. Put them in order.",
        ["Impulse", "Step", "Ramp", "Parabola"],
        "The area under an impulse jumps to 1, which is a step. The area under a step grows evenly, and so on.",
      ),
      number(
        `How big is $\\displaystyle\\int_{-\\infty}^{\\infty} (t^2 + ${more})\\,\\delta(t - ${place})\\,dt$?`,
        place * place + more,
        "",
        `Only the value at $t = ${place}$ counts: $${place}^2 + ${more} = ${place * place + more}$.`,
      ),
      sort(
        rand,
        "A waveform changes. What do you need at that moment?",
        {
          "A step": ["It drops from 3 to 0 at once", "It jumps from 0 to −2"],
          "A ramp": [
            "It was flat, and starts to rise",
            "It was falling, and gets flat",
          ],
        },
        "A step makes the value jump. A ramp bends the line and leaves the value where it is.",
      ),
      number(
        `A current is $-${low}$ A from $t = 2$ to $t = 6$, and ${high} A from $t = 6$ to $t = 7$. Which number stands before $u(t - 6)$?`,
        low + high,
        "",
        `New minus old: $${high} - (-${low}) = ${low + high}$.`,
      ),
      number(
        `$v(t) = ${steep}r(t) - ${steep}r(t - ${until})$. At which value does it stay in the end?`,
        steep * until,
        "V",
        `After $t = ${until}$ it is $${steep}t - ${steep}(t - ${until}) = ${steep * until}$. The two slopes cancel, and the height stays.`,
      ),
      choice(
        rand,
        `A line rises from 0 at $t = ${from}$ to ${top} at $t = ${to}$, and drops to 0 at once. What is it?`,
        [
          `$${rise}r(t - ${from}) - ${rise}r(t - ${to}) - ${top}u(t - ${to})$`,
          `$${rise}r(t - ${from}) - ${top}u(t - ${to})$`,
          `$${top}r(t - ${from}) - ${top}r(t - ${to}) - ${top}u(t - ${to})$`,
          `$${rise}r(t - ${from}) - ${rise}r(t - ${to})$`,
        ],
        `The slope is $${top}/${to - from} = ${rise}$. At $t = ${to}$ two things happen: the slope ends, and the value drops by ${top}. So you need a ramp and a step.`,
      ),
      choice(
        rand,
        "Where is the first zero of $\\text{sinc}(t)$ after $t = 0$?",
        ["At $t = 1$", "At $t = \\pi$", "At $t = 2$", "At $t = 0.5$"],
        "$\\text{sinc}(t) = \\sin \\pi t/\\pi t$, and $\\sin \\pi t$ is zero at $t = 1$. The zero at $\\pi$ belongs to $\\text{Sa}(t)$.",
      ),
    ];
  },
  written: [
    (rand) => {
      const slope = rand.of([1, 2, 3]);
      const top = 2 * slope;
      const n = slope === 1 ? "" : String(slope);
      const frame: Frame = {
        at: [80, 60, 520, 260],
        x: [0, 6],
        y: [0, 1.25 * top],
        xName: "t",
        xMarks: [2, 4],
        yMarks: [top],
      };
      return {
        ask: "Write the voltage $v(t)$ in the figure in terms of step and ramp functions. Check your answer.",
        guide: [
          [1, `At $t = 0$ the slope changes from 0 to ${slope}: $${n}r(t)$`],
          [1, `At $t = 2$ the slope goes back to 0: $-${n}r(t - 2)$`],
          [1, `At $t = 4$ it drops from ${top} to 0: $-${top}u(t - 4)$`],
          [
            1,
            `$v = ${n}r(t) - ${n}r(t - 2) - ${top}u(t - 4)$. For $t > 4$: $${n}t - ${n}(t - 2) - ${top} = 0$`,
          ],
        ],
        figure: {
          label: `A voltage that rises from 0 to ${top} in two seconds, stays there until second 4, and drops to 0.`,
          draw: [
            axes(frame),
            pieces(
              frame,
              [
                [0, 0],
                [2, top],
                [4, top],
                [4, 0],
                [5.8, 0],
              ],
              { tone: "action" },
            ),
            text(130, 50, "v(t)", { at: "start" }),
          ],
        },
      };
    },
    () => ({
      ask: "Draw the unit step, the unit ramp and the unit impulse, and write their equations. Show that the slope of the step is the impulse.",
      guide: [
        [1, "Three sketches with 1 marked on each: height, slope and area"],
        [
          1,
          "$u(t) = 1$ for $t > 0$, $r(t) = t\\,u(t)$, $\\delta(t) = 0$ for $t \\ne 0$ with area 1",
        ],
        [
          1,
          "Let the step rise in the time $\\varepsilon$. Its slope is $1/\\varepsilon$ during that time, and 0 elsewhere",
        ],
        [
          1,
          "The area is $\\varepsilon \\times 1/\\varepsilon = 1$. For $\\varepsilon \\to 0$ the pulse becomes $\\delta(t)$, so $du/dt = \\delta(t)$",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "f3357ba0-ff8b-4f87-8d51-c1beee71677b",
      "3ce32b7b-740f-4381-8373-6e0067f4c746",
    ],
    final: [
      "1c073bb2-d5b2-407c-a27d-d65106931d26",
      "0d5201e8-4e4e-4c9a-b7d1-ae2eca2dfb6f",
      "cc16d1ea-9268-4594-a220-1d377e964c91",
      "985f101d-aee0-4b4b-97fe-e738571c31db",
      "933ef34b-4211-4cc5-956a-59cff65bddc4",
      "98ecf70e-8c8c-4d2e-be19-dbd196139b9a",
    ],
  },
};
export default lesson;
