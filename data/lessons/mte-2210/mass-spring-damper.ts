import { arrow, box, dot, graph, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import {
  damper,
  gain,
  integrator,
  scope,
  spring,
  stepAnswer,
  stepBlock,
  sum,
  wall,
  wire,
} from "./parts";

const lesson: Lesson = {
  id: "lab-mass-spring-damper",
  course: "MTE 2210",
  title: "Mass, spring and damper in Simulink",
  topics: ["Simulation of a mass spring damper system"],
  asked:
    "The classic experiment of this lab. You build the diagram, change the damping, and explain rise time, overshoot and settling time to the board.",
  recap: "board",
  stages: {
    cart: {
      label:
        "A mass m stands between a wall and a force F. A spring k and a damper c join it to the wall. It moves by x.",
      draw: [
        wall(80, 90, 210, { part: "spring damper" }),
        spring(80, 140, 230, { part: "spring" }),
        text(195, 96, "k", { part: "spring" }),
        damper(80, 240, 230, { part: "damper" }),
        text(195, 294, "c", { part: "damper" }),
        box(310, 95, 130, 190, "m", { part: "mass", tone: "action" }),
        arrow(440, 190, 560, 190, { part: "force" }),
        text(600, 190, "F", { part: "force" }),
        arrow(330, 335, 440, 335, { part: "mass", tone: "action" }),
        text(470, 335, "x", { part: "mass", tone: "action" }),
      ],
    },
    diagram: {
      label:
        "The Simulink diagram. A step goes into a sum with one plus and two minus signs. Then follow the gain 1 over m, two integrators and a scope. The speed goes back through the gain c, and the place goes back through the gain k.",
      draw: [
        stepBlock(4, 60, { part: "force" }),
        text(32, 110, "step", { part: "force" }),
        wire(
          [
            [60, 60],
            [116, 60],
          ],
          { part: "force" },
        ),
        sum(116, 60, "+--", { part: "sum", tone: "action" }),
        wire(
          [
            [160, 106],
            [190, 106],
          ],
          { part: "sum" },
        ),
        gain(190, 106, "1/m", { part: "gain" }),
        wire(
          [
            [280, 106],
            [320, 106],
          ],
          { part: "gain" },
        ),
        text(302, 78, "a", { part: "gain" }),
        integrator(320, 106, { part: "one" }),
        wire(
          [
            [384, 106],
            [456, 106],
          ],
          { part: "one" },
        ),
        text(420, 78, "v", { part: "one" }),
        integrator(456, 106, { part: "two" }),
        wire(
          [
            [520, 106],
            [600, 106],
          ],
          { part: "two" },
        ),
        text(560, 78, "x", { part: "two" }),
        scope(600, 106, { part: "scope" }),
        text(630, 162, "scope", { part: "scope" }),
        dot(420, 106, { part: "damper", tone: "action" }),
        wire(
          [
            [420, 106],
            [420, 250],
            [360, 250],
          ],
          { part: "damper", tone: "action" },
        ),
        gain(270, 250, "c", { back: true, part: "damper", tone: "action" }),
        wire(
          [
            [270, 250],
            [94, 250],
            [94, 152],
            [116, 152],
          ],
          { part: "damper", tone: "action" },
        ),
        dot(560, 106, { part: "spring", tone: "action" }),
        wire(
          [
            [560, 106],
            [560, 350],
            [360, 350],
          ],
          { part: "spring", tone: "action" },
        ),
        gain(270, 350, "k", { back: true, part: "spring", tone: "action" }),
        wire(
          [
            [270, 350],
            [76, 350],
            [76, 106],
            [116, 106],
          ],
          { part: "spring", tone: "action" },
        ),
      ],
    },
    code: {
      head: ["In MATLAB", "What it does"],
      rows: [
        ["`m=1; c=2; k=25;`", "The numbers"],
        ["`G=tf(1,[m c k]);`", "The model"],
        ["`step(G)`", "Pushes with 1 N"],
        ["`stepinfo(G)`", "Lists the times"],
      ],
    },
    curves: {
      label:
        "Three answers to the same push, for a mass of 1 kg and a spring of 25 newton per metre. With c equal to 2 it swings, with 10 it goes straight to its place, and with 30 it creeps.",
      draw: [
        graph({
          at: [80, 50, 540, 300],
          x: [0, 3],
          y: [0, 0.07],
          xName: "s",
          yName: "x in mm",
          xMarks: [1, 2],
          yMarks: [[0.04, "40"]],
          curves: [
            {
              f: (t) => 0.04 * stepAnswer(5, 0.2)(t),
              part: "low",
            },
            {
              f: (t) => 0.04 * stepAnswer(5, 1)(t),
              part: "best",
              tone: "action",
            },
            {
              f: (t) => 0.04 * stepAnswer(5, 3)(t),
              part: "high",
            },
            { f: () => 0.04, part: "end", dashed: true, tone: "soft" },
          ],
        }),
        text(250, 78, "c = 2", { part: "low", at: "start" }),
        text(228, 232, "c = 10", {
          part: "best",
          tone: "action",
          small: true,
        }),
        text(350, 262, "c = 30", { part: "high" }),
      ],
    },
    board: {
      points: [
        "**Sum:** $F - c\\dot{x} - kx$",
        "**Two integrators:** $a$, then $v$, then $x$",
        "**Small $c$:** swings, **big $c$:** creeps",
        "**Critical:** $c = 2\\sqrt{km}$",
        "**End value:** $F/k$, without $c$ or $m$",
        "**Grows for ever:** check the signs",
      ],
    },
  },
  scenes: [
    {
      id: "push",
      title: "What happens after a push",
      lines: [
        {
          say: "Push a mass on a spring with a constant force. Will it go to its new place, or will it swing around it?",
          cue: "cart:force,mass",
        },
        {
          say: "The spring pulls back more, the further it is stretched. The damper brakes more, the faster the mass moves.",
          cue: "cart:spring,damper",
        },
        {
          say: "Only the force that is left moves the mass.",
          cue: "cart:mass,spring,damper,force",
          formula: "m\\ddot{x} = F - c\\dot{x} - kx",
        },
        {
          say: "Simulink likes to integrate. So we solve this for the highest derivative, the acceleration.",
          cue: "cart:mass",
          formula: "\\ddot{x} = \\dfrac{F - c\\dot{x} - kx}{m}",
        },
      ],
    },
    {
      id: "build",
      title: "Build it in Simulink",
      lines: [
        {
          say: "Take a sum block with one plus and two minus signs. What comes out is the force that is left.",
          cue: "diagram:sum",
        },
        {
          say: "A gain of one over m turns it into the acceleration.",
          text: "A gain of $1/m$ turns it into the acceleration.",
          cue: "diagram:sum,gain",
        },
        {
          say: "Integrate it once, and you have the speed. Integrate again, and you have the place.",
          cue: "diagram:one,two",
        },
        {
          say: "Now close the loops. The speed goes back through c, and the place goes back through k.",
          text: "Now close the loops. The speed goes back through $c$, and the place goes back through $k$.",
          cue: "diagram:damper,spring,sum",
        },
        {
          say: "Put a step in front and a scope at the end. Then press run.",
          cue: "diagram:force,scope",
        },
      ],
      stop: {
        question:
          "You run it, and x grows faster and faster without end. What is wrong?",
        choices: [
          "The mass is too big",
          "One feedback goes into a plus",
          "The step is too small",
          "The scope is too far away",
        ],
        answer: 1,
        because:
          "With a plus, the spring pushes the mass on instead of pulling it back. Then the diagram can't settle.",
      },
    },
    {
      id: "code",
      title: "The same in MATLAB",
      lines: [
        {
          say: "The whole diagram is also one transfer function.",
          cue: "diagram:sum,gain,one,two,damper,spring",
          formula: "\\dfrac{X}{F} = \\dfrac{1}{ms^2 + cs + k}",
        },
        {
          say: "Give tf the numbers of the top and of the bottom. Then step pushes the model and draws the answer.",
          text: "Give `tf` the numbers of the top and of the bottom. Then `step` pushes the model and draws the answer.",
          cue: "code:3",
          formula: "\\dfrac{X}{F} = \\dfrac{1}{ms^2 + cs + k}",
        },
        {
          say: "Both ways must give the same curve. This is a good check of your diagram.",
          cue: "code:4",
        },
      ],
    },
    {
      id: "read",
      title: "Read the curve",
      lines: [
        {
          say: "With little damping the mass shoots over its goal and swings. This is overshoot.",
          cue: "curves:low,end",
        },
        {
          say: "With much damping it creeps, and it needs very long.",
          cue: "curves:high,end",
        },
        {
          say: "In between there is one value that is the fastest without any swinging. We call it critical.",
          cue: "curves:best,end",
          formula: "c = 2\\sqrt{km} = 2\\sqrt{25 \\cdot 1} = 10",
        },
        {
          say: "All three end at the same place, because at rest only the spring holds the force.",
          cue: "curves:end,low,best,high",
          formula: "x = \\dfrac{F}{k} = \\dfrac{1}{25} = 0.04\\ \\text{m}",
        },
      ],
      stop: {
        question: "You double the damping. What happens to the end value?",
        choices: [
          "It halves",
          "It doubles",
          "It stays the same",
          "It gets zero",
        ],
        answer: 2,
        because:
          "The damper only works while something moves. At rest $x = F/k$, so only the force and the spring count.",
      },
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Show each part of the equation in your diagram. The sum is the forces, and the two integrators make speed and place.",
          cue: "board:2",
        },
        {
          say: "Say what damping does. Little damping swings, and much damping creeps.",
          cue: "board:3",
        },
        {
          say: "Critical damping is two times the root of k times m.",
          text: "Critical damping is $2\\sqrt{km}$.",
          cue: "board:4",
        },
        {
          say: "And the end value is the force over k. If your curve never ends, look at the signs.",
          text: "And the end value is $F/k$. If your curve never ends, look at the signs.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [m, k] = rand.of([
      [1, 16],
      [2, 50],
      [4, 25],
      [1, 36],
    ] as const);
    const c = 2 * Math.sqrt(m * k);
    const F = rand.of([10, 20]);
    const stiff = rand.of([200, 400, 500]);
    const part = rand.of([0.25, 0.5]);
    return [
      number(
        `A mass of ${m} kg hangs on a spring with ${k} N/m. Which damping makes it critical?`,
        c,
        "N s/m",
        `$c = 2\\sqrt{km} = 2\\sqrt{${k} \\times ${m}} = ${c}$ N s/m.`,
      ),
      number(
        `A force of ${F} N pushes on a spring with ${stiff} N/m and a damper. Where does the curve end, in mm?`,
        (F / stiff) * 1000,
        "mm",
        `$x = F/k = ${F}/${stiff} = ${F / stiff}$ m, so ${(F / stiff) * 1000} mm. The damper doesn't change it.`,
      ),
      order(
        rand,
        "Follow the signal through the diagram, from the step to the scope.",
        [
          "Step: the force",
          "Sum: the force that is left",
          "Gain 1/m: the acceleration",
          "First integrator: the speed",
          "Second integrator: the place",
          "Scope",
        ],
        "Each integrator takes one derivative away. So from acceleration you get speed, and then the place.",
      ),
      sort(
        rand,
        "What do you see on the scope?",
        {
          "Little damping": ["Overshoot", "Many swings", "Short rise time"],
          "Much damping": ["No overshoot", "It creeps", "Long rise time"],
        },
        "Little damping lets the mass run fast, so it shoots over. Much damping holds it back all the way.",
      ),
      number(
        `The mass is 1 kg and $k = 100$ N/m. You set $c = ${20 * part}$ N s/m. What is the damping ratio $\\zeta = c / (2\\sqrt{km})$?`,
        part,
        "",
        `$\\zeta = \\frac{${20 * part}}{2 \\times 10} = ${part}$. It is below 1, so the mass swings.`,
      ),
      choice(
        rand,
        "The gain before the first integrator is set to `m`, not to `1/m`. The mass is 5 kg. What do you see?",
        [
          "The mass answers as if it were much lighter",
          "The end value is 5 times bigger",
          "Nothing changes, because m has no unit",
          "The curve goes down instead of up",
        ],
        "The acceleration is 25 times too big. So it swings too fast, but it still ends at $F/k$.",
      ),
    ];
  },
  viva: [
    {
      ask: "Write the equation of a mass, spring and damper.",
      say: "Mass times acceleration, plus c times speed, plus k times place, is equal to the force.",
    },
    {
      ask: "Why are there two integrators?",
      say: "The equation gives the acceleration. One integration makes the speed, and a second one makes the place.",
    },
    {
      ask: "Why do we use integrators and not derivatives?",
      say: "A derivative makes noise and jumps bigger. An integrator is smooth, and it can take a start value.",
    },
    {
      ask: "What is the damping ratio?",
      say: "The damping I have, over the critical damping. Below one it swings, at one it is critical, and above one it creeps.",
    },
    {
      ask: "What is overshoot?",
      say: "How far the curve goes over its end value, in percent of that end value.",
    },
    {
      ask: "What is the rise time?",
      say: "The time that the curve needs from ten to ninety percent of its end value.",
    },
    {
      ask: "What is the settling time?",
      say: "The time after which the curve stays within two percent of its end value.",
    },
    {
      ask: "What happens without any damping?",
      say: "The mass swings for ever around its end value, with the same size.",
    },
    {
      ask: "What does a stiffer spring do?",
      say: "The end value gets smaller and the swinging gets faster. With the same damper, the overshoot grows.",
    },
    {
      ask: "Why does your curve end at one over k and not at one?",
      say: "The input is a force of one newton. At rest the spring holds it, and it is pressed by one over k metres.",
    },
    {
      ask: "Where do we find this system in real life?",
      say: "In the suspension of a car. The body is the mass, and the wheel hangs on a spring and a shock absorber.",
    },
  ],
};
export default lesson;
