import { text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { plane, tidy } from "./parts";

const polar = plane({
  zero: [150, 340],
  unit: 80,
  left: 120,
  right: 490,
  up: 310,
  down: 60,
});
const turning = plane({
  zero: [260, 350],
  unit: 110,
  left: 230,
  right: 390,
  up: 330,
  down: 50,
});
const cis = (r: number, degrees: number): [number, number] => [
  r * Math.cos((degrees * Math.PI) / 180),
  r * Math.sin((degrees * Math.PI) / 180),
];
const around = plane({ zero: [340, 210], unit: 75, up: 205, down: 200 });
const wide = plane({
  zero: [340, 206],
  unit: 42,
  left: 290,
  right: 290,
  up: 210,
  down: 200,
});

const lesson: Lesson = {
  id: "complex-roots",
  course: "Math 2227",
  title: "Complex numbers: powers, roots and regions",
  topics: ["Complex number system"],
  asked:
    "In all five class tests we have, for 5 to 10 marks, and in most finals for 4 marks. Roots, De Moivre’s theorem and the triangle inequality come again and again.",
  recap: "write",
  stages: {
    arrow: {
      label:
        "A complex number as an arrow from zero. It goes x to the right and y up. It has the length r and the angle theta.",
      draw: [
        polar.axes,
        polar.line(4, 0, 4, 2.6, { part: "parts", dashed: true }),
        polar.line(0, 2.6, 4, 2.6, { part: "parts", dashed: true }),
        text(...polar.at(2, -0.35), "x", { part: "parts" }),
        text(...polar.at(-0.35, 1.3), "y", { part: "parts" }),
        polar.arrow(0, 0, 4, 2.6, { part: "arrow polar", tone: "action" }),
        text(...polar.at(4.35, 2.9), "z", { part: "arrow", tone: "action" }),
        text(...polar.at(1.75, 1.6), "r", { part: "polar", tone: "action" }),
        polar.arc(0, 0, 1.1, 0, 33, { part: "polar", tone: "action" }),
        text(...polar.at(1.5, 0.42), "θ", { part: "polar", tone: "action" }),
      ],
    },
    turn: {
      label:
        "Two arrows and their product. The angle of the product is the sum of both angles.",
      draw: [
        turning.axes,
        turning.arrow(0, 0, ...cis(1.9, 25), { part: "one" }),
        text(...turning.at(...cis(2.12, 25)), "z_1", { part: "one" }),
        turning.arrow(0, 0, ...cis(1.45, 50), { part: "two" }),
        text(...turning.at(...cis(1.68, 50)), "z_2", { part: "two" }),
        turning.arrow(0, 0, ...cis(2.55, 75), {
          part: "product",
          tone: "action",
        }),
        text(...turning.at(...cis(2.68, 65)), "z_1 z_2", {
          part: "product",
          tone: "action",
        }),
        turning.turn(0, 0, 0.75, 0, 73, { part: "product", tone: "action" }),
        text(...turning.at(...cis(1.9, 125)), "angles add", {
          part: "product",
          tone: "action",
        }),
      ],
    },
    power: {
      label:
        "An arrow of length one at thirty degrees. Its square is at sixty, its cube at ninety, and its fourth power at one hundred and twenty degrees.",
      draw: [
        turning.axes,
        turning.arc(0, 0, 2, 0, 180, { tone: "soft", dashed: true }),
        [1, 2, 3, 4].map((n) => [
          turning.arrow(0, 0, ...cis(2, 30 * n), {
            tone: n === 1 ? "ink" : "action",
          }),
          text(
            ...turning.at(...cis(n === 3 ? 2.33 : 2.3, n === 3 ? 82 : 30 * n)),
            n === 1 ? "z" : `z^${n}`,
            { tone: n === 1 ? "ink" : "action" },
          ),
        ]),
        turning.arc(0, 0, 0.7, 0, 30),
        text(...turning.at(0.95, 0.2), "θ"),
      ],
    },
    proof: {
      steps: [
        "$n = 1$: both sides are the same",
        "Take it as true for $n = k$",
        "Multiply both sides by $\\cos\\theta + i\\sin\\theta$",
        "Angles add: $k\\theta + \\theta = (k+1)\\theta$",
        "So it is true for $k + 1$, and for all whole $n \\ge 1$",
      ],
    },
    roots: {
      label:
        "The four fourth roots of minus sixteen lie on a circle of radius two, at 45, 135, 225 and 315 degrees.",
      draw: [
        around.axes,
        around.circle(0, 0, 2, { part: "circle", tone: "soft" }),
        around.arrow(0, 0, ...cis(2, 45), { part: "first", tone: "action" }),
        text(...around.at(...cis(2.65, 40)), "45°", {
          part: "first",
          tone: "action",
        }),
        [135, 225, 315].map((a) => [
          around.arrow(0, 0, ...cis(2, a), { part: "others", tone: "action" }),
          text(
            ...around.at(...cis(2.75, a === 135 ? 141 : a === 225 ? 219 : 321)),
            `${a}°`,
            { part: "others", tone: "action" },
          ),
        ]),
        around.turn(0, 0, 0.8, 45, 131, { part: "step", tone: "action" }),
        text(...around.at(0.6, 1.25), "90°", { part: "step", tone: "action" }),
        text(...around.at(2.25, -0.35), "2", { part: "circle" }),
      ],
    },
    square: {
      steps: [
        "$(x + iy)^2 = -5 + 12i$",
        "Real parts: $x^2 - y^2 = -5$",
        "Imaginary parts: $2xy = 12$",
        "Lengths: $x^2 + y^2 = 13$",
        "So $x^2 = 4$ and $y^2 = 9$",
        "$xy$ is positive: $\\pm(2 + 3i)$",
      ],
    },
    distance: {
      label:
        "All points z at the distance r from the point a form a circle around a.",
      draw: [
        around.hatch(
          (x, y) =>
            Math.hypot(x - 1.4, y - 0.7) < 1.57 &&
            Math.hypot(x - 1.25, y - 0.5) > 0.36 &&
            Math.hypot(x - 1.75, y - 1.42) > 0.3,
          { part: "inside", tone: "soft", only: true },
        ),
        around.axes,
        around.circle(1.4, 0.7, 1.6, { part: "circle", tone: "action" }),
        around.dot(1.4, 0.7),
        text(...around.at(1.2, 0.4), "a"),
        around.line(1.4, 0.7, 2.6, 1.76, { tone: "action" }),
        around.dot(2.6, 1.76, { tone: "action" }),
        text(...around.at(2.85, 2.05), "z", { tone: "action" }),
        text(...around.at(1.75, 1.45), "r", { tone: "action" }),
      ],
    },
    ellipse: {
      label:
        "An ellipse around the points minus three and three. It reaches five to the right and four up. From any point of its edge the two distances add up to ten.",
      draw: [
        wide.hatch(
          (x, y) => (x / 5) ** 2 + (y / 4) ** 2 < 1,
          {
            part: "inside",
            tone: "action",
            only: true,
          },
          30,
        ),
        wide.axes,
        wide.trace((t) => [5 * Math.cos(t), 4 * Math.sin(t)], 0, 2 * Math.PI, {
          part: "edge",
          tone: "action",
        }),
        wide.dot(-3, 0, { part: "foci" }),
        wide.dot(3, 0, { part: "foci" }),
        text(...wide.at(-3, -0.6), "−3", { part: "foci" }),
        text(...wide.at(3, -0.6), "3", { part: "foci" }),
        wide.line(-3, 0, 1.4, 3.84, { part: "sum" }),
        wide.line(3, 0, 1.4, 3.84, { part: "sum" }),
        wide.dot(1.4, 3.84, { part: "sum" }),
        text(...wide.at(5.45, 0.55), "5", { part: "half" }),
        text(...wide.at(-0.45, 3.3), "4", { part: "half" }),
      ],
    },
    triangle: {
      label:
        "The arrows z one and z two follow each other. Their sum closes the triangle, and it is shorter than the way along both.",
      draw: [
        polar.axes,
        polar.arrow(0, 0, 3.4, 0.7, { part: "way" }),
        text(...polar.at(2.5, 0.98), "z_1", { part: "way" }),
        polar.arrow(3.4, 0.7, 4.6, 3.1, { part: "way" }),
        text(...polar.at(4.45, 1.7), "z_2", { part: "way" }),
        polar.arrow(0, 0, 4.6, 3.1, { part: "sum", tone: "action" }),
        text(...polar.at(1.7, 2.1), "z_1 + z_2", {
          part: "sum",
          tone: "action",
        }),
      ],
    },
    write: {
      steps: [
        "Draw the point, then find $r$ and $\\theta$",
        "Power: length $r^n$, angle $n\\theta$",
        "Roots: length $r^{1/n}$, angles $\\dfrac{\\theta + 2\\pi k}{n}$, $k = 0$ to $n - 1$",
        "$\\sqrt{a + ib}$: compare real parts, imaginary parts and lengths",
        "Region: $|z - a|$ is a distance",
      ],
    },
  },
  scenes: [
    {
      id: "arrow",
      title: "A number is an arrow",
      lines: [
        {
          say: "A complex number is an arrow in a plane. Its real part goes to the right, and its imaginary part goes up.",
          cue: "arrow:arrow,parts",
          formula: "z = x + iy",
        },
        {
          say: "The same arrow has a length and an angle. We call them the modulus and the argument.",
          cue: "arrow:polar",
          formula: "z = r(\\cos\\theta + i\\sin\\theta) = re^{i\\theta}",
        },
        {
          say: "The length comes from Pythagoras. The angle comes from y over x, but look at the picture to see which quarter you are in.",
          text: "The length comes from Pythagoras. The angle comes from $y/x$, but look at the picture to see which quarter you are in.",
          cue: "arrow:arrow,parts,polar",
          formula: "r = \\sqrt{x^2 + y^2} \\qquad \\tan\\theta = \\dfrac{y}{x}",
        },
      ],
      stop: {
        question: "What is the argument of $-2 + 2i$?",
        choices: ["45°", "−45°", "135°", "225°"],
        answer: 2,
        because:
          "$\\tan\\theta = -1$ fits both −45° and 135°. The point lies on the left and above, so it is 135°.",
      },
    },
    {
      id: "turn",
      title: "To multiply is to turn",
      lines: [
        {
          say: "Now multiply two arrows. Their lengths multiply, and their angles add.",
          cue: "turn:one,two,product",
          formula: "z_1z_2 = r_1r_2\\,e^{i(\\theta_1 + \\theta_2)}",
        },
        {
          say: "Take an arrow of length one, and multiply it by itself n times. It turns n times as far.",
          text: "Take an arrow of length 1, and multiply it by itself $n$ times. It turns $n$ times as far.",
          cue: "power",
          formula: "z^n = e^{in\\theta}",
        },
        {
          say: "Written with cosine and sine, this is De Moivre's theorem.",
          cue: "power",
          formula:
            "\\begin{aligned}&(\\cos\\theta + i\\sin\\theta)^n\\\\&= \\cos n\\theta + i\\sin n\\theta\\end{aligned}",
        },
        {
          say: "Prove it step by step, by induction. It is true for one. Take it as true for k, and multiply once more.",
          text: "Prove it step by step, by induction. It is true for 1. Take it as true for $k$, and multiply once more.",
          cue: "proof:3",
        },
        {
          say: "The angles add, so it is also true for k plus one. That is why it holds for every positive whole number.",
          text: "The angles add, so it is also true for $k + 1$. That is why it holds for every positive whole number.",
          cue: "proof:5",
        },
      ],
    },
    {
      id: "roots",
      title: "Roots sit on a circle",
      lines: [
        {
          say: "A root goes backwards. Let's find the fourth roots of minus sixteen. This number has length sixteen, and it points to the left.",
          text: "A root goes backwards. Let’s find the fourth roots of −16. This number has length 16, and it points to the left.",
          cue: "roots:circle",
          formula: "z^4 = -16 = 16\\,e^{i\\,180°}",
        },
        {
          say: "Take the root of the length, and divide the angle by four. So the first root has length two, at forty five degrees.",
          text: "Take the root of the length, and divide the angle by 4. So the first root has length 2, at 45°.",
          cue: "roots:circle,first",
          formula: "\\sqrt[4]{16} = 2 \\qquad \\dfrac{180°}{4} = 45°",
        },
        {
          say: "But after a full turn, minus sixteen still points the same way. So you may add full turns before you divide.",
          text: "But after a full turn, −16 still points the same way. So you may add full turns before you divide.",
          cue: "roots:first,step",
          formula: "\\dfrac{180° + 360°k}{4} = 45° + 90°k",
        },
        {
          say: "That gives four roots, in equal steps on one circle. The next one would be the first again.",
          cue: "roots:circle,first,others",
          formula: "k = 0, 1, 2, 3",
        },
        {
          say: "For a square root there is a way without angles. Call it x plus i y, square it, and compare real and imaginary parts.",
          text: "For a square root there is a way without angles. Call it $x + iy$, square it, and compare real and imaginary parts.",
          cue: "square:3",
          formula: "\\sqrt{-5 + 12i} = x + iy",
        },
        {
          say: "The lengths give one more equation. Add the first to it, and x and y come out at once.",
          text: "The lengths give one more equation. Add the first to it, and $x$ and $y$ come out at once.",
          cue: "square:6",
        },
      ],
      stop: {
        question:
          "How many degrees lie between two neighbours among the roots of $z^5 = 7$?",
        choices: ["36°", "72°", "90°", "35°"],
        answer: 1,
        because:
          "Five roots share one full turn: $360°/5 = 72°$. How big the number is only changes the circle.",
      },
    },
    {
      id: "regions",
      title: "Distances draw shapes",
      lines: [
        {
          say: "The length of z minus a is the distance from z to a. So read an equation with such lengths as a sentence about distances.",
          text: "The length of $z - a$ is the distance from $z$ to $a$. So read an equation with such lengths as a sentence about distances.",
          cue: "distance",
          formula: "|z - a| = r",
        },
        {
          say: "All points closer than r are a neighbourhood of a. A set that also holds its whole edge is called closed.",
          text: "All points closer than $r$ are a **neighbourhood** of $a$. A set that also holds its whole edge is called **closed**.",
          cue: "distance:inside,circle",
          formula: "|z - a| < r",
        },
        {
          say: "Here two distances add up to ten. That is an ellipse, and the two fixed points are its foci.",
          cue: "ellipse:edge,foci,sum",
          formula: "|z - 3| + |z + 3| = 10",
        },
        {
          say: "The sum is twice the long half axis, so a is five. Pythagoras gives the other one, b. It is four.",
          text: "The sum is twice the long half axis, so $a = 5$. Pythagoras gives the other one: $b = 4$.",
          cue: "ellipse:edge,half",
          formula: "b^2 = a^2 - c^2 = 25 - 9 = 16",
        },
        {
          say: "If the sum has to be less than ten, take every point inside, without the edge.",
          cue: "ellipse:inside,edge",
          formula: "|z - 3| + |z + 3| < 10",
        },
        {
          say: "A triangle says one more thing. The straight way is never longer than the way along the other two sides.",
          cue: "triangle:way,sum",
          formula: "|z_1 + z_2| \\le |z_1| + |z_2|",
        },
        {
          say: "To prove it, square the left side. Its middle term is at most twice the product of the two lengths.",
          cue: "triangle:sum",
          formula: "2\\,\\text{Re}(z_1\\bar z_2) \\le 2|z_1||z_2|",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "First draw the number, and read off its length and its angle.",
          cue: "write:1",
        },
        {
          say: "For a power, raise the length and multiply the angle.",
          cue: "write:2",
        },
        {
          say: "For roots, take the root of the length, add full turns, and divide. Then mark all of them on a circle.",
          cue: "write:3",
        },
        {
          say: "For a square root, compare real parts, imaginary parts and lengths.",
          cue: "write:4",
        },
        {
          say: "For a region, say in words which distances are meant. Then draw it.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [name, angle, quarter] = rand.of([
      ["$-1 + i\\sqrt3$", 120, "left and above"],
      ["$-3 - 3i$", 225, "left and below"],
      ["$1 - i\\sqrt3$", 300, "right and below"],
      ["$-\\sqrt3 + i$", 150, "left and above"],
    ] as const);
    const power = rand.of([4, 8, 12]);
    const n = rand.of([3, 5, 6, 9]);
    const [square, root, ...wrong] = rand.of([
      ["3 + 4i", "2 + i", "2 - i", "1 + 2i", "\\sqrt3 + 2i"],
      ["5 + 12i", "3 + 2i", "3 - 2i", "2 + 3i", "\\sqrt5 + 2i\\sqrt3"],
      ["-3 + 4i", "1 + 2i", "1 - 2i", "2 + i", "-\\sqrt3 + 2i"],
    ]);
    return [
      number(
        `What is the argument of ${name}? Give it in degrees, between 0 and 360.`,
        angle,
        "°",
        `The point lies ${quarter}. In that quarter, the angle with this tangent is ${angle}°.`,
      ),
      number(
        `Use De Moivre’s theorem. What is $(1 + i)^{${power}}$? It is a real number.`,
        2 ** (power / 2) * Math.cos((power * Math.PI) / 4),
        "",
        `$1 + i$ has length $\\sqrt2$ and angle 45°. So the power has length $2^{${power / 2}} = ${2 ** (power / 2)}$ and angle $${power} \\times 45° = ${power * 45}°$. That is ${tidy(2 ** (power / 2) * Math.cos((power * Math.PI) / 4))}.`,
      ),
      number(
        `Look at all roots of $z^{${n}} = -1$. Which is the smallest angle among them, in degrees?`,
        180 / n,
        "°",
        `$-1$ has the angle 180°. The first root has $180°/${n} = ${180 / n}°$. The others follow in steps of ${360 / n}°.`,
      ),
      choice(
        rand,
        `Which of these is a square root of $${square}$?`,
        [`$${root}$`, ...wrong.map((one) => `$${one}$`)],
        `Square it to check: $(${root})^2 = ${square}$. You can’t take the root of each part by itself.`,
      ),
      sort(
        rand,
        "Which shape does each equation draw?",
        {
          Circle: ["$|z - 2i| = 3$", "$|z + 1| = 1$"],
          Ellipse: ["$|z - 1| + |z + 1| = 4$"],
          Line: ["$|z - 1| = |z + 1|$", "$|z| = |z - 4i|$"],
        },
        "One fixed distance is a circle. A fixed sum of two distances is an ellipse. Two equal distances give the line in the middle.",
      ),
      order(
        rand,
        "Prove De Moivre’s theorem by induction. What comes first?",
        [
          "Show that it is true for $n = 1$",
          "Take it as true for $n = k$",
          "Multiply both sides by $\\cos\\theta + i\\sin\\theta$",
          "Add the angles, and get $(k + 1)\\theta$",
        ],
        "The last step is the same statement with $k + 1$ in place of $k$. So each whole number gives the next one.",
      ),
      choice(
        rand,
        "$|a + b| \\le |a| + |b|$ is always true. Put in $a = z_1 - z_2$ and $b = z_2$. What do you get?",
        [
          "$|z_1 - z_2| \\ge |z_1| - |z_2|$",
          "$|z_1 - z_2| \\le |z_1| - |z_2|$",
          "$|z_1 - z_2| = |z_1| - |z_2|$",
          "$|z_1 - z_2| \\ge |z_1| + |z_2|$",
        ],
        "$a + b = z_1$, so $|z_1| \\le |z_1 - z_2| + |z_2|$. Take $|z_2|$ to the other side.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [n, size, r] = rand.of([
        [3, 27, 3],
        [4, 81, 3],
        [6, 64, 2],
        [3, 64, 4],
      ]);
      const ring = plane({ zero: [340, 210], unit: 65, up: 205, down: 200 });
      return {
        ask: `Find all values of $z$ for which $z^{${n}} = -${size}$, and show them in the complex plane.`,
        guide: [
          [1, `Polar form: $-${size} = ${size}\\,e^{i(\\pi + 2\\pi k)}$`],
          [
            2,
            `$z = ${r}\\,e^{i(\\pi + 2\\pi k)/${n}}$ with $k = 0, 1, \\ldots, ${n - 1}$`,
          ],
          [
            1,
            `The angles are ${Array.from({ length: n }, (_, k) => `${(180 + 360 * k) / n}°`).join(", ")}`,
          ],
          [
            1,
            `A circle of radius ${r} with ${n} points on it, ${360 / n}° apart`,
          ],
        ],
        figure: {
          label: "All roots on one circle, in equal steps.",
          draw: [
            ring.axes,
            ring.circle(0, 0, 2.4, { tone: "soft" }),
            Array.from({ length: n }, (_, k) =>
              ring.arrow(0, 0, ...cis(2.4, (180 + 360 * k) / n), {
                tone: "action",
              }),
            ),
          ],
        },
      };
    },
    () => ({
      ask: "State De Moivre’s theorem for a whole positive power. Prove it by induction.",
      guide: [
        [
          1,
          "$(\\cos\\theta + i\\sin\\theta)^n = \\cos n\\theta + i\\sin n\\theta$",
        ],
        [1, "It is true for $n = 1$. Take it as true for $n = k$"],
        [
          1,
          "Multiply: $(\\cos k\\theta + i\\sin k\\theta)(\\cos\\theta + i\\sin\\theta)$. The real part is $\\cos k\\theta\\cos\\theta - \\sin k\\theta\\sin\\theta$, and the imaginary part is $\\sin k\\theta\\cos\\theta + \\cos k\\theta\\sin\\theta$",
        ],
        [
          1,
          "This is $\\cos(k + 1)\\theta + i\\sin(k + 1)\\theta$, so it holds for every $n$",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "b019dd90-3565-4313-ae5c-2690c2e76234",
      "e13b8184-24c9-43ab-a79c-45ae5703817f",
      "dadd3d7a-216d-4cd6-b169-c8bec03a636b",
      "be9475f3-0f40-4e02-b38b-1e1c6bcc8485",
    ],
    final: [
      "c2f98645-b418-4d01-bf67-b620c8499004",
      "d1239c17-d8b6-4730-af86-6baa714d7614",
      "1334cb6a-1e0b-4827-b31a-43a85f26fda4",
    ],
  },
};
export default lesson;
