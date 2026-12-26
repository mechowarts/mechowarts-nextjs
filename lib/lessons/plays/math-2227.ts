import { bessel, plane, tidy } from "@/data/lessons/math-2227/parts";
import { box, dot, graph, line, placeIn, text, type Graph } from "../draw";
import type { Play } from "../types";

const cis = (r: number, degrees: number): [number, number] => [
  r * Math.cos((degrees * Math.PI) / 180),
  r * Math.sin((degrees * Math.PI) / 180),
];

const roots: Play = {
  knobs: [
    { id: "n", name: "n", from: 2, to: 8, step: 1, start: 3 },
    {
      id: "angle",
      name: "Angle of the number",
      unit: "°",
      from: 0,
      to: 360,
      step: 5,
      start: 60,
    },
  ],
  goals: [
    {
      ask: "Every arrow is an $n$-th root of a number of length 1. Make the roots of $z^3 = -1$.",
      hint: "$-1$ points to the left. Which angle is that?",
      done: ({ n, angle }) => n === 3 && Math.abs(angle - 180) < 6,
    },
    {
      ask: "Now find a number whose fourth roots lie exactly on the two axes.",
      hint: "One of the roots has to be 1. What is $1^4$?",
      done: ({ n, angle }) => n === 4 && (angle < 6 || angle > 354),
    },
    {
      ask: "Find $n$ and a number, so that one root is $i$ and the next one is 60° further.",
      hint: "Steps of 60° mean six roots. Then six times 90°, without full turns, is the angle of the number.",
      done: ({ n, angle }) => n === 6 && Math.abs(angle - 180) < 6,
    },
  ],
  show: ({ n, angle }) => {
    const sheet = plane({ zero: [340, 210], unit: 160, up: 205, down: 200 });
    const all = Array.from({ length: n }, (_, k) => (angle + 360 * k) / n);
    return {
      label: `The ${n} roots of a number at ${angle} degrees, on a circle, ${tidy(360 / n)} degrees apart.`,
      draw: [
        sheet.axes,
        sheet.circle(0, 0, 1, { tone: "soft" }),
        all.map((a) => sheet.arrow(0, 0, ...cis(1, a), { tone: "action" })),
        sheet.dot(...cis(1, angle)),
        text(...sheet.at(...cis(1.18, angle + 9)), "z^n"),
      ],
      read: [
        ["First root", tidy(angle / n, 1) + "°"],
        ["Step", tidy(360 / n, 1) + "°"],
      ],
    };
  },
};

/** Which value (Re z)/z has, when z comes to zero under an angle. */
const waysToZero: Play = {
  knobs: [
    {
      id: "angle",
      name: "z comes from the angle",
      unit: "°",
      from: 0,
      to: 180,
      step: 5,
      start: 30,
    },
  ],
  goals: [
    {
      ask: "$f = (\\text{Re}\\,z)/z$. From which side does $f$ go to zero?",
      hint: "The real part of $z$ has to be zero all the way.",
      done: ({ angle }) => Math.abs(angle - 90) < 4,
    },
    {
      ask: "Find a way on which $f$ stays exactly 1.",
      hint: "Then $z$ and its real part are the same number.",
      done: ({ angle }) => angle < 4 || angle > 176,
    },
    {
      ask: "Every way ends on the teal circle. Bring $f$ to its lowest point, $0.5 - 0.5i$.",
      hint: "$f = \\cos\\theta\\,e^{-i\\theta}$. Look for equal real and imaginary parts of $z$.",
      done: ({ angle }) => Math.abs(angle - 45) < 4,
    },
  ],
  show: ({ angle }) => {
    const left = plane({
      zero: [160, 230],
      unit: 100,
      left: 140,
      right: 150,
      up: 190,
      down: 160,
    });
    const right = plane({
      zero: [430, 230],
      unit: 190,
      left: 50,
      right: 235,
      up: 190,
      down: 160,
      names: ["u", "v"],
    });
    const [c, s] = cis(1, angle);
    return {
      label: `z comes to zero from ${angle} degrees, and f goes to ${tidy(c * c)} and ${tidy(-c * s)} i.`,
      draw: [
        left.axes,
        left.arrow(1.3 * c, 1.3 * s, 0.1 * c, 0.1 * s, { tone: "action" }),
        text(...left.at(1.42 * c - 0.1, 1.42 * s + 0.25), "z", {
          tone: "action",
        }),
        right.axes,
        right.circle(0.5, 0, 0.5, { tone: "action" }),
        right.dot(c * c, -c * s),
        text(...right.at(c * c + 0.06, -c * s + 0.13), "f", { at: "start" }),
      ],
      read: [
        [
          "f goes to",
          `${tidy(c * c)} ${c * s > 0 ? "−" : "+"} ${tidy(Math.abs(c * s))}i`,
        ],
      ],
    };
  },
};

