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
import { curve, tidy } from "./parts";

const ramp = {
  at: [90, 50, 530, 270] as [number, number, number, number],
  x: [0, 14] as [number, number],
  y: [0, 58] as [number, number],
};
const at = placeIn(ramp);

const lesson: Lesson = {
  id: "lab-induction-vfd",
  course: "EEE 2288",
  title: "Induction motor on a VFD: speed and ramps",
  topics: [
    "Speed control of a three phase induction motor using a VFD",
    "Acceleration and deceleration time control using a VFD",
  ],
  asked:
    "Two experiments of the last three series use the same drive. The lab quiz asks for the parameter codes, such as P133, P100 and P101, and for the speed formula.",
  recap: "board",
  stages: {
    blocks: {
      label:
        "Inside the drive. The rectifier makes DC from the fast AC of the grid. The inverter makes a new, slower AC for the motor.",
      draw: [
        path(
          curve((t) => [10 + 90 * t, 120 - 34 * Math.sin(6 * Math.PI * t)]),
          { part: "grid" },
        ),
        text(55, 50, "50 Hz", { part: "grid" }),
        arrow(20, 235, 96, 235, { part: "grid" }),
        box(100, 190, 145, 90, "rectifier", { part: "rect" }),
        arrow(245, 235, 280, 235, { part: "dc" }),
        box(284, 190, 122, 90, "DC link", { part: "dc" }),
        line(290, 105, 400, 105, { part: "dc" }),
        arrow(406, 235, 440, 235, { part: "inv" }),
        box(444, 190, 135, 90, "inverter", { part: "inv", tone: "action" }),
        path(
          curve((t) => [450 + 120 * t, 120 - 34 * Math.sin(3 * Math.PI * t)]),
          { part: "inv", tone: "action" },
        ),
        text(510, 50, "30 Hz", { part: "inv", tone: "action" }),
        line(579, 235, 602, 235, { part: "motor inv" }),
        circle(636, 235, 34, "M", { part: "motor" }),
      ],
    },
    volts: {
      label:
        "The voltage rises in step with the frequency up to 50 hertz. Above it stays the same.",
      draw: [
        graph({
          at: [100, 50, 510, 280],
          x: [0, 75],
          y: [0, 1.2],
          xName: "Hz",
          yName: "V",
          xMarks: [25, 50],
          yMarks: [
            [0.5, "half"],
            [1, "full"],
          ],
          curves: [
            { f: (f) => f / 50, to: 50, part: "same", tone: "action" },
            { f: () => 1, from: 50, part: "weak" },
          ],
        }),
        dot(270, 213, { part: "same", tone: "action" }),
        text(300, 250, "V/f constant", { part: "same", at: "start" }),
        text(535, 125, "flux falls", { part: "weak" }),
      ],
    },
    panel: {
      label:
        "The keypad of the drive. It has a display, a key for the parameters, two arrow keys, a start key and a stop key.",
      draw: [
        path("M190 20h300v380h-300z"),
        box(225, 50, 230, 90, "P121", { part: "display", tone: "action" }),
        box(225, 170, 110, 60, "PROG", { part: "prog" }),
        path("M368 220h70l-35 -46z", { part: "keys" }),
        path("M368 250h70l-35 46z", { part: "keys" }),
        box(225, 320, 100, 56, "I", { part: "start" }),
        box(355, 320, 100, 56, "0", { part: "stop" }),
        text(170, 348, "start", { part: "start", at: "end" }),
        text(510, 348, "stop", { part: "stop", at: "start" }),
        text(170, 200, "choose", { part: "prog", at: "end" }),
        text(510, 235, "change", { part: "keys", at: "start" }),
      ],
    },
    codes: {
      head: ["Code", "What it sets"],
      rows: [
        ["P000", "Access: 5 lets you change things"],
        ["P121", "Frequency from the keypad"],
        ["P133", "Lowest frequency"],
        ["P134", "Highest frequency"],
        ["P100", "Time to speed up"],
        ["P101", "Time to slow down"],
      ],
    },
    ramp: {
      label:
        "Frequency against time. It climbs for the time of P100, stays, and falls for the time of P101.",
      draw: [
        graph({
          ...ramp,
          xName: "time",
          yName: "Hz",
          yMarks: [50],
          curves: [
            { f: (t) => 12.5 * t, to: 4, part: "up", tone: "action" },
            { f: () => 50, from: 4, to: 8, part: "hold" },
            {
              f: (t) => 50 - 10 * (t - 8),
              from: 8,
              to: 13,
              part: "down",
              tone: "action",
            },
          ],
        }),
        path(`M${at(4, 0)[0]} 320V${at(0, 50)[1]}`, {
          part: "up hold",
          dashed: true,
        }),
        path(`M${at(8, 0)[0]} 320V${at(0, 50)[1]}`, {
          part: "down hold",
          dashed: true,
        }),
        text(at(2, 0)[0], 350, "P100", { part: "up", tone: "action" }),
        text(at(10.5, 0)[0], 350, "P101", { part: "down", tone: "action" }),
      ],
    },
    part: {
      label:
        "The same slope to 25 hertz takes only half of the time that is set.",
      draw: [
        graph({
          at: [90, 50, 530, 270],
          x: [0, 13],
          y: [0, 58],
          xName: "s",
          yName: "Hz",
          xMarks: [5, 10],
          yMarks: [25, 50],
          curves: [
            { f: (t) => 5 * t, to: 10, part: "full" },
            { f: (t) => 5 * t, to: 5, part: "half", tone: "action" },
            { f: () => 25, from: 5, part: "half", tone: "action" },
          ],
        }),
        path(`M${90 + (530 * 5) / 13} 320V204`, { part: "half", dashed: true }),
        text(560, 235, "set 25 Hz", { part: "half", tone: "action" }),
      ],
    },
    steps: {
      steps: [
        "Wires, brake at zero, then power",
        "P000 = 5, then P133 and P134",
        "Start. Set the frequency with the arrows",
        "Read the speed at 5 frequencies",
        "Set P100 and P101. Time start and stop",
        "Stop, wait for the DC link, then unplug",
      ],
    },
    board: {
      points: [
        "$n_s = 120f/P$, the rotor is slower",
        "AC, DC, new AC. $V/f$ stays constant",
        "P133 lowest, P134 highest frequency",
        "P100 up, P101 down, for all 50 Hz",
        "Too short a stop: too much DC voltage",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "An induction motor wants to run at one speed, because the grid has one frequency. A pump or a conveyor needs many speeds.",
          cue: "blocks:grid,motor",
          formula: "n_s = \\dfrac{120 f}{P}",
        },
        {
          say: "Poles are fixed in the iron. So we change the frequency. This is the job of a variable frequency drive, a V F D.",
          text: "Poles are fixed in the iron. So we change the frequency. This is the job of a variable frequency drive, a VFD.",
          cue: "blocks:inv,motor",
        },
        {
          say: "It turns the AC of the grid into DC, and stores it in the DC link. Then the inverter makes a new AC, at the frequency we want.",
          cue: "blocks:rect,dc,inv",
        },
        {
          say: "The voltage has to go down together with the frequency. Otherwise there is too much flux, and the motor gets hot.",
          cue: "volts:same",
          formula: "\\Phi \\propto \\dfrac{V}{f}",
        },
      ],
    },
    {
      id: "speed",
      title: "First part: the speed",
      lines: [
        {
          say: "All settings are numbers behind a code. PROG opens a code, and the arrow keys change it.",
          cue: "panel:prog,keys,display",
        },
        {
          say: "First P zero zero zero. Write five, and the drive lets you change the others.",
          text: "First P000. Write 5, and the drive lets you change the others.",
          cue: "codes:1",
        },
        {
          say: "Then give it limits: P one three three for the lowest frequency, and P one three four for the highest.",
          text: "Then give it limits: P133 for the lowest frequency, and P134 for the highest.",
          cue: "codes:4",
        },
        {
          say: "Start the motor, and change the frequency with the arrows. At each step, read the speed with the tachometer.",
          cue: "panel:start,keys",
        },
        {
          say: "The rotor is always a little slower than the field. The difference is the slip.",
          cue: "steps:4",
          formula: "s = \\dfrac{n_s - n}{n_s}",
        },
      ],
      stop: {
        question:
          "The motor has 4 poles and gets 30 Hz. The tachometer shows 855 rpm. What is the slip?",
        choices: ["43%", "5%", "5.3%", "45%"],
        answer: 1,
        because:
          "$n_s = 120 \\times 30/4 = 900$ rpm, and $(900 - 855)/900 = 5$%. Take the $n_s$ of the new frequency, and never 1500.",
      },
    },
    {
      id: "ramps",
      title: "Second part: the ramps",
      lines: [
        {
          say: "A sudden start costs a high current, and it shakes the machine. So the drive lets the frequency climb slowly.",
          cue: "ramp:up",
        },
        {
          say: "P one hundred is the time to speed up. P one hundred and one is the time to slow down.",
          text: "P100 is the time to speed up. P101 is the time to slow down.",
          cue: "ramp:up,down",
        },
        {
          say: "Watch out: these times are for the whole way, from zero to the rated frequency. Half of the way takes half of the time.",
          cue: "part:full,half",
          formula: "t = t_{set}\\,\\dfrac{f}{f_{rated}}",
        },
        {
          say: "Set two or three pairs of times, and check them with a stopwatch.",
          cue: "steps:5",
        },
      ],
      stop: {
        question:
          "P100 is 10 s, and the rated frequency is 50 Hz. How long does the motor need to reach 20 Hz?",
        choices: ["10 s", "25 s", "2 s", "4 s"],
        answer: 3,
        because: "The slope is 5 Hz in each second. $10 \\times 20/50 = 4$ s.",
      },
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "If a code doesn't change, you forgot the five in P zero zero zero.",
          text: "If a code doesn’t change, you forgot the 5 in P000.",
          cue: "codes:1",
        },
        {
          say: "If the stop is too short, the turning motor becomes a generator. It feeds the DC link, the voltage climbs, and the drive trips.",
          cue: "blocks:dc,inv,motor",
        },
        {
          say: "And after switching off, the DC link stays charged for a while. Wait before you touch a wire.",
          cue: "blocks:dc",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Draw the three blocks, and say why voltage and frequency change together.",
          cue: "board:2",
        },
        {
          say: "Know four codes by heart: two for the limits, and two for the ramps.",
          cue: "board:4",
        },
        {
          say: "And say what happens when the drive stops a heavy load too fast.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const f = rand.of([20, 30, 40]);
    const slip = rand.of([4, 5, 6]);
    const ns = 30 * f;
    const poles = rand.of([2, 4, 6]);
    const want = rand.of([600, 900, 1200]);
    const set = rand.of([6, 10, 15]);
    const to = rand.of([15, 25, 35]);
    return [
      number(
        `A motor has ${poles} poles. Which frequency gives a synchronous speed of ${want} rpm?`,
        (want * poles) / 120,
        "Hz",
        `$f = n_s P/120 = ${want} \\times ${poles}/120 = ${(want * poles) / 120}$ Hz.`,
      ),
      number(
        `A motor with 4 poles gets ${f} Hz. The tachometer shows ${tidy(ns * (1 - slip / 100), 0)} rpm. What is the slip?`,
        slip,
        "%",
        `$n_s = 120 \\times ${f}/4 = ${ns}$ rpm. $(${ns} - ${tidy(ns * (1 - slip / 100), 0)})/${ns} = ${slip}$%.`,
        3,
      ),
      number(
        `P101 is ${set} s, and the rated frequency is 50 Hz. The motor runs at ${to} Hz, and you press stop. How long does the ramp take?`,
        (set * to) / 50,
        "s",
        `$${set} \\times ${to}/50 = ${tidy((set * to) / 50)}$ s. The set time is for the whole way from 50 Hz to zero.`,
      ),
      order(
        rand,
        "Put the steps in order.",
        [
          "Connect the motor, and set the brake to zero",
          "Power on, and write 5 in P000",
          "Set the lowest and the highest frequency",
          "Press start, and raise the frequency",
          "Read the speed, and work out the slip",
        ],
        "Wires come before power. P000 opens the other codes, and the limits have to be there before the motor turns.",
      ),
      sort(
        rand,
        "Which code belongs to which job?",
        {
          Limits: ["P133", "P134"],
          Ramps: ["P100", "P101"],
          Access: ["P000"],
        },
        "133 and 134 are the lowest and the highest frequency. 100 is for up, and 101 for down.",
      ),
      choice(
        rand,
        "Every time you stop the loaded motor from 50 Hz, the drive trips and shows a fault. A slow stop works. What do you change?",
        [
          "Make P101 longer",
          "Make P100 longer",
          "Make P134 higher",
          "Write 5 in P000 again",
        ],
        "In a fast stop the motor sends its energy back, and the DC link gets too much voltage. A longer P101 gives it time.",
      ),
    ];
  },
  viva: [
    {
      ask: "What does VFD stand for, and what does it do?",
      say: "Variable frequency drive. It changes the frequency and the voltage of the motor, and with them its speed.",
    },
    {
      ask: "What are the main parts inside?",
      say: "A rectifier that makes DC, the DC link that smooths it, and an inverter that makes AC with a new frequency.",
    },
    {
      ask: "Why does the voltage change together with the frequency?",
      say: "The flux depends on V over f. If only the frequency goes down, the iron saturates and the current gets too big.",
    },
    {
      ask: "What happens above the rated frequency?",
      say: "The voltage can’t rise any more, so the flux falls. The motor turns faster, but with less torque.",
    },
    {
      ask: "What are P133 and P134?",
      say: "P133 is the lowest and P134 the highest frequency that the drive gives.",
    },
    {
      ask: "What are P100 and P101?",
      say: "P100 is the acceleration time and P101 the deceleration time.",
    },
    {
      ask: "Why do we want a slow start?",
      say: "It keeps the starting current low, and it is gentle to belts, gears and the load.",
    },
    {
      ask: "Why can’t the rotor reach synchronous speed?",
      say: "At that speed the field wouldn’t cut the bars of the rotor any more. No voltage, no current, and so no torque.",
    },
    {
      ask: "What is slip?",
      say: "The difference between synchronous speed and rotor speed, divided by the synchronous speed.",
    },
    {
      ask: "Why is the slip in percent bigger at a low frequency?",
      say: "At the same load the rotor loses about the same number of rpm. At a low frequency that is a bigger part of a smaller speed.",
    },
    {
      ask: "Why can a fast stop trip the drive?",
      say: "The motor works as a generator then and charges the DC link. When its voltage gets too high, the drive switches off to protect itself.",
    },
    {
      ask: "What did the electrodynamic brake do in the setup?",
      say: "It loads the motor with a torque we can set. So we can see how the speed changes under load.",
    },
  ],
};
export default lesson;
