import {
  arrow,
  box,
  circle,
  dot,
  graph,
  line,
  path,
  placeIn,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const axes = {
  at: [90, 50, 520, 280] as [number, number, number, number],
  x: [0, 1] as [number, number],
  y: [0, 1.6] as [number, number],
};
const place = placeIn(axes);

/** A step answer that swings: `damping` below one, and `quick` in rad/s. */
const swing = (damping: number, quick: number) => (t: number) => {
  const beat = quick * Math.sqrt(1 - damping * damping);
  return (
    1 -
    Math.exp(-damping * quick * t) *
      (Math.cos(beat * t) + ((damping * quick) / beat) * Math.sin(beat * t))
  );
};
const middle = swing(0.35, 14);

const lesson: Lesson = {
  id: "lab-position-control",
  course: "EEE 2288",
  title: "Position control of a motor with PID",
  topics: [
    "Design of an automatic electro-mechanical system for controlling various parameters",
  ],
  asked:
    "The last three series built this in Simulink. The lab quiz asks what P, I and D do, and what happens when each of them is too big.",
  recap: "board",
  stages: {
    loop: {
      label:
        "The loop. The goal goes into a sum, then PID, a controlled source, the motor and an integrator. The position comes back to the sum.",
      draw: [
        text(42, 110, "goal", { part: "goal" }),
        arrow(10, 150, 91, 150, { part: "goal" }),
        circle(120, 150, 26, [], { part: "sum" }),
        text(84, 178, "+", { part: "sum" }),
        text(144, 192, "−", { part: "sum back" }),
        arrow(146, 150, 172, 150, { part: "pid" }),
        box(176, 105, 80, 90, "PID", { part: "pid", tone: "action" }),
        arrow(256, 150, 288, 150, { part: "volts" }),
        box(292, 105, 112, 90, "volts", { part: "volts" }),
        arrow(404, 150, 436, 150, { part: "motor" }),
        box(440, 105, 110, 90, "motor", { part: "motor" }),
        arrow(550, 150, 582, 150, { part: "sums" }),
        box(586, 105, 64, 90, "∫", { part: "sums" }),
        path("M650 150H668V310H120V178m-8 14l8 -14l8 14", { part: "back" }),
        text(400, 345, "position", { part: "back" }),
        path("M668 156V310H120V182", { part: "flow", only: true, moves: true }),
      ],
    },
    steps: {
      steps: [
        "DC Machine with its field source",
        "Bus selector: speed, then an integrator",
        "Step for the goal, and a sum with + −",
        "PID, then a controlled voltage source",
        "Scope on goal and position, powergui",
        "Run, look, change one gain, run again",
      ],
    },
    parts: {
      head: ["Part", "Looks at", "What it does"],
      rows: [
        ["P", "the error now", "pushes"],
        ["I", "all errors so far", "removes the rest"],
        ["D", "how fast it changes", "brakes in time"],
      ],
    },
    three: {
      label:
        "Three answers to the same goal. A small P creeps, a big P swings, and P with D arrives quickly and stays.",
      draw: [
        graph({
          ...axes,
          xName: "time",
          yMarks: [[1, "goal"]],
          curves: [
            { f: () => 1, dashed: true, tone: "soft" },
            { f: (t) => 1 - Math.exp(-2.4 * t), part: "small" },
            { f: swing(0.25, 22), part: "big" },
            { f: swing(0.75, 17), part: "good", tone: "action" },
          ],
        }),
        text(330, 245, "small P", { part: "small", at: "start" }),
        text(205, 62, "big P", { part: "big", at: "start" }),
        text(460, 115, "P and D", { part: "good", tone: "action" }),
      ],
    },
    answer: {
      label:
        "The position against time. It goes past the goal, comes back, and settles.",
      draw: [
        graph({
          ...axes,
          xName: "time",
          yMarks: [[1, "goal"]],
          curves: [
            { f: () => 1, dashed: true, tone: "soft", part: "goal" },
            { f: middle, part: "curve" },
          ],
        }),
        dot(...place(0.24, middle(0.24)), { part: "over", tone: "action" }),
        path(
          `M${place(0.24, 1)[0]} ${place(0, 1)[1]}V${place(0, middle(0.24))[1] + 8}`,
          { part: "over", tone: "action" },
        ),
        text(290, 85, "overshoot", {
          part: "over",
          tone: "action",
          at: "start",
        }),
        line(place(0.8, 0)[0], 90, place(0.8, 0)[0], 330, {
          dashed: true,
          part: "settle",
        }),
        text(place(0.8, 0)[0] - 14, 250, "settled", {
          part: "settle",
          at: "end",
        }),
      ],
    },
    board: {
      points: [
        "Error = goal − position",
        "Speed through an integrator is position",
        "P pushes, I removes the rest, D brakes",
        "Read overshoot, settling time, last error",
        "The integrator gives radians",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "A printer head, a lift, a robot arm: the motor has to stop at the right place, and nobody stands next to it.",
          cue: "loop:motor",
        },
        {
          say: "So the system measures where it is, and compares this with the goal. The difference is the error.",
          cue: "loop:goal,sum,back,flow",
          formula: "e = \\text{goal} - \\text{position}",
        },
        {
          say: "A controller makes a voltage from the error. The motor runs, the error gets smaller, and at zero it stops.",
          cue: "loop:pid,volts,motor",
        },
      ],
    },
    {
      id: "model",
      title: "Build it in Simulink",
      lines: [
        {
          say: "Start with the DC Machine block and its own source for the field. A bus selector takes out the speed.",
          cue: "steps:2",
        },
        {
          say: "We need the position. It is the speed added up over time, and an integrator does exactly this.",
          cue: "loop:sums",
          formula: "\\theta = \\int \\omega\\,dt",
        },
        {
          say: "The sum block gets plus for the goal, and minus for the position that comes back.",
          cue: "loop:sum,back",
          formula: "e = \\text{goal} - \\theta",
        },
        {
          say: "The PID block gives only a number. A controlled voltage source turns it into volts for the armature. Set it to DC.",
          cue: "loop:pid,volts",
          formula: "",
        },
      ],
      stop: {
        question:
          "By mistake the sum block has the signs + +. What does the motor do?",
        choices: [
          "It runs away, faster and faster",
          "It stops a little before the goal",
          "It goes to the goal, but slowly",
          "It doesn’t move at all",
        ],
        answer: 0,
        because:
          "Each step forward now makes the error bigger, so the voltage rises, and the motor goes on. This is positive feedback.",
      },
    },
    {
      id: "gains",
      title: "Find the gains",
      lines: [
        {
          say: "P looks at the error now. A small P makes the motor creep to the goal.",
          cue: "three:small",
        },
        {
          say: "A big P is quick, but the motor is too fast when it arrives. It swings around the goal.",
          cue: "three:big",
        },
        {
          say: "D sees how fast the error shrinks, and brakes in time. Now it is quick and calm.",
          cue: "three:good",
        },
        {
          say: "With a load on the shaft, a small error can stay. I adds it up until it is gone. Too much I makes it swing again.",
          cue: "parts:3",
        },
      ],
    },
    {
      id: "read",
      title: "Read the scope",
      lines: [
        {
          say: "How far does it go past the goal? This is the overshoot, in percent of the goal.",
          cue: "answer:over,curve,goal",
          formula:
            "\\dfrac{\\text{peak} - \\text{goal}}{\\text{goal}} \\times 100\\%",
        },
        {
          say: "When does it stay close to the goal, within two percent? This is the settling time.",
          text: "When does it stay close to the goal, within 2%? This is the settling time.",
          cue: "answer:settle,curve,goal",
        },
        {
          say: "What is left at the very end is the steady state error. Write down all three for each set of gains.",
          cue: "answer:curve,goal",
        },
      ],
      stop: {
        question:
          "The goal is 20. The highest point is 23, and the end is 20. What is the overshoot?",
        choices: ["3%", "13%", "15%", "115%"],
        answer: 2,
        because:
          "$(23 - 20)/20 = 15$%. Divide by the goal, and not by the peak.",
      },
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "Mind the unit. The integrator gives radians. A goal of ten means ten radians, more than one and a half turns.",
          text: "Mind the unit. The integrator gives radians. A goal of 10 means 10 rad, more than one and a half turns.",
          cue: "loop:goal,sums",
          formula: "1\\ \\text{rad} = 57.3°",
        },
        {
          say: "And look at the volts too. The simulation gives any voltage the PID asks for. A real supply doesn't, so the real motor is slower.",
          cue: "loop:volts,pid",
          formula: "",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Draw the loop, and explain each block in one sentence.",
          cue: "board:2",
        },
        {
          say: "Say what P, I and D do, and what too much of each one does.",
          cue: "board:3",
        },
        {
          say: "And show overshoot and settling time on your own graph.",
          cue: "board:4",
        },
      ],
    },
  ],
  practice: (rand) => {
    const goal = rand.of([10, 20, 40]);
    const over = rand.of([5, 12, 25]);
    const peak = goal * (1 + over / 100);
    const turns = rand.of([1.5, 2, 4]);
    const kp = rand.of([4, 8, 12]);
    const error = rand.of([1.5, 2.5, 6]);
    const rest = rand.of([0.4, 0.5, 0.8]);
    return [
      number(
        `The goal is ${goal} rad, and the highest point is ${tidy(peak)} rad. What is the overshoot?`,
        over,
        "%",
        `$(${tidy(peak)} - ${goal})/${goal} = ${over}$%.`,
      ),
      number(
        `The shaft has to make ${turns} turns. Which goal do you type, if the integrator gives radians?`,
        turns * 2 * Math.PI,
        "rad",
        `One turn is $2\\pi$. $${turns} \\times 6.283 = ${tidy(turns * 2 * Math.PI)}$ rad.`,
      ),
      number(
        `A controller has only P, with $K_p$ = ${kp} V/rad. The error is ${error} rad. Which voltage does it ask for?`,
        kp * error,
        "V",
        `$${kp} \\times ${error} = ${tidy(kp * error)}$ V. It gets smaller as the motor comes closer.`,
      ),
      number(
        `With a load on the shaft, P alone stops ${rest} rad before the goal. You double $K_p$. How big is the error now?`,
        rest / 2,
        "rad",
        `The load needs the same voltage as before. With twice the gain, half of the error makes it: ${rest / 2} rad. Only I brings it to zero.`,
      ),
      order(
        rand,
        "Put the blocks in the order of the signal.",
        [
          "Step with the goal",
          "Sum block",
          "PID controller",
          "Controlled voltage source",
          "DC Machine",
          "Integrator",
        ],
        "The integrator comes last, because it makes the position that goes back to the sum block.",
      ),
      sort(
        rand,
        "Which part of the controller is it?",
        {
          P: ["Bigger error, bigger push"],
          I: ["Removes the last small error", "Adds up the past"],
          D: ["Brakes before the goal", "Reacts to noise the most"],
        },
        "P works with the present, I with the past, and D with where the error is going.",
      ),
      choice(
        rand,
        "The position swings around the goal for a long time before it is calm. What do you try first?",
        [
          "A smaller P or a bigger D",
          "A bigger P",
          "A bigger I",
          "A longer stop time",
        ],
        "It arrives too fast, so it needs less push or more brake. More I makes the swinging worse.",
      ),
    ];
  },
  viva: [
    {
      ask: "What does your system control?",
      say: "The position of a DC motor. It moves the shaft to the goal and keeps it there.",
    },
    {
      ask: "Why is there an integrator behind the motor?",
      say: "The motor block gives the speed. The position is the integral of the speed.",
    },
    {
      ask: "What does P do?",
      say: "It gives a voltage proportional to the error. More P is quicker, but too much makes the motor swing.",
    },
    {
      ask: "What does I do?",
      say: "It adds up the error over time, so it removes the last error under load. Too much of it causes overshoot.",
    },
    {
      ask: "What does D do?",
      say: "It looks at how fast the error changes and brakes early. It lowers the overshoot, but it makes noise stronger.",
    },
    {
      ask: "What is overshoot?",
      say: "How far the output goes past the goal, in percent of the goal.",
    },
    {
      ask: "What is settling time?",
      say: "The time until the output stays within a small band around the goal, usually 2 percent.",
    },
    {
      ask: "Why do you need a controlled voltage source?",
      say: "The PID block gives a plain number, a signal. The motor has electrical connections and needs a real voltage from a source.",
    },
    {
      ask: "How did you find your gains?",
      say: "First I raised P until it was quick and just began to swing. Then I added D until it was calm, and a little I for the last error.",
    },
    {
      ask: "Open loop or closed loop, which one is this?",
      say: "Closed loop. The position is measured, and it goes back to be compared with the goal.",
    },
    {
      ask: "What is different on a real motor?",
      say: "The supply has a highest voltage, there is friction, and the sensor has noise. So the gains have to be found again.",
    },
  ],
};
export default lesson;