/** A circle that catches singular points of 1/(z^2 - 4). */
const catching: Play = {
  knobs: [
    { id: "x", name: "Middle", from: -4, to: 4, step: 0.1, start: 0 },
    { id: "r", name: "Radius", from: 0.5, to: 4.5, step: 0.1, start: 1 },
  ],
  goals: [
    {
      ask: "The singular points of $1/(z^2 - 4)$ are $-2$ and 2. Move the circle, so that the integral is $\\pi i/2$.",
      hint: "At 2 the rest is $1/(z + 2) = 1/4$. Times $2\\pi i$, that is $\\pi i/2$.",
      done: ({ x, r }) => Math.abs(x - 2) < r && Math.abs(x + 2) > r,
    },
    {
      ask: "Now make it $-\\pi i/2$.",
      hint: "At $-2$ the rest is $1/(z - 2)$. Which sign does it have there?",
      done: ({ x, r }) => Math.abs(x + 2) < r && Math.abs(x - 2) > r,
    },
    {
      ask: "Catch both singular points. What comes out?",
      hint: "The circle has to reach over $-2$ and over 2.",
      done: ({ x, r }) => Math.abs(x + 2) < r && Math.abs(x - 2) < r,
    },
  ],
  show: ({ x, r }) => {
    const sheet = plane({
      zero: [340, 200],
      unit: 48,
      left: 320,
      right: 320,
      up: 195,
      down: 195,
    });
    const right = Math.abs(x - 2) < r;
    const left = Math.abs(x + 2) < r;
    return {
      label: `A circle around ${tidy(x)} with the radius ${tidy(r)}. Points inside: ${Number(left) + Number(right)}.`,
      draw: [
        sheet.axes,
        sheet.trace(
          (t) => [
            Math.max(-7, Math.min(7, x + r * Math.cos(t))),
            Math.max(-4.4, Math.min(4.1, r * Math.sin(t))),
          ],
          0,
          2 * Math.PI,
          { tone: "action" },
          90,
        ),
        sheet.dot(x, 0, { tone: "action" }),
        sheet.cross(-2, 0),
        sheet.cross(2, 0),
        text(...sheet.at(-2, -0.65), "−2"),
        text(...sheet.at(2, -0.65), "2"),
      ],
      read: [
        ["Inside", String(Number(left) + Number(right))],
        [
          "Integral",
          left === right
            ? left
              ? "πi/2 − πi/2 = 0"
              : "0"
            : right
              ? "πi/2"
              : "−πi/2",
        ],
      ],
    };
  },
};

