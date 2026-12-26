import {
  circle,
  dot,
  graph,
  path,
  placeIn,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const vee = {
  at: [90, 50, 520, 270] as [number, number, number, number],
  x: [0.4, 1.9] as [number, number],
  y: [0, 1.15] as [number, number],
};
/** Line current at half load, for a field that makes the EMF e. */
const current = (e: number) =>
  Math.sqrt(1 + e * e - 2 * Math.sqrt(Math.max(0, e * e - 0.25)));

const lesson: Lesson = {
  id: "lab-synchronous",
  course: "EEE 2288",
  title: "Synchronous motor: parts, start and field",
  topics: ["Study of a synchronous motor"],
  asked:
    "The last three series studied this machine in one lab class. The lab quiz asks about the speed, the parts of the rotor, the ways to start it, and loss of synchronism.",
  recap: "board",
  stages: {
    cut: {
      label:
        "A cut through the machine. The stator carries three phase coils. Inside it the rotor has a north and a south pole, made by DC coils.",
      draw: [
        circle(210, 210, 190, [], { part: "stator" }),
        circle(210, 210, 132, [], { part: "stator" }),
        [30, 90, 150, 210, 270, 330].map((degrees) =>
          circle(
            210 + 161 * Math.cos((degrees * Math.PI) / 180),
            210 + 161 * Math.sin((degrees * Math.PI) / 180),
            14,
            [],
            { part: "stator" },
          ),
        ),
        path(
          "M151 108A118 118 0 0 1 269 108L262 135H235V285H262L269 312A118 118 0 0 1 151 312L158 285H185V135H158z",
          { part: "rotor" },
        ),
        text(210, 160, "N", { part: "rotor field", tone: "action" }),
        text(210, 262, "S", { part: "rotor field", tone: "action" }),
        [175, 210, 245].map((y) => [
          circle(168, y, 9, [], { part: "field" }),
          circle(252, y, 9, [], { part: "field" }),
        ]),
        [170, 190, 210, 230, 250].map((x) => [
          dot(x, 106 + Math.abs(x - 210) * 0.12, { part: "damper" }),
          dot(x, 314 - Math.abs(x - 210) * 0.12, { part: "damper" }),
        ]),
        path("M210 85A125 125 0 1 1 209.9 85", {
          part: "turning",
          only: true,
          moves: true,
        }),
        text(425, 110, "3 phase AC", { part: "stator turning", at: "start" }),
        text(425, 210, "DC", { part: "rotor field", at: "start" }),
        path("M415 210H300", { part: "rotor field", dashed: true }),
        text(425, 310, "damper bars", { part: "damper", at: "start" }),
        path("M415 310H262", { part: "damper", dashed: true }),
      ],
    },
    slip: {
      label:
        "The rotor from the side. DC enters through two brushes that touch two slip rings on the shaft.",
      draw: [
        path("M30 230H650M30 250H650", { part: "rotor" }),
        path("M70 170h230v140h-230z", {
          part: "rotor",
          fill: true,
          tone: "soft",
        }),
        text(185, 350, "rotor coils", { part: "rotor" }),
        path("M420 190h24v100h-24zM520 190h24v100h-24z", {
          part: "rings",
          tone: "action",
        }),
        text(482, 330, "slip rings", { part: "rings", tone: "action" }),
        path("M300 222H420M300 258H520", { part: "rings", dashed: true }),
        path("M420 160h24v28h-24zM520 160h24v28h-24z", { part: "brushes" }),
        source(432, 80, 100, "DC", { part: "brushes" }),
        path("M432 80V160M532 80V160", { part: "brushes" }),
        text(590, 172, "brush", { part: "brushes" }),
      ],
    },
    push: {
      label:
        "Torque against time while the rotor stands still. It pushes forward and back, so its average is zero.",
      draw: [
        graph({
          at: [90, 60, 520, 270],
          x: [0, 1.12],
          y: [-1.2, 1.2],
          yName: "torque",
          xName: "time",
          curves: [
            {
              f: (t) => Math.sin(6 * Math.PI * t),
              to: 1,
              part: "torque",
              tone: "action",
            },
          ],
        }),
        text(366, 48, "forward", { part: "torque" }),
        text(284, 345, "back", { part: "torque" }),
      ],
    },
    poles: {
      head: ["Poles", "50 Hz", "60 Hz"],
      rows: [
        ["2", "3000 rpm", "3600 rpm"],
        ["4", "1500 rpm", "1800 rpm"],
        ["6", "1000 rpm", "1200 rpm"],
        ["8", "750 rpm", "900 rpm"],
      ],
    },
    steps: {
      steps: [
        "Read the nameplate",
        "No load. Field coils closed by a resistor",
        "AC on. It starts by its damper bars",
        "Close to full speed: switch on the DC",
        "It locks in. Check the speed, then load it",
        "Change the field, note the line current",
      ],
    },
    vee: {
      label:
        "The V curve. Line current against field current at a fixed load. Its lowest point is at power factor one.",
      draw: [
        graph({
          ...vee,
          xName: "field current",
          yName: "I_a",
          curves: [
            { f: current, from: 0.52, to: 1.1, part: "weak" },
            { f: current, from: 1.1, to: 1.85, part: "strong" },
          ],
        }),
        dot(...placeIn(vee)(1.118, 0.5), { part: "best", tone: "action" }),
        path(`M${placeIn(vee)(1.118, 0.5)[0]} 214V320`, {
          part: "best",
          dashed: true,
          tone: "action",
        }),
        text(335, 160, "pf = 1", { part: "best", tone: "action" }),
        text(185, 270, "lagging", { part: "weak" }),
        text(500, 270, "leading", { part: "strong" }),
      ],
    },
    board: {
      points: [
        "$n_s = 120f/P$, at any load it can carry",
        "AC in the stator, DC in the rotor",
        "Can’t start alone: no average torque",
        "Start: damper bars, pony motor, VFD",
        "Weak field lags, strong field leads",
        "Too much load: it falls out of step",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "Think of two magnets. Move one, and the other follows it at exactly the same speed. A synchronous motor works like that.",
          cue: "cut:rotor",
        },
        {
          say: "Three phase AC in the stator makes a magnetic field that turns. The rotor is a magnet, and it locks to this field.",
          cue: "cut:turning,stator,rotor",
        },
        {
          say: "So its speed depends only on the frequency and on the number of poles. More load doesn't slow it down.",
          cue: "poles:2",
          formula: "n_s = \\dfrac{120 f}{P}",
        },
      ],
      stop: {
        question:
          "The nameplate says 50 Hz and 1000 rpm. How many poles has the machine?",
        choices: ["6", "3", "5", "12"],
        answer: 0,
        because:
          "$P = 120f/n_s = 6000/1000 = 6$. Poles always come in pairs, so an odd number can’t be right. 3 is the number of pairs.",
      },
    },
    {
      id: "parts",
      title: "Find the parts",
      lines: [
        {
          say: "Look at the machine on the bench. Outside is the stator with its three phase winding, in star or in delta.",
          cue: "cut:stator",
        },
        {
          say: "Inside is the rotor. Its coils get DC, so its poles keep their place. This is called the excitation.",
          cue: "cut:field,rotor",
        },
        {
          say: "How does DC get onto something that turns? Through two brushes, that touch two slip rings on the shaft.",
          cue: "slip:rings,brushes",
        },
        {
          say: "Poles that stick out are called salient. They are for slow machines. A smooth, cylindrical rotor is for fast ones.",
          cue: "cut:rotor",
        },
      ],
    },
    {
      id: "start",
      title: "Why it needs help to start",
      lines: [
        {
          say: "Switch it on, and the field turns at full speed at once. The heavy rotor can't follow. It is pushed forward, then back.",
          cue: "push:torque",
        },
        {
          say: "On average there is no torque. So the motor hums and shakes, but it doesn't start by itself.",
          cue: "push:torque",
        },
        {
          say: "The usual help is a set of damper bars in the poles. It works like the cage of an induction motor, and brings it almost to full speed.",
          cue: "cut:damper",
        },
        {
          say: "Only then we switch on the DC. The rotor makes one last jump, and locks in. This is called synchronizing.",
          cue: "steps:5",
        },
        {
          say: "A small second motor can bring it up to speed too. It is called a pony motor. Or a drive begins at a very low frequency.",
          cue: "cut:turning,rotor",
        },
      ],
      stop: {
        question: "When do you switch on the DC of the rotor?",
        choices: [
          "Before the AC, so that the rotor is a magnet at once",
          "Together with the AC",
          "When the rotor is close to synchronous speed",
          "Only when the load is on",
        ],
        answer: 2,
        because:
          "Near synchronous speed the poles pass each other slowly, so they have time to lock. Earlier the DC only makes a torque that swings.",
      },
    },
    {
      id: "field",
      title: "Change the field",
      lines: [
        {
          say: "Now keep the load, and change only the field current. Write down the line current each time. The points make a V.",
          cue: "vee:weak,strong",
        },
        {
          say: "At the lowest point the power factor is one. The motor takes no more current than its work needs.",
          cue: "vee:best",
        },
        {
          say: "With a weaker field the current lags. With a stronger one it leads, and the motor helps the grid like a capacitor.",
          cue: "vee:strong",
        },
        {
          say: "Be careful at the weak side. With too little field or too much load, the lock breaks. The motor falls out of step and stops.",
          cue: "vee:weak",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Give the speed formula, and calculate one machine without paper.",
          cue: "board:1",
        },
        {
          say: "Say why it can't start alone, and name three ways to start it.",
          cue: "board:4",
        },
        {
          say: "And say what the field current changes: the power factor, and never the speed.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const poles = rand.of([4, 6, 8, 10]);
    const f = rand.of([25, 40, 50, 60]);
    const speed = rand.of([500, 600, 750, 1500]);
    const kw = rand.of([4, 6, 7.5]);
    const ka = kw + rand.of([1, 1.5, 2]);
    return [
      number(
        `A synchronous motor has ${poles} poles and runs from ${f} Hz. What is its speed?`,
        (120 * f) / poles,
        "rpm",
        `$n_s = 120 \\times ${f}/${poles} = ${(120 * f) / poles}$ rpm.`,
      ),
      number(
        `A nameplate says 50 Hz and ${speed} rpm. How many poles does the machine have?`,
        6000 / speed,
        "poles",
        `$P = 120 \\times 50/${speed} = ${6000 / speed}$.`,
      ),
      number(
        `The motor takes ${kw} kW and ${ka} kVA. What is its power factor?`,
        kw / ka,
        "",
        `$${kw}/${ka} = ${tidy(kw / ka)}$. Change the field until kW and kVA are the same, and it is 1.`,
      ),
      order(
        rand,
        "Start a synchronous motor with damper bars.",
        [
          "Take the load off, and close the field coils over a resistor",
          "Switch on the three phase AC",
          "Wait until it runs close to synchronous speed",
          "Switch on the DC of the field",
          "Add the load",
        ],
        "The bars can only bring it near the speed. The DC locks it, and only a locked motor can carry its load. Open field coils would get a dangerously high voltage at the start, so they are closed over a resistor.",
      ),
      sort(
        rand,
        "What does the current do at each field?",
        {
          Lagging: ["Weak field", "Takes reactive power from the grid"],
          Leading: ["Strong field", "Acts like a capacitor"],
          "In phase": ["Lowest point of the V curve"],
        },
        "Under-excited means lagging, over-excited means leading. In between lies power factor 1 with the smallest current.",
      ),
      choice(
        rand,
        "The motor runs at half load. You lower the field current slowly. Suddenly it growls, the current jumps, and it stops. What happened?",
        [
          "It fell out of step, because the field got too weak for this load",
          "The frequency of the grid fell",
          "The damper bars switched it off",
          "The power factor became 1",
        ],
        "The strongest torque it can give is proportional to the field. When the load needs more, the poles slip past each other.",
      ),
    ];
  },
  viva: [
    {
      ask: "Why is it called synchronous?",
      say: "The rotor turns at exactly the speed of the stator field. The slip is zero.",
    },
    {
      ask: "What does its speed depend on?",
      say: "On the frequency and on the number of poles. It is 120 f over P.",
    },
    {
      ask: "Why is a synchronous motor not self starting?",
      say: "The field turns too fast for the heavy rotor. The torque changes its direction all the time, so its average is zero.",
    },
    {
      ask: "Which ways to start it do you know?",
      say: "With damper bars as an induction motor, with a pony motor or another prime mover, or with a drive that starts at a low frequency.",
    },
    {
      ask: "What are the slip rings for?",
      say: "They bring the DC to the field coils on the turning rotor. The brushes touch them.",
    },
    {
      ask: "What is the difference between slip rings and a commutator?",
      say: "A slip ring is one closed ring and only passes the current on. A commutator is cut into parts and changes the direction of the current.",
    },
    {
      ask: "Salient or cylindrical, where is each used?",
      say: "Salient poles in slow machines with many poles, such as water turbines. Cylindrical rotors in fast machines with two or four poles.",
    },
    {
      ask: "What do the damper bars do?",
      say: "They start the motor like a cage rotor. Later they calm it down when it swings after a change of load.",
    },
    {
      ask: "What happens when you change the field current at a fixed load?",
      say: "The speed stays. The power factor changes: a weak field makes the current lag, a strong one makes it lead.",
    },
    {
      ask: "What is a V curve?",
      say: "The line current drawn against the field current at a fixed load. At its lowest point the power factor is one.",
    },
    {
      ask: "What does loss of synchronism mean?",
      say: "The load is more than the magnets can hold, so the rotor falls out of step. The current gets high and the motor has to be switched off.",
    },
    {
      ask: "Where are synchronous motors used?",
      say: "Where the speed has to stay constant, for example in compressors and big pumps. Also to correct the power factor of a factory.",
    },
  ],
};
export default lesson;
