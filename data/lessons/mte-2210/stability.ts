import { graph, path, placeIn, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

const plane = {
  at: [90, 40, 420, 330] as [number, number, number, number],
  x: [-7, 3] as [number, number],
  y: [-5, 5] as [number, number],
};
const place = placeIn(plane);
const cross = (
  x: number,
  y: number,
  look: { part: string; tone?: "action" },
) => {
  const [px, py] = place(x, y);
  return path(`M${px - 9} ${py - 9}l18 18m0 -18l-18 18`, look);
};

/**
 * The closed loop of K / (s (s + 2) (s + 4)). `r` is its real pole, and the
 * other two follow from it. The gain is 48 when r is -6.
 */
const pair = (r: number): [number, number] => {
  const p = 6 + r;
  const q = 8 + r * p;
  const under = (p * p) / 4 - q;
  return under >= 0
    ? [-p / 2 + Math.sqrt(under), 0]
    : [-p / 2, Math.sqrt(-under)];
};
const branch = (from: number, to: number, side: 1 | -1) =>
  `M${Array.from({ length: 41 }, (_, i) => {
    const [x, y] = pair(from + ((to - from) * i) / 40);
    return place(x, side * y).join(" ");
  }).join("L")}`;

const small = (
  left: number,
  a: number,
  part: string,
  tone?: "action",
  size = 1,
) =>
  graph({
    at: [left, 90, 170, 200],
    x: [0, 4],
    y: [-2, 2],
    curves: [
      { f: (t) => size * Math.exp(a * t) * Math.cos(6 * t), part, tone },
    ],
  });

const lesson: Lesson = {
  id: "lab-stability",
  course: "MTE 2210",
  title: "Is it stable? Five looks in MATLAB",
  topics: [
    "Stability of a system from its time response, poles, Bode plot and root locus",
  ],
  asked:
    "You test one transfer function in five ways and say if it is stable. The board asks how you see it in each plot.",
  recap: "board",
  stages: {
    three: {
      label:
        "Three answers after a kick. The first dies out and is stable. The second swings for ever with the same size. The third grows and is unstable.",
      draw: [
        small(20, -1.1, "stable", "action"),
        small(250, 0, "edge"),
        small(480, 0.4, "unstable", undefined, 0.38),
        text(105, 340, "stable", { part: "stable", tone: "action" }),
        text(335, 340, "on the edge", { part: "edge" }),
        text(565, 340, "unstable", { part: "unstable" }),
      ],
    },
    plane: {
      label:
        "The s plane. Poles on the left of the vertical axis are stable. Poles on the axis swing for ever. Poles on the right are unstable.",
      draw: [
        graph({ ...plane }),
        text(566, 205, "real", { small: true }),
        cross(-3, 3, { part: "stable", tone: "action" }),
        cross(-3, -3, { part: "stable", tone: "action" }),
        cross(-5, 0, { part: "stable", tone: "action" }),
        text(200, 60, "dies out", { part: "stable", tone: "action" }),
        cross(0, 4, { part: "edge" }),
        cross(0, -4, { part: "edge" }),
        text(410, 337, "edge", { part: "edge", at: "start" }),
        cross(1.5, 2.4, { part: "unstable" }),
        cross(1.5, -2.4, { part: "unstable" }),
        text(475, 125, "grows", { part: "unstable", at: "start" }),
      ],
    },
    looks: {
      head: ["You type", "Stable if"],
      rows: [
        ["`step(G)`", "It goes to an end value"],
        ["`impulse(G)`", "It goes back to zero"],
        ["`pzmap(G)`", "All × are on the left"],
        ["`margin(L)`", "Both margins are plus"],
        ["`rlocus(L)`", "K is below the limit"],
      ],
    },
    bode: {
      label:
        "A Bode plot. Where the gain crosses 0 decibel, the phase must still be above minus 180 degrees. The distance is the phase margin. Where the phase is minus 180 degrees, the gain must be below 0 decibel. This distance is the gain margin.",
      draw: [
        path("M90 40V180M90 100H600", { part: "axes" }),
        path("M90 230V390M90 340H600", { part: "axes", dashed: true }),
        text(76, 100, "0 dB", { part: "axes", at: "end", small: true }),
        text(76, 340, "−180°", { part: "axes", at: "end", small: true }),
        path("M100 50Q260 70 340 100T560 190", { part: "gain" }),
        path("M100 240Q300 250 400 310T600 386", { part: "phase" }),
        path("M340 100V276", { part: "pm", dashed: true }),
        path("M340 284V332M340 332l-6 -12M340 332l6 -12", {
          part: "pm",
          tone: "action",
        }),
        path("M340 340V276", { part: "pm", tone: "action" }),
        text(250, 306, "phase margin", {
          part: "pm",
          tone: "action",
          small: true,
        }),
        path("M458 340V148", { part: "gm", dashed: true }),
        path("M458 142V106M458 106l-6 12M458 106l6 12", {
          part: "gm",
          tone: "action",
        }),
        text(476, 78, "gain margin", {
          part: "gm",
          tone: "action",
          small: true,
          at: "start",
        }),
        text(610, 210, "gain", { part: "gain", small: true }),
        text(560, 306, "phase", { part: "phase", small: true }),
      ],
    },
    locus: {
      label:
        "The root locus. Three branches start at the poles 0, minus 2 and minus 4. Two of them meet, leave the axis and cross to the right side at K equal to 48.",
      draw: [
        graph({ ...plane }),
        cross(0, 0, { part: "start" }),
        cross(-2, 0, { part: "start" }),
        cross(-4, 0, { part: "start" }),
        path(branch(-4.31, -8, 1), { part: "way", tone: "action" }),
        path(branch(-4.31, -8, -1), { part: "way", tone: "action" }),
        path(`M${place(-4, 0).join(" ")}L${place(-7, 0).join(" ")}`, {
          part: "way",
          tone: "action",
        }),
        path(`M${place(0, 0).join(" ")}L${place(-2, 0).join(" ")}`, {
          part: "way",
          tone: "action",
        }),
        path(
          `M${place(0, 2.83)[0] - 8} ${place(0, 2.83)[1]}a8 8 0 1 0 16 0a8 8 0 1 0 -16 0`,
          { part: "limit" },
        ),
        text(440, 134, "K = 48", { part: "limit", at: "start" }),
        text(190, 250, "K = 0", { part: "start" }),
      ],
    },
    board: {
      points: [
        "**Stable:** after a kick it comes to rest",
        "**Poles:** all in the left half",
        "**Impulse:** back to zero",
        "**Bode:** both margins are positive",
        "**Root locus:** the way of the poles",
        "**Zeros:** they don't decide",
      ],
    },
  },
  scenes: [
    {
      id: "kick",
      title: "Kick it and wait",
      lines: [
        {
          say: "Is a system stable? Kick it once and wait. If it comes to rest by itself, it is stable.",
          cue: "three:stable",
        },
        {
          say: "If the swinging grows, it is unstable. A real machine would break or run into its limits.",
          cue: "three:unstable",
        },
        {
          say: "You can see this without any kick. The poles are the values of s that make the bottom zero.",
          text: "You can see this without any kick. The poles are the values of $s$ that make the bottom zero.",
          cue: "plane:stable,edge,unstable",
          formula: "G(s) = \\dfrac{10}{(s + 2)(s + 5)}",
        },
        {
          say: "Each pole gives a part that grows or dies. The real part decides. So all poles must be on the left.",
          cue: "plane:stable,unstable",
          formula: "e^{\\sigma t}:\\ \\sigma < 0\\ \\text{dies out}",
        },
        {
          say: "On the axis nothing dies and nothing grows. The system swings for ever.",
          cue: "plane:edge",
          formula: "e^{\\sigma t}:\\ \\sigma < 0\\ \\text{dies out}",
        },
      ],
      stop: {
        question: "A system has poles at −6, −2 and +0.1. Is it stable?",
        choices: [
          "Yes, two of three are on the left",
          "No, one is on the right",
          "Yes, 0.1 is nearly zero",
          "It depends on the input",
        ],
        answer: 1,
        because:
          "One pole on the right is enough. Its part grows for ever, even if it grows slowly.",
      },
    },
    {
      id: "looks",
      title: "Five commands",
      lines: [
        {
          say: "Make the transfer function with tf, and then look at it from five sides. All five must say the same.",
          text: "Make the transfer function with `tf`, and then look at it from five sides. All five must say the same.",
          cue: "looks:5",
          formula: "\\texttt{G = tf(10,[1 7 10])}",
        },
        {
          say: "The first three look at the finished system. Step, impulse, and the map of the poles.",
          cue: "looks:3",
        },
        {
          say: "The last two are special. You give them the open loop, and they tell you about the closed one.",
          cue: "looks:5",
        },
      ],
    },
    {
      id: "margins",
      title: "How much is left?",
      lines: [
        {
          say: "A loop gets into trouble when its own signal comes back as big as before, and turned by one hundred eighty degrees.",
          text: "A loop gets into trouble when its own signal comes back as big as before, and turned by 180°.",
          cue: "bode:gain,phase,axes",
        },
        {
          say: "So look where the gain is zero decibel. The phase that is still left there is the phase margin.",
          text: "So look where the gain is 0 dB. The phase that is still left there is the phase margin.",
          cue: "bode:pm,gain,phase",
        },
        {
          say: "Then look where the phase is minus one hundred eighty. How far the gain lies below zero is the gain margin.",
          text: "Then look where the phase is −180°. How far the gain lies below 0 dB is the gain margin.",
          cue: "bode:gm,gain,phase",
        },
        {
          say: "Keep some reserve, because real parts change. Six decibel and forty five degrees are good values.",
          text: "Keep some reserve, because real parts change. 6 dB and 45° are good values.",
          cue: "bode:gm,pm",
        },
        {
          say: "The root locus shows the same in another way. When you turn up K, the poles walk.",
          text: "The root locus shows the same in another way. When you turn up $K$, the poles walk.",
          cue: "locus:start,way",
          formula: "L(s) = \\dfrac{K}{s(s + 2)(s + 4)}",
        },
        {
          say: "At K equal to forty eight they cross the axis. Above that, the loop is unstable.",
          text: "At $K = 48$ they cross the axis. Above that, the loop is unstable.",
          cue: "locus:way,limit",
        },
      ],
      stop: {
        question: "`margin` shows a gain margin of −3 dB. What do you do?",
        choices: [
          "Nothing, the loop is stable",
          "Turn the gain down",
          "Turn the gain up by 3 dB",
          "Wait longer for the end value",
        ],
        answer: 1,
        because:
          "A negative margin means that the gain is already 3 dB too high. Turn it down by more than 3 dB.",
      },
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Say what stable means. After a kick, the system comes to rest by itself.",
          cue: "board:1",
        },
        {
          say: "Then show it in each plot: poles on the left, an impulse that dies, and two positive margins.",
          cue: "board:4",
        },
        {
          say: "Know the difference: a pole zero map is for one gain. A root locus shows the way of the poles for all gains.",
          cue: "board:5",
        },
        {
          say: "And zeros change the shape of the answer, but they don't decide if it is stable.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [p, q] = rand.of([
      [2, 5],
      [1, 6],
      [3, 4],
    ] as const);
    const gain = rand.of([12, 16, 24]);
    const sigma = rand.of([0.5, 2, 4]);
    const phase = rand.of([-140, -125, -150]);
    return [
      number(
        `The bottom of G is $s^2 + ${p + q}s + ${p * q}$. One pole is at −${q}. Where is the other one?`,
        -p,
        "",
        `$s^2 + ${p + q}s + ${p * q} = (s + ${p})(s + ${q})$. So the poles are at −${p} and −${q}, and the system is stable.`,
        1,
      ),
      number(
        `The poles are at $-${sigma} \\pm 3j$. About how long does it take until the answer is at rest? Use $4/|\\sigma|$.`,
        4 / sigma,
        "s",
        `$4/${sigma} = ${4 / sigma}$ s. The imaginary part only sets how fast it swings.`,
      ),
      number(
        `Where the gain crosses 0 dB, the phase is ${phase}°. How big is the phase margin?`,
        180 + phase,
        "degrees",
        `$180 - ${-phase} = ${180 + phase}$ degrees are left. It is positive, so the loop is stable.`,
      ),
      number(
        `The loop of the lesson gets unstable at $K = 48$. Now $K$ is ${gain}. By which factor can you still raise it?`,
        48 / gain,
        "",
        `$48/${gain} = ${48 / gain}$. This is the gain margin as a factor.`,
      ),
      sort(
        rand,
        "Stable or unstable?",
        {
          Stable: [
            "Poles at −1 and −4",
            "Impulse dies out",
            "Phase margin 40°",
          ],
          Unstable: ["Pole at +2", "Step grows for ever", "Gain margin −6 dB"],
        },
        "Poles on the left, an impulse that dies and positive margins all say the same thing.",
      ),
      choice(
        rand,
        "A friend sees a zero at +3 on the map and says: unstable. What do you say?",
        [
          "Only the poles count, so look at the crosses",
          "Right, everything must be on the left",
          "Right, but only with a big gain",
          "Zeros on the right make it faster",
        ],
        "A zero on the right makes the answer start in the wrong direction. The system is still stable if all poles are on the left.",
      ),
      order(
        rand,
        "Test a system in MATLAB. Put the steps in order.",
        [
          "Type the top and the bottom",
          "Make the transfer function with tf",
          "Look at the poles",
          "Look at the step answer",
          "Say if it is stable, and why",
        ],
        "The poles already give the answer. The step only shows it.",
      ),
    ].slice(0, 6);
  },
  viva: [
    {
      ask: "When is a system stable?",
      say: "When every limited input gives a limited output. After a kick it comes back to rest.",
    },
    {
      ask: "Where must the poles be, and why?",
      say: "In the left half of the s plane. Then every part of the answer has a negative exponent and dies out.",
    },
    {
      ask: "What happens with poles on the imaginary axis?",
      say: "The system swings for ever with the same size. We call it marginally stable.",
    },
    {
      ask: "Do zeros change the stability?",
      say: "No. They change the shape and the size of the answer. Only the poles decide.",
    },
    {
      ask: "What is the gain margin?",
      say: "How much I can still raise the gain before the loop gets unstable. I read it where the phase is minus one hundred eighty degrees.",
    },
    {
      ask: "What is the phase margin?",
      say: "How much phase is still left to minus one hundred eighty degrees, at the place where the gain is zero decibel.",
    },
    {
      ask: "What is the difference between a pole zero map and a root locus?",
      say: "The map shows the poles and zeros of one system. The root locus shows how the closed loop poles move when the gain grows.",
    },
    {
      ask: "What do you see in the step response of a stable system?",
      say: "It goes to a fixed end value, maybe with some overshoot, and stays there.",
    },
    {
      ask: "What does the command tf need?",
      say: "Two lists of numbers, for the top and the bottom, starting with the highest power of s.",
    },
    {
      ask: "Why do we give the open loop to the Bode plot?",
      say: "The margins tell how far the open loop is from the point where the closed loop starts to swing by itself.",
    },
    {
      ask: "Two poles are at minus one and minus ten. Which one matters more?",
      say: "The one at minus one. It dies out slowly, so it sets how long we wait. We call it dominant.",
    },
  ],
};
export default lesson;
