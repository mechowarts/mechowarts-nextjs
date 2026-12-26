import { dot, graph, line, path, placeIn, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

const wave = (t: number) => 1.6 * t * Math.exp(-0.9 * t);
const sheet = {
  at: [60, 60, 260, 280] as [number, number, number, number],
  x: [0, 5] as [number, number],
  y: [0, 0.8] as [number, number],
};
const second = {
  ...sheet,
  at: [390, 60, 260, 280] as [number, number, number, number],
};

/** A pulse on the axes of the picture with the sliding h. */
const slide = {
  at: [60, 60, 580, 250] as [number, number, number, number],
  x: [-1.6, 4.2] as [number, number],
  y: [0, 1.3] as [number, number],
};
const pulse = (from: number, to: number, high: number) => {
  const place = placeIn(slide);
  const [x1, y1] = place(from, 0);
  const [x2, y2] = place(to, high);
  return `M${x1} ${y1}V${y2}H${x2}V${y1}Z`;
};

const lesson: Lesson = {
  id: "lab-convolution",
  course: "MTE 2210",
  title: "Signals and convolution in MATLAB",
  topics: ["Signals in MATLAB and the convolution of two signals"],
  asked:
    "You draw signals, convolve two of them and explain the shape. The board asks for the difference between plot and stem, and between clc and clear.",
  recap: "board",
  stages: {
    draws: {
      label:
        "The same signal twice. On the left plot joins its points to a line. On the right stem draws one line with a dot for each sample.",
      draw: [
        graph({
          ...sheet,
          xName: "t",
          curves: [{ f: wave, part: "plot", tone: "action" }],
        }),
        graph({ ...second, xName: "n" }),
        Array.from({ length: 10 }, (_, i) => {
          const [x, y] = placeIn(second)(i / 2, wave(i / 2));
          return [
            line(x, 340, x, y, { part: "stem", tone: "action" }),
            dot(x, y, { part: "stem", tone: "action" }),
          ];
        }),
        text(200, 40, "plot", { part: "plot" }),
        text(530, 40, "stem", { part: "stem" }),
      ],
    },
    clean: {
      head: ["You type", "It empties"],
      rows: [
        ["`clc`", "The command window"],
        ["`clear`", "All variables"],
        ["`clf`", "The figure"],
        ["`close all`", "All figure windows"],
      ],
    },
    kicks: {
      label:
        "Three kicks one after the other. Each one makes its own answer that dies out. The sum of the answers is the output y.",
      draw: [
        graph({
          at: [70, 50, 560, 290],
          x: [0, 6],
          y: [0, 2.2],
          xName: "t",
          curves: [
            ...[0.5, 1.5, 2.5].map((start) => ({
              f: (t: number) => (t < start ? NaN : Math.exp(start - t)),
              part: "answers",
              dashed: true,
            })),
            {
              f: (t: number) =>
                [0.5, 1.5, 2.5].reduce(
                  (all, start) => all + (t < start ? 0 : Math.exp(start - t)),
                  0,
                ),
              part: "sum",
              tone: "action" as const,
            },
          ],
        }),
        text(400, 110, "sum y", { part: "sum", tone: "action" }),
        text(540, 270, "one answer h", { part: "answers" }),
      ],
    },
    slide: {
      label:
        "The pulse x lies between 0 and 2. The flipped pulse h comes from the left and lies partly on it. The shared area is y at this time.",
      draw: [
        graph({ ...slide, xName: "τ", xMarks: [2] }),
        path(pulse(0, 0.6, 0.8), { part: "area", fill: true, tone: "action" }),
        path(pulse(0, 2, 1), { part: "x" }),
        path(pulse(-0.4, 0.6, 0.8), { part: "h", tone: "action" }),
        text(420, 90, "x", { part: "x" }),
        text(140, 200, "h", { part: "h", tone: "action" }),
        path("M100 240H160M160 240L146 233M160 240L146 247", {
          part: "h",
          tone: "action",
        }),
        text(352, 196, "shared", { part: "area", tone: "action" }),
        text(352, 230, "area", { part: "area", tone: "action" }),
      ],
    },
    result: {
      label:
        "The result for a pulse of 2 seconds and a pulse of 1 second. It climbs for 1 second, stays at 1 until 2, and falls to zero at 3 seconds.",
      draw: [
        graph({
          at: [80, 60, 540, 280],
          x: [0, 4],
          y: [0, 1.3],
          xName: "t in s",
          yName: "y",
          xMarks: [1, 2, 3],
          yMarks: [1],
          curves: [
            {
              f: (t) => Math.max(0, Math.min(t, 2) - Math.max(t - 1, 0)),
              part: "y",
              tone: "action",
            },
          ],
        }),
        text(160, 290, "h comes in", { part: "in", at: "start", small: true }),
        text(410, 150, "h leaves", { part: "out", at: "start", small: true }),
      ],
    },
    code: {
      head: ["In MATLAB", "What it does"],
      rows: [
        ["`dt=0.01;`", "The time step"],
        ["`t=0:dt:5;`", "The list of times"],
        ["`x=(t<2);`", "A pulse of 2 s"],
        ["`h=(t<1);`", "A pulse of 1 s"],
        ["`y=conv(x,h)*dt;`", "The convolution"],
      ],
    },
    board: {
      points: [
        "**`plot`** a line, **`stem`** single samples",
        "**`clc`** the window, **`clear`** variables",
        "**Convolution:** flip, slide, shared area",
        "**`conv`** only adds, so times `dt`",
        "**Length:** both lengths, minus 1",
        "**Starts and ends:** add the times",
      ],
    },
  },
  scenes: [
    {
      id: "signals",
      title: "A signal is a list",
      lines: [
        {
          say: "For MATLAB a signal is only a list of numbers. So you first make the list of times, with a small step.",
          cue: "code:2",
        },
        {
          say: "A condition makes a pulse. As long as t is below two, it gives one, and after that it gives zero.",
          text: "A condition makes a pulse. As long as `t` is below 2, it gives 1, and after that it gives 0.",
          cue: "code:4",
        },
        {
          say: "Plot joins the points to a line. Use it for a signal that is there all the time.",
          text: "`plot` joins the points to a line. Use it for a signal that is there all the time.",
          cue: "draws:plot",
        },
        {
          say: "Stem draws one line for each sample. Use it for a signal that only exists at single steps.",
          text: "`stem` draws one line for each sample. Use it for a signal that only exists at single steps.",
          cue: "draws:stem",
        },
        {
          say: "Start each script with these commands. Then no old variable can spoil your result.",
          cue: "clean:4",
        },
      ],
      stop: {
        question:
          "Your script takes an old value of x from yesterday. Which command prevents that?",
        choices: ["`clc`", "`clear`", "`clf`", "`hold on`"],
        answer: 1,
        because:
          "`clear` deletes the variables in the workspace. `clc` only empties the window, and the old x is still there.",
      },
    },
    {
      id: "idea",
      title: "What convolution does",
      lines: [
        {
          say: "Kick a system once, very shortly. Its answer is called h, the impulse response.",
          cue: "kicks:answers",
        },
        {
          say: "Any input is a row of kicks. Each kick makes its own answer, and we add them all. That is convolution.",
          cue: "kicks:answers,sum",
          formula: "y(t) = \\int x(\\tau)\\, h(t - \\tau)\\, d\\tau",
        },
        {
          say: "On paper it is a small movie. Flip h, slide it over x, and take the area that both share.",
          cue: "slide:x,h,area",
          formula: "y(t) = \\int x(\\tau)\\, h(t - \\tau)\\, d\\tau",
        },
        {
          say: "The area grows while h comes in. It stays the same while h is inside, and it falls when h leaves.",
          cue: "result:y,in,out",
          formula: "y(t) = \\int x(\\tau)\\, h(t - \\tau)\\, d\\tau",
        },
      ],
      stop: {
        question:
          "The pulse x is 4 s long, and h is 2 s long. Both start at 0. When does y end?",
        choices: ["After 2 s", "After 4 s", "After 6 s", "After 8 s"],
        answer: 2,
        because:
          "The last kick comes at 4 s, and its answer needs 2 s more. The lengths add up: $4 + 2 = 6$ s.",
      },
    },
    {
      id: "conv",
      title: "Let MATLAB do it",
      lines: [
        {
          say: "The command conv multiplies and adds the two lists. But it doesn't know your time step.",
          text: "The command `conv` multiplies and adds the two lists. But it doesn't know your time step.",
          cue: "code:5",
        },
        {
          say: "Test it with short lists first. One, two with three, one gives three, seven, two. You can check this by hand.",
          text: "Test it with short lists first. You can check this one by hand.",
          cue: "code:5",
          formula: "[1\\ \\ 2] * [3\\ \\ 1] = [3\\ \\ 7\\ \\ 2]",
        },
        {
          say: "For signals, multiply by d t yourself. If you forget it, the curve has the right shape, but it is a hundred times too high.",
          text: "For signals, multiply by `dt` yourself. If you forget it, the curve has the right shape, but it is 100 times too high.",
          cue: "code:5",
          formula: "\\texttt{y = conv(x,h)*dt}",
        },
        {
          say: "The result is longer than x. So it needs its own list of times, or plot gives an error.",
          text: "The result is longer than `x`. So it needs its own list of times, or `plot` gives an error.",
          cue: "result:y",
          formula: "\\texttt{ty = (0:length(y)-1)*dt}",
        },
        {
          say: "Draw x, h and y below each other with subplot, and give each axis a name and a unit.",
          text: "Draw `x`, `h` and `y` below each other with `subplot`, and give each axis a name and a unit.",
          cue: "result:y",
          formula: "\\texttt{subplot(3,1,1)}",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Plot is for lines and stem is for samples. And c l c only empties the window.",
          text: "`plot` is for lines and `stem` is for samples. And `clc` only empties the window.",
          cue: "board:2",
        },
        {
          say: "Say convolution in three words: flip, slide, area.",
          cue: "board:3",
        },
        {
          say: "Say why you multiply by the time step. The command only adds numbers.",
          cue: "board:4",
        },
        {
          say: "And know the length. Two lists with five and three numbers give seven.",
          text: "And know the length. Two lists with 5 and 3 numbers give 7.",
          cue: "board:6",
          formula: "5 + 3 - 1 = 7",
        },
      ],
    },
  ],
  practice: (rand) => {
    const n = rand.of([4, 6, 10]);
    const m = rand.of([3, 5]);
    const [a, b, c, d] = rand.of([
      [1, 2, 3, 1],
      [2, 1, 1, 4],
      [3, 2, 1, 2],
    ] as const);
    const start = rand.of([1, 2]);
    const long = rand.of([3, 4]);
    return [
      number(
        `\`x\` has ${n} numbers and \`h\` has ${m}. How many numbers does \`conv(x,h)\` give?`,
        n + m - 1,
        "",
        `$${n} + ${m} - 1 = ${n + m - 1}$. The first number of h slides over all of x, and the rest hangs over at the end.`,
        1,
      ),
      number(
        `\`x=[${a} ${b}]\` and \`h=[${c} ${d}]\`. What is the middle number of \`conv(x,h)\`?`,
        a * d + b * c,
        "",
        `The three numbers are $${a} \\cdot ${c}$, then $${a} \\cdot ${d} + ${b} \\cdot ${c} = ${a * d + b * c}$, then $${b} \\cdot ${d}$.`,
        1,
      ),
      number(
        `The signal x starts at ${start} s and is ${long} s long. The signal h starts at 0 and is 2 s long. When does y end?`,
        start + long + 2,
        "s",
        `x ends at $${start} + ${long} = ${start + long}$ s, and h ends at 2 s. The ends add up to ${start + long + 2} s.`,
        1,
      ),
      order(
        rand,
        "Convolve two signals in MATLAB. Put the steps in order.",
        [
          "Clear the old variables",
          "Choose dt and make the list of times",
          "Make x and h",
          "Call conv and multiply by dt",
          "Make a longer list of times for y",
          "Plot with names on the axes",
        ],
        "x and h need the times first. And y gets its own times, because it is longer.",
      ),
      sort(
        rand,
        "What does each command empty or change?",
        {
          "Command window": ["`clc`"],
          Workspace: ["`clear`", "`x = 3`"],
          Figure: ["`clf`", "`hold on`", "`xlabel`"],
        },
        "The window shows text, the workspace keeps the variables, and the figure shows the curves.",
      ),
      choice(
        rand,
        "Your y has the right shape, but its top is at 100 and not at 1. The step is `dt=0.01`. What did you forget?",
        [
          "To multiply conv by dt",
          "To flip h before you call conv",
          "To clear the command window",
          "To make x longer",
        ],
        "conv adds 100 products of 1. Times 0.01 this is 1, the real area. It also flips h by itself.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is convolution?",
      say: "It gives the output of a linear system. Each small piece of the input makes an answer, and all the answers are added.",
    },
    {
      ask: "What is the impulse response?",
      say: "The output of a system after one very short kick. It tells everything about a linear system that doesn't change with time.",
    },
    {
      ask: "Say the steps of convolution on paper.",
      say: "Flip h, slide it by t, multiply it with x, and take the area. Then do it again for the next t.",
    },
    {
      ask: "Why do you multiply conv by d t?",
      say: "The command only adds products. An integral also needs the width of each strip, and that is the time step.",
    },
    {
      ask: "How long is the result?",
      say: "The number of values of both lists together, minus one.",
    },
    {
      ask: "When do you use stem and when plot?",
      say: "Stem for discrete signals, which exist only at single steps. Plot for continuous signals.",
    },
    {
      ask: "What is the difference between clc, clear and clf?",
      say: "The first empties the command window, the second deletes the variables, and the third empties the figure.",
    },
    {
      ask: "What does hold on do?",
      say: "It keeps the curve in the figure, so that the next plot is drawn into the same axes.",
    },
    {
      ask: "How do you make a square wave and a triangle?",
      say: "`square(2*pi*f*t)` gives a square wave, and `sawtooth(2*pi*f*t, 0.5)` gives a triangle. Without the 0.5 it climbs slowly and drops at once.",
    },
    {
      ask: "What is a unit step, and what is a ramp?",
      say: "A unit step jumps from zero to one at time zero. A ramp starts at zero and grows by one each second.",
    },
    {
      ask: "Does it matter which signal you flip?",
      say: "No. x with h gives the same as h with x. So flip the simpler one.",
    },
    {
      ask: "What does the dot do in dot star?",
      say: "It multiplies number by number. Without the dot, MATLAB does a matrix multiplication and often gives an error.",
    },
  ],
};
export default lesson;