/** How far a Taylor series of 1/(z^2 - 4) reaches from its centre. */
const reaching: Play = {
  knobs: [
    {
      id: "x",
      name: "Centre, real part",
      from: -4,
      to: 4,
      step: 0.1,
      start: 1,
    },
    {
      id: "y",
      name: "Centre, imaginary part",
      from: -3,
      to: 3,
      step: 0.1,
      start: 0,
    },
  ],
  goals: [
    {
      ask: "$1/(z^2 - 4)$ breaks down at $-2$ and at 2. Put the centre between them, so that the series reaches as far as it can.",
      hint: "Stay on the real axis between the two points. Where are both equally far away?",
      done: ({ x, y }) => Math.abs(x) < 0.15 && Math.abs(y) < 0.15,
    },
    {
      ask: "Now find a centre on the imaginary axis with a reach of 3.",
      hint: "The centre, 0 and 2 make a right triangle. One short side is 2, and the reach 3 is the long side. What is $\\sqrt{3^2 - 2^2}$?",
      done: ({ x, y }) =>
        Math.abs(x) < 0.15 && Math.abs(Math.hypot(2, y) - 3) < 0.1,
    },
    {
      ask: "Put the centre so close to 2 that the series reaches less than 0.5.",
      hint: "The reach is the distance to the nearest singular point.",
      done: ({ x, y }) => {
        const far = Math.hypot(x - 2, y);
        return far < 0.5 && far > 0.05;
      },
    },
  ],
  show: ({ x, y }) => {
    const sheet = plane({
      zero: [340, 205],
      unit: 45,
      left: 320,
      right: 320,
      up: 205,
      down: 205,
    });
    const reach = Math.min(Math.hypot(x - 2, y), Math.hypot(x + 2, y));
    const clip = (a: number, limit: number) =>
      Math.max(-limit, Math.min(limit, a));
    return {
      label: `The centre is ${tidy(x)} and ${tidy(y)} i. The series reaches ${tidy(reach)}.`,
      draw: [
        sheet.axes,
        sheet.cross(-2, 0),
        sheet.cross(2, 0),
        text(...sheet.at(-2.35, -0.6), "−2"),
        text(...sheet.at(2.35, -0.6), "2"),
        sheet.trace(
          (t) => [
            clip(x + reach * Math.cos(t), 7.3),
            clip(y + reach * Math.sin(t), 4.5),
          ],
          0,
          2 * Math.PI,
          { tone: "action" },
          90,
        ),
        sheet.dot(x, y, { tone: "action" }),
      ],
      read: [
        ["To 2", tidy(Math.hypot(x - 2, y), 1)],
        ["To −2", tidy(Math.hypot(x + 2, y), 1)],
        ["Reach", tidy(reach, 1)],
      ],
    };
  },
};

/** One point z, and where z squared puts it. */
const squaring: Play = {
  knobs: [
    { id: "r", name: "Length of z", from: 0.2, to: 2, step: 0.05, start: 1 },
    {
      id: "angle",
      name: "Angle of z",
      unit: "°",
      from: 0,
      to: 355,
      step: 5,
      start: 30,
    },
  ],
  goals: [
    {
      ask: "$w = z^2$. Bring $w$ to $-4$.",
      hint: "The length is squared and the angle is doubled. $-4$ has the length 4 and the angle 180°.",
      done: ({ r, angle }) =>
        Math.abs(r - 2) < 0.06 &&
        (Math.abs(angle - 90) < 4 || Math.abs(angle - 270) < 4),
    },
    {
      ask: "Bring $w$ to $i$.",
      hint: "Half of 90° is 45°. What is the root of 1?",
      done: ({ r, angle }) =>
        Math.abs(r - 1) < 0.06 &&
        (Math.abs(angle - 45) < 4 || Math.abs(angle - 225) < 4),
    },
    {
      ask: "There is a second $z$ with $w = i$. Find the one below the real axis.",
      hint: "Turn $z$ by 180°. Then $w$ makes a full turn, and comes back.",
      done: ({ r, angle }) =>
        Math.abs(r - 1) < 0.06 && Math.abs(angle - 225) < 4,
    },
  ],
  show: ({ r, angle }) => {
    const left = plane({
      zero: [165, 210],
      unit: 72,
      left: 155,
      right: 160,
      up: 200,
      down: 190,
    });
    const right = plane({
      zero: [510, 210],
      unit: 36,
      left: 155,
      right: 160,
      up: 200,
      down: 190,
      names: ["u", "v"],
    });
    const z = cis(r, angle);
    const w = cis(r * r, 2 * angle);
    return {
      label: `z has the length ${tidy(r)} and the angle ${angle} degrees. Its square has the length ${tidy(r * r)} and the angle ${(2 * angle) % 360} degrees.`,
      draw: [
        left.axes,
        left.arrow(0, 0, ...z, { tone: "action" }),
        left.arc(0, 0, 0.45, 0, angle, { tone: "action" }),
        right.axes,
        right.arrow(0, 0, ...w, { tone: "action" }),
        right.arc(0, 0, 0.9, 0, (2 * angle) % 360, { tone: "action" }),
        text(...left.at(...cis(r + 0.3, angle + 8)), "z"),
        text(...right.at(...cis(r * r + 0.6, 2 * angle + 8)), "w"),
      ],
      read: [
        ["Length of w", tidy(r * r)],
        ["Angle of w", `${(2 * angle) % 360}°`],
      ],
    };
  },
};

