import {
  arrow,
  box,
  circle,
  coil,
  dot,
  graph,
  ground,
  line,
  path,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { arc, around, brushless } from "./parts";

/** Six transistors between plus and minus. Two for each wire of the motor. */
const legs = [
  { x: 110, node: 170, up: 1, down: 4 },
  { x: 240, node: 210, up: 3, down: 6 },
  { x: 370, node: 250, up: 5, down: 2 },
];
const bridge: Draw = [
  line(40, 30, 370, 30, { part: "rails" }),
  line(40, 390, 370, 390, { part: "rails" }),
  text(18, 30, "+", { part: "rails" }),
  text(18, 390, "−", { part: "rails" }),
  legs.map(({ x, node, up, down }) => [
    line(x, 30, x, 64, { part: `s${up}` }),
    box(x - 32, 64, 64, 56, `T_${up}`, { part: `s${up}` }),
    line(x, 120, x, node, { part: `s${up}` }),
    line(x, node, x, 300, { part: `s${down}` }),
    box(x - 32, 300, 64, 56, `T_${down}`, { part: `s${down}` }),
    line(x, 356, x, 390, { part: `s${down}` }),
    dot(x, node, { part: "wires" }),
    line(x, node, 530, node, { part: "wires" }),
  ]),
  circle(590, 210, 72, "motor", { part: "motor" }),
  text(500, 148, "A", { part: "wires" }),
  text(500, 190, "B", { part: "wires" }),
  text(500, 230, "C", { part: "wires" }),
  path("M110 34V60M110 124V170H516M518 210H240V296M240 360V388", {
    part: "flow",
    moves: true,
    only: true,
  }),
];

const lesson: Lesson = {
  id: "bldc-motor",
  course: "EEE 2287",
  title: "Brushless DC motor and its controller",
  topics: [
    "Uni-and bi-directional Brushless DC motors",
    "Torque-speed characteristics",
    "BLDC motor controller",
    "Coreless Motor",
  ],
  asked:
    "Class tests in 2022 and 2025 gave it 20 marks each: how it works, how it is switched, and a comparison. Finals ask one part of 3 or 4 marks in most years.",
  recap: "write",
  stages: {
    cut: {
      label:
        "A cut through a brushless motor. Three coils A, B and C stand around a magnet that turns. Small sensors between the coils see where the magnet is.",
      draw: [
        brushless(250, 215, 30),
        [30, 150, 270].map((turn) => {
          const [a, b] = around(250, 215, 128, turn);
          return box(a - 11, b - 11, 22, 22, [], {
            part: "sensor",
            tone: "action",
          });
        }),
        text(500, 90, "coils", { part: "coils", at: "start" }),
        text(500, 215, "magnet", {
          part: "magnet",
          tone: "action",
          at: "start",
        }),
        text(500, 340, "sensors", {
          part: "sensor",
          tone: "action",
          at: "start",
        }),
      ],
    },
    chase: {
      label:
        "The magnet points to 30 degrees. The field of the coils points to 120 degrees, ninety degrees ahead of it.",
      draw: [
        brushless(250, 215, 30),
        arrow(250, 215, ...around(250, 215, 168, 120), {
          part: "field",
        }),
        arc(250, 215, 145, 38, 112, {
          part: "ahead",
          tone: "action",
          tip: true,
        }),
        text(500, 90, "field", { part: "field", at: "start" }),
        line(490, 92, 190, 98, { part: "field", dashed: true }),
        text(500, 180, "90° ahead", {
          part: "ahead",
          tone: "action",
          at: "start",
        }),
      ],
    },
    bridge: {
      label:
        "Six transistors in three legs between plus and minus. The middle of each leg goes to one wire of the motor.",
      draw: bridge,
    },
    steps: {
      head: ["Step", "In (+)", "Out (−)", "On"],
      rows: [
        ["1", "A", "B", "$T_1$, $T_6$"],
        ["2", "A", "C", "$T_1$, $T_2$"],
        ["3", "B", "C", "$T_3$, $T_2$"],
        ["4", "B", "A", "$T_3$, $T_4$"],
        ["5", "C", "A", "$T_5$, $T_4$"],
        ["6", "C", "B", "$T_5$, $T_6$"],
      ],
    },
    single: {
      label:
        "The simple circuit. Three coils share the plus wire, and each one has a single transistor to ground.",
      draw: [
        line(100, 40, 520, 40, { part: "rails" }),
        text(74, 40, "+", { part: "rails" }),
        [150, 310, 470].map((x, i) => [
          line(x, 40, x, 60, { part: "coils" }),
          coil(x, 60, 120, ["A", "B", "C"][i], { down: true, part: "coils" }),
          line(x, 180, x, 206, { part: "coils" }),
          box(x - 34, 206, 68, 60, `T_${i + 1}`, {
            part: i ? "others" : "first",
            tone: "action",
          }),
          line(x, 266, x, 320, { part: i ? "others" : "first" }),
          ground(x, 320, { part: i ? "others" : "first" }),
        ]),
        path("M104 40H150V204", { part: "flow", only: true, moves: true }),
      ],
    },
    pwm: {
      label:
        "Two rows of pulses. Wide pulses give a high mean voltage, narrow pulses a low one.",
      draw: [
        path(
          "M60 170V80H132V170H160V80H232V170H260V80H332V170H360V80H432V170H460",
          {
            part: "wide",
            tone: "action",
          },
        ),
        line(60, 102, 460, 102, { part: "wide", dashed: true }),
        text(490, 104, "fast", { part: "wide", tone: "action", at: "start" }),
        path(
          "M60 340V250H90V340H160V250H190V340H260V250H290V340H360V250H390V340H460",
          {
            part: "narrow",
          },
        ),
        line(60, 313, 460, 313, { part: "narrow", dashed: true }),
        text(490, 313, "slow", { part: "narrow", at: "start" }),
      ],
    },
    curve: {
      label:
        "Torque against speed. The torque is constant up to the rated speed, and then falls. For a short time the motor can give more.",
      draw: [
        graph({
          at: [80, 50, 540, 300],
          x: [0, 10],
          y: [0, 10],
          xName: "speed",
          yName: "torque",
          curves: [
            { f: () => 5, to: 6.4, part: "flat", tone: "action" },
            {
              f: (x) => 5 - 1.45 * (x - 6.4),
              from: 6.4,
              to: 9.4,
              part: "fall",
              tone: "action",
            },
            {
              f: (x) => Math.min(8.6, 8.6 - 1.75 * (x - 5.2)),
              to: 9.4,
              part: "peak",
              dashed: true,
            },
          ],
        }),
        text(240, 172, "all the time", { part: "flat", tone: "action" }),
        text(340, 64, "for a moment", { part: "peak" }),
        line(426, 200, 426, 350, { part: "fall", dashed: true }),
        text(426, 382, "rated", { part: "fall" }),
      ],
    },
    compare: {
      head: ["", "DC", "BLDC", "Induction"],
      rows: [
        ["Turns", "Coils", "Magnet", "Cage"],
        ["Switch", "Brushes", "Drive", "None"],
        ["Upkeep", "High", "Low", "Low"],
        ["Start", "Strong", "Strong", "Weaker"],
        ["Price", "Low", "High", "Low"],
      ],
    },
    cup: {
      label:
        "A cut along a coreless motor. A magnet stands in the middle, fixed to the case. A thin cup of copper wire turns around it, with no iron.",
      draw: [
        path("M150 70H530V350H150", { part: "case" }),
        box(250, 160, 280, 100, "magnet", { part: "case" }),
        path("M190 118H480V134H206V286H480V302H190z", {
          part: "cup",
          tone: "action",
        }),
        path("M206 200H60V220H206", { part: "cup", tone: "action" }),
        text(340, 38, "cup of wire", { part: "cup", tone: "action" }),
        line(340, 56, 340, 116, { part: "cup", tone: "action" }),
        text(80, 180, "shaft", { part: "cup", tone: "action" }),
        text(600, 330, "case", { part: "case" }),
      ],
    },
    write: {
      steps: [
        "Sketch: magnet, coils, sensors, bridge",
        "Sensors choose two of six transistors",
        "Steps of 60°: AB, AC, BC, BA, CA, CB",
        "Speed: PWM, and $N = 120f/P$",
        "Direction: the same steps backwards",
        "Good: no brushes. Bad: price and drive",
      ],
    },
  },
  scenes: [
    {
      id: "inside",
      title: "A motor turned inside out",
      lines: [
        {
          say: "Turn a DC motor inside out. Now the magnet turns in the middle, and the coils stand still around it.",
          cue: "cut:magnet,coils",
        },
        {
          say: "Coils that stand still need no brushes and no commutator. That is where the name comes from. Nothing sparks, and nothing wears out.",
          cue: "cut:coils",
        },
        {
          say: "But something still has to switch the current from coil to coil. Now transistors do it. We call this electronic commutation.",
          cue: "bridge:s1,s2,s3,s4,s5,s6,rails",
        },
        {
          say: "They have to know where the magnet is. Hall sensors tell them, or light sensors behind a disc that turns with the shaft.",
          cue: "cut:sensor,magnet",
        },
      ],
    },
    {
      id: "chase",
      title: "Always a step ahead",
      lines: [
        {
          say: "The coils that are on make a field, and the magnet turns towards it. Before it arrives, the next coils are switched on.",
          cue: "chase:field,magnet",
        },
        {
          say: "So the field runs ahead of the magnet. The torque is highest when it is ninety degrees ahead.",
          cue: "chase:ahead,field,magnet",
          formula: "T \\propto \\sin\\theta",
        },
      ],
    },
    {
      id: "steps",
      title: "Six steps",
      lines: [
        {
          say: "Three wires go to the motor. Each wire has two transistors. The upper one connects it to plus, the lower one to minus.",
          cue: "bridge:wires,motor,s1,s4",
        },
        {
          say: "In every step, two of them are on. In step one, the current goes in at A and comes out at B.",
          text: "In every step, two of them are on. In step 1, the current goes in at $A$ and comes out at $B$.",
          cue: "bridge:s1,s6,flow,motor",
        },
        {
          say: "Six steps make one round of the field. Each time, only one transistor changes.",
          cue: "steps:6",
        },
        {
          say: "Take the steps in the opposite order, and the motor turns the other way.",
          cue: "steps",
          formula: "6 \\to 5 \\to 4 \\to 3 \\to 2 \\to 1",
        },
        {
          say: "The bridge sends current through a coil in both directions. So it is called bidirectional.",
          cue: "bridge:s1,s4,wires",
          formula: "",
        },
        {
          say: "Small fans use only one transistor for each coil. The current goes one way, so it is unidirectional. It is cheap, but only one coil works at a time.",
          cue: "single:first,coils,flow",
        },
      ],
      stop: {
        question:
          "The last two steps were A in, B out, and then A in, C out. What comes next?",
        choices: ["B in, C out", "B in, A out", "C in, A out", "C in, B out"],
        answer: 0,
        because:
          "Only one side changes at a time. The way out was just changed to C, so now the way in moves from A to B.",
      },
    },
    {
      id: "speed",
      title: "Speed and torque",
      lines: [
        {
          say: "Pulse width modulation sets the speed. The bridge is switched very fast, and wider pulses give a higher mean voltage.",
          cue: "pwm",
          formula: "V = DV_s",
        },
        {
          say: "The speed and the frequency of the steps belong together, as in every synchronous motor.",
          cue: "chase:field,ahead",
          formula: "N = \\dfrac{120f}{P}",
        },
        {
          say: "Up to its rated speed, the motor gives the same torque. Above it, the back EMF leaves too little voltage, and the torque falls.",
          cue: "curve:flat,fall",
          formula: "",
        },
      ],
      stop: {
        question:
          "The controller drives an 8 pole motor at 200 Hz. How fast does it turn?",
        choices: ["1500 rpm", "3000 rpm", "6000 rpm", "12 000 rpm"],
        answer: 1,
        because:
          "$120 \\times 200/8 = 3000$ rpm. With pairs of poles in place of poles you would get 6000 rpm.",
      },
    },
    {
      id: "compare",
      title: "Good and bad",
      lines: [
        {
          say: "Against a brushed motor, it lives longer, is quieter, wastes less power, and cools better.",
          cue: "compare:3",
        },
        {
          say: "But it can't run without its electronics. The drive, the sensors and the strong magnets make it expensive.",
          cue: "compare:5",
        },
        {
          say: "One more small motor: the coreless one. It has brushes, but its rotor is only a cup of wire without iron. So it is light, and very quick.",
          cue: "cup",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the magnet, the three coils, the sensors and the bridge. Say what each part does.",
          cue: "write:1",
        },
        {
          say: "Then tell the story: the sensors see the magnet, and the controller turns on two transistors.",
          cue: "write:2",
        },
        {
          say: "Write the six steps as a small table. It carries most of the marks.",
          cue: "write:3",
        },
        {
          say: "Then speed and direction. Wider pulses for the speed, and the steps backwards for the direction.",
          cue: "write:5",
        },
        {
          say: "Finish with the good and the bad side against a brushed motor.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const poles = rand.of([4, 6, 8, 10]);
    const hertz = rand.of([60, 100, 150, 200]);
    const rpm = (120 * hertz) / poles;
    const wanted = rand.of([1200, 1500, 2400, 3000]);
    const p2 = rand.of([4, 8]);
    return [
      number(
        `A BLDC motor has ${poles} poles. Its controller runs at ${hertz} Hz. How fast does it turn?`,
        rpm,
        "rpm",
        `$N = 120f/P = 120 \\times ${hertz}/${poles} = ${rpm}$ rpm.`,
      ),
      number(
        `Another one has ${p2} poles and must turn at ${wanted} rpm. How many switching steps does the controller make in one second?`,
        ((wanted * p2) / 120) * 6,
        "steps",
        `$f = NP/120 = ${wanted} \\times ${p2}/120 = ${(wanted * p2) / 120}$ Hz, and each period has 6 steps.`,
      ),
      sort(
        rand,
        "What does it change?",
        {
          Speed: ["Wider PWM pulses", "A higher supply voltage"],
          Direction: ["The steps in the opposite order"],
        },
        "The mean voltage sets the speed. The order of the steps says which way the field runs.",
      ),
      order(
        rand,
        "What happens again and again in the controller?",
        [
          "A sensor sees the magnet pass",
          "The controller finds the next step in its table",
          "One transistor turns off, another one on",
          "The field jumps ahead by 60°",
          "The magnet follows it",
        ],
        "The magnet itself starts the next step. So the motor can't fall out of step like a stepper motor.",
      ),
      choice(
        rand,
        "Why is a BLDC motor cooled more easily than a brushed one?",
        [
          "Its coils sit outside in the stator",
          "Its magnets carry the heat to the shaft",
          "Its transistors take the heat of the coils",
          "It has no copper, so there is no heat",
        ],
        "The copper loss is made in the coils. In the stator, it goes straight through the frame into the air.",
      ),
      choice(
        rand,
        "What is true for a unidirectional BLDC circuit?",
        [
          "Each coil has one transistor and current in one direction",
          "Each coil has two transistors and current in both directions",
          "It needs no sensors, because the magnet turns one way",
          "Two coils always work together, so it has more torque",
        ],
        "It is simple and cheap, good for a fan. The bridge with six transistors uses two coils at a time.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Explain with a neat diagram how a three phase brushless DC motor works. Show how the sensors and PWM control its steps, its speed and its direction.",
      guide: [
        [
          2,
          "Diagram: magnet rotor, three coils in the stator, position sensors, controller, bridge with six transistors",
        ],
        [
          2,
          "The sensors tell where the magnet is. The controller switches on the two coils whose field is about 90° ahead",
        ],
        [
          3,
          "The table of six steps: AB, AC, BC, BA, CA, CB, with the transistors of each step",
        ],
        [
          2,
          "Speed: PWM on the transistors changes the mean voltage. A speed loop corrects the pulse width",
        ],
        [1, "Direction: the same table in the opposite order"],
      ],
      figure: { label: "The bridge with six transistors.", draw: bridge },
    }),
    () => ({
      ask: "Why is a brushless DC motor called brushless? Give three advantages and two disadvantages against a brushed DC motor.",
      guide: [
        [
          1,
          "Its coils stand still in the stator and the magnet turns. Transistors switch the current, so there are no brushes and no commutator",
        ],
        [
          2,
          "Advantages: long life and little upkeep, no sparks, less noise, better efficiency and cooling, high speed",
        ],
        [
          1,
          "Disadvantages: higher price, needs a controller and sensors, magnets lose strength when hot",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "1539f0cd-3661-42bb-82c5-5f9b3101dcae",
      "62912a6a-892d-4d23-bbb4-94a7bdc9f937",
      "28321372-c4ac-44a8-980b-8c983c450b84",
      "8ea9f8a4-4422-4a45-b79c-4603222c8de8",
    ],
    final: [
      "70b7a179-c0f3-48dd-90bc-b922cd94a7ab",
      "863b5d96-e235-4d55-81ff-213be5e4b049",
      "7499e811-2bb6-45f8-8e31-9f2c98bf6f58",
      "bbbc87b4-ae57-4b92-b465-3d1f60f7ff84",
      "fa874024-3c27-4c51-ba4e-a777be3ea732",
    ],
  },
};
export default lesson;
