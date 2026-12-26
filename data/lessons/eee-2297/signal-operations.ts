import { line, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { axes, pieces, type Frame } from "./parts";

/** The signal of this lesson: a slope from 0 to 2, then a jump down. */
const tooth = (from: number, to: number): [number, number][] => [
  [from, 0],
  [to, 2],
  [to, 0],
];

const block = (from: number, to: number): [number, number][] => [
  [from, 0],
  [from, 2],
  [to, 2],
  [to, 0],
];

const wide: Frame = {
  at: [40, 90, 590, 210],
  x: [-4, 6],
  y: [0, 2.4],
  xName: "t",
};
const near: Frame = { ...wide, x: [-1, 5] };
const both: Frame = { ...wide, x: [-0.5, 6.5] };

const top: Frame = {
  at: [60, 40, 540, 120],
  x: [0, 6],
  y: [0, 6],
  yMarks: [2, 5],
};
const under: Frame = {
  ...top,
  at: [60, 230, 540, 130],
  yMarks: [2, 4, 6],
  xName: "t",
};

const lesson: Lesson = {
  id: "signal-operations",
  course: "EEE 2297",
  title: "Shift, squeeze, flip and add signals",
  topics: ["Basic operation on signals"],
  asked:
    "In five of the nine finals, for 2 to 5 marks a part, and class tests gave up to 10. You get a signal and sketch it after a change.",
  recap: "write",
  stages: {
    shift: {
      label:
        "A signal that rises from 0 to 2 and then jumps down. A later copy sits three seconds to the right, an earlier copy three seconds to the left.",
      draw: [
        axes({ ...wide, xMarks: [-3, -1, 2, 3, 5] }),
        pieces(wide, tooth(0, 2), { part: "base" }),
        text(335, 90, "x(t)", { part: "base" }),
        pieces(wide, tooth(3, 5), { part: "late", tone: "action" }),
        text(520, 90, "x(t − 3)", { part: "late", tone: "action" }),
        pieces(wide, tooth(-3, -1), { part: "early", tone: "action" }),
        text(150, 90, "x(t + 3)", { part: "early", tone: "action" }),
      ],
    },
    scale: {
      label:
        "The same signal at three speeds. The fast copy ends at one second, the first one at two, the slow copy at four. All are equally high.",
      draw: [
        axes({ ...near, xMarks: [1, 2, 4] }),
        pieces(near, tooth(0, 2), { part: "base" }),
        text(345, 95, "x(t)", { part: "base" }),
        pieces(near, tooth(0, 1), { part: "fast", tone: "action" }),
        text(200, 95, "x(2t)", { part: "fast", tone: "action" }),
        pieces(near, tooth(0, 4), { part: "slow", tone: "action" }),
        text(535, 95, "x(t/2)", { part: "slow", tone: "action" }),
      ],
    },
    rect: {
      label:
        "Two pulses around zero, both one high. The narrow one is one wide, the other one runs from minus 3 to 3.",
      draw: [
        axes({ ...wide, x: [-4.5, 4.5], xMarks: [-3, 3] }),
        pieces({ ...wide, x: [-4.5, 4.5] }, block(-0.5, 0.5), {
          part: "base",
        }),
        text(385, 95, "rect(t)", { part: "base", at: "start" }),
        pieces({ ...wide, x: [-4.5, 4.5] }, block(-3, 3), {
          part: "slow",
          tone: "action",
        }),
        text(545, 160, "rect(t/6)", {
          part: "slow",
          tone: "action",
          at: "start",
        }),
      ],
    },
    flip: {
      label:
        "The signal from 0 to 2, and its mirror image from minus 2 to 0 on the other side of the axis.",
      draw: [
        axes({ ...wide, x: [-3.5, 3.5], xMarks: [-2, 2] }),
        pieces({ ...wide, x: [-3.5, 3.5] }, tooth(0, 2), { part: "base" }),
        text(505, 105, "x(t)", { part: "base", at: "start" }),
        pieces({ ...wide, x: [-3.5, 3.5] }, tooth(0, -2), {
          part: "back",
          tone: "action",
        }),
        text(160, 105, "x(−t)", { part: "back", tone: "action", at: "end" }),
      ],
    },
    both: {
      label:
        "The signal runs from 0 to 2. After the shift by four it runs from 4 to 6. After the squeeze by two it runs from 2 to 3.",
      draw: [
        axes({ ...both, xMarks: [2, 3, 4, 6] }),
        pieces(both, tooth(0, 2), { part: "base" }),
        text(190, 90, "x(t)", { part: "base" }),
        pieces(both, tooth(4, 6), { part: "moved", dashed: true }),
        text(560, 90, "x(t − 4)", { part: "moved" }),
        pieces(both, tooth(2, 3), { part: "done", tone: "action" }),
        text(352, 90, "x(2t − 4)", { part: "done", tone: "action" }),
      ],
    },
    heights: {
      points: [
        "$3x(t)$: three times as high",
        "$-x(t)$: upside down",
        "$x_1 + x_2$, $x_1 x_2$: height by height",
        "$\\dfrac{dx}{dt}$: the slope at each moment",
        "$\\displaystyle\\int x\\,dt$: the area so far",
      ],
    },
    add: {
      label:
        "Above, a flat signal of height 2 until second 4, and a slope from second 2 to 5. Below, their sum in three pieces, cut at seconds 2 and 4.",
      draw: [
        axes(top),
        pieces(
          top,
          [
            [0, 2],
            [4, 2],
            [4, 0],
          ],
          { part: "one" },
        ),
        text(110, 95, "x_1", { part: "one" }),
        pieces(
          top,
          [
            [2, 0],
            [2, 2],
            [5, 5],
            [5, 0],
          ],
          { part: "two", dashed: true },
        ),
        text(560, 80, "x_2", { part: "two" }),
        axes({ ...under, xMarks: [2, 4, 5] }),
        pieces(
          under,
          [
            [0, 2],
            [2, 2],
            [2, 4],
            [4, 6],
            [4, 4],
            [5, 5],
            [5, 0],
          ],
          { part: "sum", tone: "action" },
        ),
        text(140, 285, "x_1 + x_2", { part: "sum", tone: "action" }),
        line(240, 30, 240, 360, { part: "cuts", dashed: true, tone: "soft" }),
        line(420, 30, 420, 360, { part: "cuts", dashed: true, tone: "soft" }),
      ],
    },
    write: {
      head: ["You see", "The picture of $x(t)$"],
      rows: [
        ["$x(t - a)$", "moves right by $a$"],
        ["$x(t + a)$", "moves left by $a$"],
        ["$x(at)$", "gets $a$ times narrower"],
        ["$x(t/a)$", "gets $a$ times wider"],
        ["$x(-t)$", "flips over the axis"],
        ["${x(at - b)}$", "solve for every corner"],
      ],
    },
  },
  scenes: [
    {
      id: "shift",
      title: "Later or earlier",
      lines: [
        {
          say: "Here is a signal. Exams give you one like this, change the time in its bracket, and ask for the new picture.",
          cue: "shift:base",
        },
        {
          say: "With t minus three, everything happens three seconds later. So the picture moves to the right.",
          cue: "shift:base,late",
          formula: "y(t) = x(t - 3)",
        },
        {
          say: "Why right, although there is a minus? The old jump was at two. The bracket is two when t is five.",
          cue: "shift:late",
          formula: "t - 3 = 2 \\;\\Rightarrow\\; t = 5",
        },
        {
          say: "With a plus, everything comes earlier, and the picture moves to the left.",
          cue: "shift:base,early",
          formula: "y(t) = x(t + 3)",
        },
      ],
    },
    {
      id: "scale",
      title: "Faster, slower, backwards",
      lines: [
        {
          say: "Two t runs twice as fast, like a video at double speed. So the picture is half as wide. Its height stays.",
          cue: "scale:base,fast",
          formula: "y(t) = x(2t)",
        },
        {
          say: "With t over two it runs at half speed, and gets twice as wide.",
          cue: "scale:base,slow",
          formula: "y(t) = x(t/2)",
        },
        {
          say: "A pulse is often written as rect of t. It is one wide, with its middle at zero. So rect of t over six is six wide.",
          text: "A pulse is often written as $\\text{rect}(t)$. It is one wide, with its middle at zero. So $\\text{rect}(t/6)$ is six wide.",
          cue: "rect:base,slow",
          formula: "\\text{rect}(t/6)",
        },
        {
          say: "With minus t it plays backwards. The picture flips over the vertical axis.",
          cue: "flip",
          formula: "y(t) = x(-t)",
        },
      ],
      stop: {
        question:
          "$x(t)$ is a pulse from $t = -3$ to $t = 3$. Where is $x(3t)$?",
        choices: [
          "From $-9$ to $9$",
          "From $-1$ to $1$",
          "From $0$ to $6$",
          "From $-3$ to $3$, three times as high",
        ],
        answer: 1,
        because:
          "$3t = 3$ gives $t = 1$, and $3t = -3$ gives $t = -1$. It runs three times as fast, so it is over sooner.",
      },
    },
    {
      id: "both",
      title: "Both at once",
      lines: [
        {
          say: "Now a shift and a squeeze together. Here many students lose marks, because they shift by the wrong amount.",
          cue: "both:base",
          formula: "y(t) = x(2t - 4)",
        },
        {
          say: "One rule always works. Set the bracket equal to each corner of the old picture, and solve for t.",
          cue: "both:base,done",
          formula: "2t - 4 = 0 \\qquad 2t - 4 = 2",
        },
        {
          say: "The corners were at zero and two. They are now at two and three. The heights stay the same.",
          cue: "both:done",
          formula: "t = 2 \\qquad\\quad t = 3",
        },
        {
          say: "You can also go step by step. Then shift first, by four, and squeeze afterwards.",
          cue: "both:moved,done",
          formula: "x(t) \\to x(t - 4) \\to x(2t - 4)",
        },
      ],
      stop: {
        question:
          "The same signal rises from $t = 0$ and jumps down at $t = 2$. Where does $x(6 - 2t)$ jump?",
        choices: ["At $t = 2$", "At $t = 3$", "At $t = 4$", "At $t = -2$"],
        answer: 0,
        because:
          "$6 - 2t = 2$ gives $t = 2$, and $6 - 2t = 0$ gives $t = 3$. So it is squeezed, and also flipped: it starts with the jump.",
      },
    },
    {
      id: "height",
      title: "Changes in height",
      lines: [
        {
          say: "Other operations change the height, and leave the time alone. A factor makes the signal higher. A minus turns it over.",
          cue: "heights:2",
        },
        {
          say: "Differentiation gives the slope of the signal. Integration gives the area that has come together so far.",
          cue: "heights:5",
        },
        {
          say: "To add two signals, cut the time wherever one of them starts or stops.",
          cue: "add:one,two,cuts",
        },
        {
          say: "Then add the heights, piece by piece. Write one line for each piece, and sketch it.",
          cue: "add:sum,cuts",
          formula:
            "z = \\begin{cases} 2 & 0 < t < 2 \\\\ 2 + t & 2 < t < 4 \\\\ t & 4 < t < 5 \\end{cases}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Always sketch the given signal first, and mark its corners and heights.",
          cue: "write",
        },
        {
          say: "Minus is later, so it goes right. Plus is earlier, so it goes left.",
          cue: "write:2",
        },
        {
          say: "A factor bigger than one makes it narrow. Dividing makes it wide. A minus before t flips it.",
          cue: "write:5",
        },
        {
          say: "For a mixed bracket, solve for every corner. Show these small equations, because they earn the marks.",
          cue: "write:6",
        },
        {
          say: "Then write the new times on the axis and the old heights on the curve. A sketch without numbers is worth little.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const ends = rand.of([4, 6, 8]);
    const late = rand.of([2, 3, 5]);
    const width = rand.of([6, 12, 18]);
    const fast = rand.of([2, 3]);
    const shift = rand.of([2, 6, 8]);
    const corner = rand.of([4, 6, 10]);
    const flat = rand.of([3, 4, 5]);
    const slope = rand.of([2, 3]);
    return [
      number(
        `A pulse $x(t)$ ends at $t = ${ends}$. When does $x(t - ${late})$ end?`,
        ends + late,
        "s",
        `$t - ${late} = ${ends}$ gives $t = ${ends + late}$. Minus means later.`,
      ),
      number(
        `$x(t) = 5\\,\\text{rect}(t/${width})$ is a pulse of width ${width}, with its middle at zero. How wide is $x(${fast}t)$?`,
        width / fast,
        "s",
        `It runs ${fast} times as fast, so its width is $${width}/${fast} = ${width / fast}$. Its height is still 5.`,
      ),
      number(
        `$x(t)$ has a jump at $t = ${corner}$. Where does $x(2t - ${shift})$ have it?`,
        (corner + shift) / 2,
        "s",
        `$2t - ${shift} = ${corner}$, so $t = (${corner} + ${shift})/2 = ${(corner + shift) / 2}$.`,
      ),
      choice(
        rand,
        "How do you get from $x(t)$ to $x(4 - t)$?",
        [
          "Flip it, then move it right by 4",
          "Flip it, then move it left by 4",
          "Move it right by 4, then flip it",
          "Flip it, and move nothing",
        ],
        "After the flip you have $x(-t)$. Moving it right by 4 puts $t - 4$ in the place of $t$: $x(-(t - 4)) = x(4 - t)$.",
      ),
      sort(
        rand,
        "What does each one change?",
        {
          "The time": ["$x(t + 5)$", "$x(t/3)$", "$x(-t)$"],
          "The height": ["$-x(t)$", "$x(t) + 2$"],
        },
        "What stands inside the bracket with $t$ moves the picture sideways. What stands outside moves it up or down.",
      ),
      order(
        rand,
        "You have to sketch $x(3t - 6)$. Put the steps in order.",
        [
          "Sketch $x(t)$ and mark its corners",
          "Set $3t - 6$ equal to the time of each corner",
          "Solve for $t$ to get the new corners",
          "Draw the old heights at the new corners",
        ],
        "This way works for every bracket, so you never have to remember which step comes first.",
      ),
      number(
        `$x_1 = ${flat}$ for $0 < t < 5$, and $x_2 = ${slope}t$ for $3 < t < 7$. Outside they are zero. How big is $x_1 + x_2$ at $t = 4$?`,
        flat + slope * 4,
        "",
        `At $t = 4$ both are on: $${flat} + ${slope} \\times 4 = ${flat + slope * 4}$.`,
      ),
    ];
  },
  written: [
    (rand) => {
      const high = rand.of([3, 4, 6]);
      const half = rand.of([2, 5]);
      const move = rand.of([2, 6]);
      return {
        ask: `$x(t) = ${high}\\,\\text{rect}(t/${2 * half})$. Sketch $x(t)$, $y_1(t) = x(2t - ${move})$ and $y_2(t) = x(t/2)$.`,
        guide: [
          [1, `$x(t)$: height ${high}, from $-${half}$ to $${half}$`],
          [
            1,
            `$y_1$: $2t - ${move} = -${half}$ gives $t = ${(move - half) / 2}$, and $2t - ${move} = ${half}$ gives $t = ${(move + half) / 2}$. Height ${high}`,
          ],
          [
            1,
            `$y_2$: $t/2 = \\pm${half}$, so it runs from $-${2 * half}$ to $${2 * half}$. Height ${high}`,
          ],
        ],
      };
    },
    (rand) => {
      const flat = rand.of([2, 3, 5]);
      const slope = rand.of([1, 2]);
      const n = slope === 1 ? "" : String(slope);
      return {
        ask: `$x_1(t) = ${flat}$ for $0 < t < 4$, and $x_2(t) = ${n}t$ for $1 < t < 6$. Outside they are zero. Find and sketch $z(t) = x_1(t) + x_2(t)$.`,
        guide: [
          [
            1,
            `Sketches of $x_1$ and $x_2$, with the cuts at $t = 1$ and $t = 4$`,
          ],
          [1, `$0 < t < 1$: $z = ${flat}$. $4 < t < 6$: $z = ${n}t$`],
          [1, `$1 < t < 4$: $z = ${flat} + ${n}t$`],
          [
            1,
            `The sketch: it jumps from ${flat} to ${flat + slope} at $t = 1$, reaches ${flat + 4 * slope}, falls to ${4 * slope} at $t = 4$, and ends from ${6 * slope} at $t = 6$`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "94f6adb1-314a-40cf-92b1-ab0fb647ea41",
      "4847cea6-f1c2-4261-80b0-765f758b94de",
      "db0a2be7-734d-43dc-9e4e-f21089489ac4",
    ],
    final: [
      "213ce962-0a49-4143-aa5e-9210696375b8",
      "a8fe4905-15bf-44fc-a995-9b9282ae3b03",
      "b90d886e-5650-4d08-99ca-d8b373c3e354",
      "659d030b-f388-42dd-8d5d-a3277b960c76",
      "08356435-67f6-46b7-b042-2387f1a0f74e",
      "16ff021d-2d22-4fbd-bbf1-61219b5f7054",
    ],
  },
};
export default lesson;