/** The two half range series of f(x) = x, with only a few waves. */
const saw = (count: number, x: number) => {
  let sum = 0;
  for (let n = 1; n <= count; n++)
    sum += (2 * (-1) ** (n + 1) * Math.sin(n * x)) / n;
  return sum;
};
const triangle = (count: number, x: number) => {
  let sum = Math.PI / 2;
  for (let k = 0; k < count; k++)
    sum -= (4 * Math.cos((2 * k + 1) * x)) / (Math.PI * (2 * k + 1) ** 2);
  return sum;
};
const halfRange: Play = {
  knobs: [
    { id: "count", name: "Waves", from: 1, to: 15, step: 1, start: 1 },
    { id: "x", name: "Look at x", from: 0, to: 3.14, step: 0.02, start: 1.5 },
  ],
  goals: [
    {
      ask: "$f(x) = x$ is built with cosines (teal) and with sines (black). Look at $x = 0$. How many cosines do you need to miss $f$ by less than 0.1 there?",
      hint: "Move $x$ to 0 first, and then add waves one by one.",
      done: ({ count, x }) =>
        x < 0.03 && Math.abs(triangle(count, x) - x) < 0.1,
    },
    {
      ask: "Now find the place where the sines give 0, however many you take, although $f$ is not 0.",
      hint: "Continued as an odd function, $f$ jumps somewhere. Every $\\sin nx$ is zero there.",
      done: ({ x }) => x > 3.13,
    },
    {
      ask: "Take 15 waves. Find a place before that jump, where the sines still miss $f$ by more than 0.4.",
      hint: "Look just to the left of $\\pi$. A jump makes a series slow.",
      done: ({ count, x }) =>
        count === 15 && x < 3.11 && Math.abs(saw(count, x) - x) > 0.4,
    },
  ],
  show: ({ count, x: knob }) => {
    // The knob ends just before pi, and there every sine has to read 0.
    const x = knob > 3.13 ? Math.PI : knob;
    const sheet: Graph = {
      at: [60, 50, 560, 310],
      x: [0, Math.PI * 1.03],
      y: [-0.3, 4],
    };
    const [px, py] = placeIn(sheet)(x, 0);
    const [, top] = placeIn(sheet)(x, 4);
    return {
      label: `With ${count} waves, at x = ${tidy(x)}, the cosines give ${tidy(triangle(count, x))} and the sines give ${tidy(saw(count, x))}.`,
      draw: [
        graph({
          ...sheet,
          xMarks: [[Math.PI, "π"]],
          yMarks: [[Math.PI, "π"]],
          curves: [
            { f: (a) => a, tone: "soft", dashed: true, to: Math.PI },
            { f: (a) => saw(count, a), to: Math.PI },
            { f: (a) => triangle(count, a), tone: "action", to: Math.PI },
          ],
        }),
        [`M${px} ${py}V${top}`].map((d) => [
          { d, tone: "soft" as const, dashed: true },
        ]),
        dot(...placeIn(sheet)(x, triangle(count, x)), { tone: "action" }),
        dot(...placeIn(sheet)(x, saw(count, x))),
      ],
      read: [
        ["f", tidy(x)],
        ["Cosines", tidy(triangle(count, x))],
        ["Sines", tidy(saw(count, x))],
      ],
    };
  },
};

