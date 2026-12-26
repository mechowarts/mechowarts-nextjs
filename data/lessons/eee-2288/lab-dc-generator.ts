import {
  arrow,
  box,
  circle,
  dot,
  graph,
  line,
  path,
  placeIn,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { led, machine, tidy } from "./parts";

const axes = {
  at: [90, 40, 520, 290] as [number, number, number, number],
  x: [0, 1.1] as [number, number],
  y: [0, 5] as [number, number],
};
const place = placeIn(axes);

const lesson: Lesson = {
  id: "lab-dc-generator",
  course: "EEE 2288",
  title: "Lighting an LED with a DC generator",
  topics: ["Lighting an LED by a DC generator with a DC motor on its shaft"],
  asked:
    "The last three series did this with two small motors. The lab quiz asks for the law behind it, the prime mover, and the commutator.",
  recap: "board",
  stages: {
    energy: {
      label:
        "Energy goes from the supply to the motor, over the shaft to the generator, and to the LED.",
      draw: [
        box(8, 150, 116, 90, "supply", { part: "supply" }),
        arrow(124, 195, 166, 195, { part: "motor" }),
        box(170, 150, 110, 90, "motor", { part: "motor" }),
        arrow(280, 195, 336, 195, { part: "gen" }),
        text(308, 285, "shaft", { part: "gen" }),
        path("M308 264V206", { part: "gen", dashed: true }),
        box(340, 150, 170, 90, "generator", { part: "gen", tone: "action" }),
        arrow(510, 195, 552, 195, { part: "led" }),
        box(556, 150, 100, 90, "LED", { part: "led" }),
      ],
    },
    rig: {
      label:
        "Two small DC motors on one shaft. The left one is fed by the supply. The right one feeds an LED with a resistor in series.",
      draw: [
        source(50, 130, 180, "V_s", { down: true, part: "supply" }),
        path("M50 130V90H165V150M50 310V350H165V276", { part: "supply" }),
        machine(110, 160, 120, 100, "M", { part: "motor" }),
        machine(330, 160, 120, 100, "G", { part: "gen", left: true }),
        path("M255 192h50v36h-50z", {
          part: "coupling",
          fill: true,
          tone: "action",
        }),
        text(280, 305, "coupling", { part: "coupling" }),
        path("M395 150V90H600", { part: "led" }),
        resistor(600, 90, 120, "R", { down: true, part: "led" }),
        path("M600 210V240", { part: "led" }),
        led(600, 240, { part: "led", tone: "action" }),
        path("M600 274V350H395V276", { part: "led" }),
        text(415, 125, "+", { part: "led plus" }),
        circle(510, 220, 30, "V", { part: "volt" }),
        path("M510 190V90M510 250V350", { part: "volt" }),
      ],
    },
    commutator: {
      label:
        "The voltage in the turning coil changes its sign. Behind the commutator it always has the same sign.",
      draw: [
        graph({
          at: [90, 66, 540, 120],
          x: [0, 1],
          y: [-1, 1],
          curves: [{ f: (t) => Math.sin(12.566 * t), part: "coil" }],
        }),
        text(340, 24, "in the coil", { part: "coil" }),
        graph({
          at: [90, 260, 540, 90],
          x: [0, 1],
          y: [0, 1],
          curves: [
            {
              f: (t) => Math.abs(Math.sin(12.566 * t)),
              part: "out",
              tone: "action",
            },
          ],
        }),
        text(345, 392, "behind the commutator", { part: "out" }),
      ],
    },
    line: {
      label:
        "The voltage of the generator grows in a straight line with its speed. The LED lights only above about 2 volts.",
      draw: [
        graph({
          ...axes,
          xName: "speed",
          yName: "E",
          curves: [{ f: (n) => 4.4 * n, part: "line", tone: "action" }],
        }),
        line(90, place(0, 2)[1], 610, place(0, 2)[1], {
          dashed: true,
          part: "need",
        }),
        text(76, place(0, 2)[1], "2 V", {
          part: "need",
          at: "end",
          small: true,
        }),
        dot(...place(2 / 4.4, 2), { part: "need" }),
        text(200, 300, "dark", { part: "need" }),
        text(500, 180, "LED on", { part: "need line", tone: "action" }),
      ],
    },
    steps: {
      steps: [
        "Join the shafts, straight and tight",
        "Run the motor slowly, generator open",
        "Measure the open voltage and find its plus",
        "Supply off. Connect resistor and LED",
        "Run again. Note voltage and current",
        "Try three speeds",
      ],
    },
    trouble: {
      head: ["What you see", "Look at"],
      rows: [
        ["Motor turns, generator stands", "Coupling slips"],
        ["Voltage is there, LED dark", "LED is the wrong way round"],
        ["LED weak", "Speed too low"],
        ["Motor gets hot", "Too much voltage, or shafts not in line"],
      ],
    },
    board: {
      points: [
        "The first motor is the prime mover",
        "$E = K\\Phi\\omega$: more speed, more volts",
        "Commutator: AC in the coil, DC outside",
        "$I = (V - V_{LED})/R$, with about 2 V",
        "Find the plus before the LED goes in",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "Take a small DC motor and turn its shaft by hand. Now it is a generator, and there is a voltage at its wires.",
          cue: "energy:gen",
        },
        {
          say: "In this lab a second motor does the turning. The machine that drives a generator is called the prime mover.",
          cue: "energy:motor,gen",
        },
        {
          say: "So the energy changes twice: from electrical to mechanical, and back to electrical. The LED shows that some of it arrives.",
          cue: "energy:supply,motor,gen,led",
        },
      ],
    },
    {
      id: "law",
      title: "Where the voltage comes from",
      lines: [
        {
          say: "Inside, coils turn between magnets. The flux through them changes, and Faraday says that this makes a voltage.",
          cue: "rig:gen",
          formula: "e = -N\\,\\dfrac{d\\Phi}{dt}",
        },
        {
          say: "Turn twice as fast, and the flux changes twice as fast. So the voltage doubles.",
          cue: "line:line",
          formula: "E = K\\Phi\\,\\omega",
        },
        {
          say: "In the coil itself the voltage changes its sign in each half turn. That is AC.",
          cue: "commutator:coil",
        },
        {
          say: "The commutator swaps the ends of the coil at the right moment. So outside, plus stays plus, and we get DC.",
          cue: "commutator:out",
        },
      ],
      stop: {
        question:
          "At 1000 rpm the generator gives 1.5 V. The LED needs 2 V. What do you do?",
        choices: [
          "Take a bigger resistor for the LED",
          "Turn it at 1400 rpm or more",
          "Turn the LED round",
          "Turn it at 1000 rpm in the other direction",
        ],
        answer: 1,
        because:
          "The voltage grows with the speed: $1.5 \\times 1.4 = 2.1$ V. A resistor only takes voltage away. The other direction gives $-1.5$ V.",
      },
    },
    {
      id: "bench",
      title: "On the bench",
      lines: [
        {
          say: "First join the two shafts. The coupling has to be tight, and both shafts have to lie in one line.",
          cue: "rig:coupling,motor,gen",
        },
        {
          say: "Then run the motor with nothing on the generator. Measure the open voltage, and find out which wire is plus.",
          cue: "rig:volt,gen",
        },
        {
          say: "Switch off, and connect the LED. Its long leg, the anode, goes to plus, and a resistor sits in series.",
          cue: "rig:led",
        },
        {
          say: "Run again, and measure with the LED on. The voltage is lower now, because the armature has a resistance too.",
          cue: "steps:5",
          formula: "V = E - I R_a",
        },
        {
          say: "Repeat this at three speeds, and you see the straight line of voltage against speed.",
          cue: "steps:6",
        },
      ],
      stop: {
        question:
          "The generator gives 3.5 V, the LED keeps 2 V, and $R$ is 150 Ω. What is the current?",
        choices: ["23 mA", "13 mA", "37 mA", "10 mA"],
        answer: 3,
        because:
          "Only the rest is on the resistor: $(3.5 - 2)/150 = 10$ mA. An LED keeps its voltage almost the same at any current.",
      },
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "The most common trouble is the coupling. It slips, so the motor is fast and the generator is slow.",
          cue: "trouble:1",
        },
        {
          say: "If there is a voltage, but no light, the LED is the wrong way round. Or the motor turns the other way, and plus has moved.",
          cue: "trouble:2",
        },
        {
          say: "Don't help with more and more supply voltage. The small motor gets hot. Look at coupling and speed first.",
          cue: "trouble:4",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Name the parts, and say which one is the prime mover. Then say Faraday's law in your own words.",
          cue: "board:2",
        },
        {
          say: "Explain why DC comes out, although AC is in the coil.",
          cue: "board:3",
        },
        {
          say: "And say why the LED needs a resistor, and how you found its plus side.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const volts = rand.of([1.2, 1.8, 2.4]);
    const more = rand.of([1500, 1800, 2500]);
    const r = rand.of([100, 150, 220]);
    const e = rand.of([3.2, 4.1, 5]);
    const open = rand.of([4.2, 4.8, 5.1]);
    const drop = rand.of([0.3, 0.45, 0.6]);
    const ma = rand.of([15, 20, 25]);
    const supply = rand.of([6, 8]);
    const amps = rand.of([0.2, 0.25, 0.4]);
    return [
      number(
        `A small generator gives ${volts} V at 1000 rpm. What does it give at ${more} rpm?`,
        (volts * more) / 1000,
        "V",
        `The voltage is proportional to the speed: $${volts} \\times ${more / 1000} = ${tidy((volts * more) / 1000)}$ V.`,
      ),
      number(
        `The generator gives ${e} V. The LED keeps 2 V, and the resistor has ${r} Ω. What is the current?`,
        ((e - 2) / r) * 1000,
        "mA",
        `$(${e} - 2)/${r} = ${tidy(((e - 2) / r) * 1000, 1)}$ mA.`,
      ),
      number(
        `Without load you measure ${open} V. With a load of ${ma} mA it is ${tidy(open - drop)} V, at the same speed. What is the resistance inside the generator?`,
        (drop / ma) * 1000,
        "Ω",
        `$(${open} - ${tidy(open - drop)})/${ma / 1000} = ${tidy((drop / ma) * 1000, 1)}$ Ω. The lost ${drop} V drop inside the armature.`,
      ),
      number(
        `The motor takes ${amps} A from ${supply} V. The LED gets 2 V and 10 mA. What part of the power arrives at the LED?`,
        (0.02 / (supply * amps)) * 100,
        "%",
        `In: $${supply} \\times ${amps} = ${tidy(supply * amps)}$ W. Out: $2 \\times 0.01 = 0.02$ W. That is ${tidy((0.02 / (supply * amps)) * 100)}%. Friction, coupling and armatures take the rest.`,
        3,
      ),
      order(
        rand,
        "Put the steps in order.",
        [
          "Join the shafts of the two motors",
          "Run the motor, and measure the open voltage",
          "Mark the plus wire, and switch off",
          "Connect resistor and LED",
          "Run again, and measure with load",
        ],
        "You have to know the plus before the LED goes in. And you connect parts only when the supply is off.",
      ),
      choice(
        rand,
        "You swap the two wires of the motor at the supply. The generator still turns, but the LED is dark. Why?",
        [
          "The generator turns the other way, so its plus and minus have changed places",
          "The generator turns more slowly now",
          "The commutator gives AC now",
          "The magnets of the generator have lost their flux",
        ],
        "The sign of $E = K\\Phi\\omega$ changes with the direction. An LED lets current through in one direction only.",
      ),
    ];
  },
  viva: [
    {
      ask: "What was the prime mover in your setup?",
      say: "The first DC motor. It turns the shaft of the generator.",
    },
    {
      ask: "Which law is behind a generator?",
      say: "Faraday’s law. When the flux through a coil changes, a voltage is induced, and it is as big as the rate of the change.",
    },
    {
      ask: "Can the same machine be a motor and a generator?",
      say: "Yes. Give it electrical power and it turns. Turn its shaft and it gives a voltage.",
    },
    {
      ask: "What does the commutator do?",
      say: "It swaps the ends of the coil every half turn. So the AC of the coil comes out as DC.",
    },
    {
      ask: "What does the voltage depend on?",
      say: "On the flux and on the speed. Our magnets are fixed, so only the speed can change it.",
    },
    {
      ask: "Why is there a resistor in series with the LED?",
      say: "An LED keeps its voltage almost constant. Without a resistor a little more voltage gives far too much current.",
    },
    {
      ask: "Why does the voltage fall when you connect the LED?",
      say: "Now a current flows, and a part of the voltage drops in the armature. The load also slows the shaft a little.",
    },
    {
      ask: "The LED doesn’t light. What do you check first?",
      say: "I measure the voltage of the generator. If it is above 2 volts, I turn the LED round. If not, I check coupling and speed.",
    },
    {
      ask: "Where does the energy get lost?",
      say: "As heat in both armatures, as friction in bearings and brushes, and in a coupling that slips.",
    },
    {
      ask: "Why are the shafts in one line so important?",
      say: "If they aren’t, they rub and shake. The motor needs more current and gets hot, and the coupling comes off.",
    },
  ],
};
export default lesson;