/** A rod of 100 degrees between two pieces of ice. */
const rodAt = (k: number, t: number, x: number) => {
  let sum = 0;
  for (let n = 1; n < 100; n += 2)
    sum += (Math.exp(-n * n * k * t) * Math.sin(n * x)) / n;
  return (400 / Math.PI) * sum;
};
const cooling: Play = {
  knobs: [
    { id: "t", name: "Time t", from: 0, to: 3, step: 0.01, start: 0.05 },
    {
      id: "k",
      name: "How well it conducts, k",
      from: 1,
      to: 4,
      step: 1,
      start: 1,
    },
  ],
  goals: [
    {
      ask: "The rod started at 100 °C. Wait until its middle has only 50 °C.",
      hint: "The middle stays hot for a while. Then it falls like $e^{-kt}$.",
      done: ({ t, k }) => Math.abs(rodAt(k, t, Math.PI / 2) - 50) < 1.5,
    },
    {
      ask: "Now find the first moment when the third wave has less than a hundredth of the height of the first one.",
      hint: "The dashed curve is the first wave alone. Go back until it stops covering the real one.",
      done: ({ t, k }) => {
        const ratio = Math.exp(-8 * k * t) / 3;
        return ratio < 0.0101 && ratio > 0.0075;
      },
    },
    {
      ask: "Take a rod that conducts four times as well. When does its middle have 50 °C now?",
      hint: "$k$ and $t$ stand together, as $e^{-n^2kt}$. Four times $k$ needs a quarter of the time.",
      done: ({ t, k }) =>
        k === 4 && Math.abs(rodAt(k, t, Math.PI / 2) - 50) < 3,
    },
  ],
  show: ({ t, k }) => {
    const sheet: Graph = {
      at: [70, 30, 540, 270],
      x: [0, Math.PI],
      y: [0, 135],
    };
    const middle = rodAt(k, t, Math.PI / 2);
    const ratio = Math.exp(-8 * k * t) / 3;
    return {
      label: `After ${tidy(t)}, the middle of the rod has ${tidy(middle, 0)} degrees. The third wave has ${tidy(100 * ratio, 1)} percent of the height of the first.`,
      draw: [
        graph({
          ...sheet,
          yMarks: [
            [50, "50"],
            [100, "100"],
          ],
          curves: [
            {
              f: (x) => (400 / Math.PI) * Math.exp(-k * t) * Math.sin(x),
              tone: "soft",
              dashed: true,
            },
            { f: (x) => (t === 0 ? 100 : rodAt(k, t, x)), tone: "action" },
          ],
        }),
        dot(...placeIn(sheet)(Math.PI / 2, t === 0 ? 100 : middle), {
          tone: "action",
        }),
        box(70, 325, 540, 45, "rod"),
        box(5, 320, 60, 55, "ice"),
        box(615, 320, 60, 55, "ice"),
      ],
      read: [
        ["Middle", `${tidy(t === 0 ? 100 : middle, 1)} °C`],
        ["Third wave", `${tidy(100 * ratio, 1)}% of the first`],
      ],
    };
  },
};

/** The swing of the surface goes down into the ground, h = 1. */
const ground: Play = {
  knobs: [
    { id: "x", name: "Depth x", from: 0, to: 5, step: 0.05, start: 0.5 },
    {
      id: "w",
      name: "Speed of the swing, ω",
      from: 0.5,
      to: 12.5,
      step: 0.5,
      start: 2,
    },
    {
      id: "part",
      name: "Time, in parts of a swing",
      from: 0,
      to: 1,
      step: 0.01,
      start: 0.1,
    },
  ],
  goals: [
    {
      ask: "The surface swings by 10 °C to each side. Go down until the swing is only 1 °C.",
      hint: "The dashed curves show how far it can swing. Follow them down to 1.",
      done: ({ x, w }) =>
        Math.abs(10 * Math.exp(-x * Math.sqrt(w / 2)) - 1) < 0.12,
    },
    {
      ask: "Make the surface as hot as it gets. Then find the depth that is just at its coldest.",
      hint: "$\\sin 2\\pi t$ is 1 after a quarter of a swing. Below, half a swing is missing: $kx = \\pi$.",
      done: ({ x, w, part }) =>
        Math.abs(part - 0.25) < 0.025 &&
        Math.abs(x * Math.sqrt(w / 2) - Math.PI) < 0.16,
    },
    {
      ask: "Now make the swing four times as fast: $\\omega = 8$. In which depth do you find 1 °C now?",
      hint: "$k$ grows with the root of $\\omega$, so it doubles. The depth halves.",
      done: ({ x, w }) => w === 8 && Math.abs(10 * Math.exp(-2 * x) - 1) < 0.12,
    },
  ],
  show: ({ x, w, part }) => {
    const k = Math.sqrt(w / 2);
    const sheet: Graph = { at: [70, 40, 560, 330], x: [0, 5.2], y: [-11, 11] };
    const at = (a: number) =>
      10 * Math.exp(-k * a) * Math.sin(2 * Math.PI * part - k * a);
    const swing = 10 * Math.exp(-k * x);
    const [px, top] = placeIn(sheet)(x, swing);
    const [, bottom] = placeIn(sheet)(x, -swing);
    return {
      label: `In the depth ${tidy(x)}, the temperature swings by ${tidy(swing, 1)} degrees. Now it is ${tidy(at(x), 1)}.`,
      draw: [
        graph({
          ...sheet,
          xName: "x",
          yMarks: [
            [10, "10"],
            [-10, "−10"],
          ],
          curves: [
            { f: (a) => 10 * Math.exp(-k * a), tone: "soft", dashed: true },
            { f: (a) => -10 * Math.exp(-k * a), tone: "soft", dashed: true },
            { f: at, tone: "action" },
          ],
        }),
        line(px, top, px, bottom),
        dot(...placeIn(sheet)(x, at(x)), { tone: "action" }),
      ],
      read: [
        ["Swing here", `${tidy(swing, 1)} °C`],
        ["Here now", `${tidy(at(x), 1)} °C`],
        ["Surface now", `${tidy(at(0), 1)} °C`],
      ],
    };
  },
};

/** The potential of a shell and of a full sphere, with GM = 1 and a = 1. */
const falling: Play = {
  knobs: [
    {
      id: "r",
      name: "Distance r, in radii",
      from: 0,
      to: 4,
      step: 0.05,
      start: 3,
    },
    {
      id: "full",
      name: "0 is a shell, 1 is a full sphere",
      from: 0,
      to: 1,
      step: 1,
      start: 0,
    },
  ],
  goals: [
    {
      ask: "A shell. Find the distance where $V$ is half of its value on the surface.",
      hint: "Outside, $V = -GM/r$. Half of the depth means twice the distance.",
      done: ({ r, full }) => full === 0 && Math.abs(r - 2) < 0.06,
    },
    {
      ask: "Now fill it: take the full sphere. Where is the potential deepest?",
      hint: "Go on past the surface. The curve gets deeper until the centre.",
      done: ({ r, full }) => full === 1 && r < 0.06,
    },
    {
      ask: "Stay with the full sphere. Where is the pull the strongest?",
      hint: "The pull is the slope of the curve. Inside it grows with $r$, and outside it falls.",
      done: ({ r, full }) => full === 1 && Math.abs(r - 1) < 0.06,
    },
  ],
  show: ({ r, full }) => {
    const sheet: Graph = {
      at: [90, 60, 540, 310],
      x: [0, 4.3],
      y: [-1.7, 0.2],
    };
    const inside = (a: number) => (full ? -(3 - a * a) / 2 : -1);
    const v = r < 1 ? inside(r) : -1 / r;
    const pull = r < 1 ? (full ? r : 0) : 1 / (r * r);
    const [ax, zero] = placeIn(sheet)(1, 0);
    const [, bottom] = placeIn(sheet)(1, -1.65);
    return {
      label: `At ${tidy(r)} radii, the potential of the ${full ? "full sphere" : "shell"} is ${tidy(v)}, and the pull is ${tidy(pull)}.`,
      draw: [
        graph({
          ...sheet,
          xName: "r",
          yMarks: [[-1, "−1"]],
          curves: [
            { f: inside, to: 1, tone: "action" },
            { f: (a) => -1 / a, from: 1, tone: "action" },
          ],
        }),
        line(ax, zero, ax, bottom, { tone: "soft", dashed: true }),
        text(ax, 62, "surface", { small: true }),
        dot(...placeIn(sheet)(r, v)),
      ],
      read: [
        ["V, in GM/a", tidy(v)],
        ["Pull, in GM/a²", tidy(pull)],
      ],
    };
  },
};

/** Where are the zeros of J n? */
const zeros: Play = {
  knobs: [
    { id: "n", name: "Order n", from: 0, to: 5, step: 1, start: 0 },
    { id: "x", name: "x", from: 0, to: 16, step: 0.05, start: 1 },
  ],
  goals: [
    {
      ask: "The rim of a drum needs a zero of $J_0$. Find the first one.",
      hint: "Keep $n = 0$, and go right until the curve meets the axis.",
      done: ({ n, x }) => n === 0 && Math.abs(x - 2.405) < 0.06,
    },
    {
      ask: "Which order has its first zero after 0 at about 3.83?",
      hint: "The larger $n$ is, the later the first zero comes. Try the next one.",
      done: ({ n, x }) => n === 1 && Math.abs(x - 3.832) < 0.06,
    },
    {
      ask: "High orders sleep first. Take $n = 4$, and find the place where it first reaches 0.1.",
      hint: "The first term is $\\left(\\frac x2\\right)^4$ divided by 24. It stays tiny up to about 2.",
      done: ({ n, x }) =>
        n === 4 && x < 5 && Math.abs(bessel(4, x) - 0.1) < 0.012,
    },
  ],
  show: ({ n, x }) => {
    const sheet: Graph = {
      at: [60, 40, 570, 330],
      x: [0, 16.5],
      y: [-0.5, 1.08],
    };
    const value = bessel(n, x);
    return {
      label: `J ${n} of ${tidy(x)} is ${tidy(value, 3)}.`,
      draw: [
        graph({
          ...sheet,
          xName: "x",
          yMarks: [[1, "1"]],
          curves: [{ f: (a) => bessel(n, a), to: 16, tone: "action" }],
        }),
        line(...placeIn(sheet)(x, 0), ...placeIn(sheet)(x, value)),
        dot(...placeIn(sheet)(x, value)),
      ],
      read: [
        ["x", tidy(x)],
        [`J of order ${n}`, tidy(value, 3)],
      ],
    };
  },
};

/** By the id of the lesson. */
export const plays: Record<string, Play> = {
  "complex-roots": roots,
  "complex-functions": waysToZero,
  "cauchy-integral": catching,
  "taylor-laurent": reaching,
  "conformal-mapping": squaring,
  "fourier-half-range": halfRange,
  "finite-fourier-transform": cooling,
  "heat-wave-equation": ground,
  "gravitational-potential": falling,
  "bessel-functions": zeros,
};
