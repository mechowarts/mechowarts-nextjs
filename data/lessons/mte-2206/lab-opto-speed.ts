import {
  arrow,
  box,
  chain,
  circle,
  dot,
  graph,
  line,
  path,
  placeIn,
  text,
} from "@/lib/lessons/draw";
import { number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

const pulse = (t: number) => (t % 1 > 0.42 && t % 1 < 0.58 ? 4.9 : 0.1);
const axes = {
  at: [120, 40, 480, 290] as [number, number, number, number],
  x: [0, 11] as [number, number],
  y: [0, 3000] as [number, number],
};
const place = placeIn(axes);
const speed = (v: number) => 260 * v - 100;

const lesson: Lesson = {
  id: "lab-opto-speed",
  course: "MTE 2206",
  title: "Slotted opto transducer: counting and speed",
  topics: ["Characteristics of a slotted opto transducer"],
  asked:
    "Every series did this in one lab class. The lab quiz and the viva ask what makes a pulse, how pulses become rev/min, and what the graph looks like.",
  recap: "board",
  stages: {
    sensor: {
      label:
        "A disc on a shaft turns in the gap between an infrared LED and a phototransistor. A slot in the disc lets the beam pass.",
      draw: [
        box(20, 90, 130, 110, "motor", { part: "motor" }),
        line(150, 145, 620, 145, { part: "motor" }),
        path("M331 60h18v232h-18zM331 332h18v30h-18z", { part: "disc" }),
        text(420, 60, "disc", { part: "disc" }),
        circle(190, 312, 42, "LED", { part: "light" }),
        circle(500, 312, 42, "T", { part: "detector" }),
        path("M236 312H454", { part: "beam", only: true, moves: true }),
        text(190, 385, "light", { part: "light" }),
        text(500, 385, "sensor", { part: "detector" }),
        text(420, 285, "slot", { part: "slot", tone: "action" }),
        arrow(395, 290, 356, 305, { part: "slot", tone: "action" }),
      ],
    },
    pulses: {
      label:
        "The output over time. It is near zero, and jumps to nearly five volts once in every turn.",
      draw: [
        graph({
          at: [110, 80, 510, 230],
          x: [0, 4],
          y: [0, 6],
          xName: "turns",
          yMarks: [[4.9, "4.9 V"]],
          xMarks: [1, 2, 3],
          curves: [{ f: pulse, part: "pulse", tone: "action" }],
        }),
        text(365, 40, "one pulse in each turn", { part: "pulse" }),
      ],
    },
    rig: {
      label:
        "The knob feeds the power amplifier, which drives the motor. The opto sensor on the shaft feeds the counter.",
      draw: [
        chain(["knob", ["power", "amp"], "motor"], {
          y: 90,
          to: 520,
          gap: 45,
        }),
        path("M430 143V240", { part: "4" }),
        arrow(430, 240, 334, 240, { part: "4" }),
        box(210, 195, 120, 90, "opto", { part: "4" }),
        arrow(207, 240, 154, 240, { part: "5" }),
        box(10, 195, 140, 90, "counter", { part: "5" }),
        arrow(480, 143, 480, 262, { part: "meter" }),
        circle(480, 300, 36, "V", { part: "meter" }),
        text(480, 365, "moving coil meter", { part: "meter" }),
      ],
    },
    steps: {
      steps: [
        "Knob at zero, then supply on",
        "Turn the disc by hand: note the output and the lamp",
        "COUNT and FREE RUN: move the slot through the gap",
        "2 V and 3 V: count for one minute",
        "4 V to 10 V: switch to 1 s, and press RESET",
      ],
    },
    line: {
      label:
        "Speed against motor voltage is almost a straight line. It meets the axis a little to the right of zero.",
      draw: [
        graph({
          ...axes,
          xName: "V",
          yName: "rev/min",
          xMarks: [2, 6],
          yMarks: [1000, 2000],
          curves: [{ f: speed, from: 0.4, to: 10.5, part: "line" }],
        }),
        [2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) =>
          dot(...place(v, speed(v)), { part: "line" }),
        ),
        path(`M${place(6.93, 0).join(" ")}V${place(0, 1700)[1]}H120`, {
          part: "read",
          dashed: true,
          tone: "action",
        }),
        circle(...place(0.4, 0), 14, "", { part: "start", tone: "action" }),
        text(330, 296, "friction", { part: "start", tone: "action" }),
        arrow(264, 300, 158, 318, { part: "start", tone: "action" }),
      ],
    },
    table: {
      head: ["Counting", "One missed pulse"],
      rows: [
        ["1 second, 1 slot", "60 rev/min"],
        ["10 seconds, 1 slot", "6 rev/min"],
        ["1 minute, 1 slot", "1 rev/min"],
        ["1 second, 60 slots", "1 rev/min"],
      ],
    },
    board: {
      points: [
        "Beam blocked: 0.1 V. Beam through the slot: 4.9 V",
        "One slot, so one pulse in each turn",
        "$n = 60N/t$ in rev/min",
        "Slow shaft: count for a minute",
        "Speed against voltage: nearly a straight line",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "How fast does a shaft turn? We can count its turns with light, and never touch it.",
          cue: "sensor:motor,disc",
        },
        {
          say: "On one side of a gap sits an infrared LED. On the other side sits a phototransistor, which feels the light.",
          cue: "sensor:light,detector",
        },
        {
          say: "An aluminium disc turns in the gap and blocks the beam. Only its slot lets the light through.",
          cue: "sensor:disc,slot,beam",
        },
        {
          say: "So the output is almost zero, and jumps to nearly five volts once in each turn. Now we only have to count.",
          cue: "pulses:pulse",
        },
      ],
    },
    {
      id: "circuit",
      title: "The circuit",
      lines: [
        {
          say: "A knob sets the voltage. It can't feed a motor by itself, so a power amplifier gives the current.",
          cue: "rig:1,2,3",
        },
        {
          say: "The moving coil meter shows the voltage at the motor. That is the value you write in the table.",
          cue: "rig:3,meter",
        },
        {
          say: "The output of the opto sensor goes to the counter. It adds one for every pulse.",
          cue: "rig:4,5",
        },
      ],
    },
    {
      id: "bench",
      title: "On the bench",
      lines: [
        {
          say: "Turn the knob to zero before you switch on, so that the motor doesn't jump.",
          cue: "steps:1",
        },
        {
          say: "Then turn the disc by hand. Write down the voltage and the lamp, once with the beam blocked, and once with the slot in the gap.",
          cue: "steps:2",
        },
        {
          say: "Set the counter to count and free run. Move the slot through the gap a few times, and it goes up by one each time.",
          cue: "steps:3",
        },
        {
          say: "Now the motor. At two and three volts it is slow. So hold reset, let go, and count for a whole minute.",
          cue: "steps:4",
        },
        {
          say: "From four volts on, switch to one second. The counter stops by itself, and shows the turns of that second.",
          cue: "steps:5",
        },
      ],
    },
    {
      id: "read",
      title: "Read and calculate",
      lines: [
        {
          say: "Divide the pulses by the time, and you have turns per second. Times sixty makes turns per minute.",
          cue: "pulses:pulse",
          formula: "n = \\dfrac{60N}{t}",
        },
        {
          say: "Plot the speed against the voltage. The points lie nearly on a line, because the back EMF grows with the speed.",
          cue: "line:line",
          formula: "",
        },
        {
          say: "The line doesn't start at zero. A little voltage is needed just to beat the friction and the brushes.",
          cue: "line:start",
        },
        {
          say: "Teachers like to ask which voltage gives a certain speed. Go across from the speed to the line, and then down.",
          cue: "line:read,line",
        },
      ],
      stop: {
        question: "In the 1 s setting the counter shows 21. How fast is it?",
        choices: ["21 rev/min", "1260 rev/s", "0.35 rev/min", "1260 rev/min"],
        answer: 3,
        because:
          "21 pulses in one second are 21 turns per second. Times 60 that is 1260 turns per minute.",
      },
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "The counter only knows whole turns. In one second, one pulse too few already means sixty turns per minute.",
          cue: "table:1",
        },
        {
          say: "At a low speed that is a big error. So we count longer there, and the same missed pulse matters less.",
          cue: "table:3",
        },
        {
          say: "More slots help too. With sixty slots, one second is enough to be right within one turn per minute.",
          cue: "table:4",
          formula: "n = \\dfrac{60N}{t \\times \\text{slots}}",
        },
      ],
      stop: {
        question: "Why do we count for a whole minute at 2 V?",
        choices: [
          "The motor needs a minute to reach its speed",
          "One missed pulse is then a small error",
          "The counter can’t count slow pulses",
          "The LED needs time to warm up",
        ],
        answer: 1,
        because:
          "At 2 V the disc turns about 7 times in a second. One pulse more or less would be an error of 14%. In a minute it is one out of 420.",
      },
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Say what makes the pulse: the beam is blocked, and the slot lets it pass once in each turn.",
          cue: "board:2",
        },
        {
          say: "Then the formula, and why you counted for a minute at low speed.",
          cue: "board:4",
        },
        {
          say: "Last, the graph: nearly a straight line, that starts a little after zero volts.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const n1 = rand.of([17, 22, 26, 31]);
    const minute = rand.of([414, 432, 450, 468]);
    const slots = rand.of([4, 8, 12]);
    const turns = rand.of([15, 20, 25]);
    const goal = rand.of([1200, 1460, 1720, 1980]);
    return [
      number(
        `The counter is set to 1 s and shows ${n1}. The disc has one slot. What is the speed?`,
        n1 * 60,
        "rev/min",
        `${n1} turns in one second are $${n1} \\times 60 = ${n1 * 60}$ rev/min.`,
      ),
      number(
        `The disc has one slot. At a low voltage you count ${minute} pulses in one minute. How many turns per second is that?`,
        minute / 60,
        "rev/s",
        `$${minute} / 60 = ${minute / 60}$ rev/s.`,
      ),
      number(
        `Another disc has ${slots} slots. In one second you count ${slots * turns} pulses. What is the speed?`,
        turns * 60,
        "rev/min",
        `${slots} pulses are one turn, so the disc turned ${turns} times in that second. That is $${turns} \\times 60 = ${turns * 60}$ rev/min.`,
      ),
      order(
        rand,
        "Put the steps on the bench in order.",
        [
          "Turn the knob to zero, and switch on",
          "Test the output by hand, with the beam blocked and open",
          "Test the counter by moving the slot through the gap",
          "Set 2 V, and count for one minute",
          "Switch to 1 s, and go up to 10 V",
        ],
        "First you make sure that the sensor and the counter work. Only then the motor runs.",
      ),
      number(
        `Your line is $n = 260V - 100$, with $n$ in rev/min. Which voltage gives ${goal} rev/min?`,
        (goal + 100) / 260,
        "V",
        `$V = (${goal} + 100)/260 = ${Number(((goal + 100) / 260).toFixed(2))}$ V.`,
      ),
      sort(
        rand,
        "Does it make the speed reading more exact?",
        {
          "More exact": ["Count for 10 s", "Use a disc with 20 slots"],
          "No help": ["Use a brighter LED", "Make the slot wider"],
        },
        "What counts is how many pulses you get. Light and slot only have to be good enough for one clean pulse.",
      ),
    ];
  },
  viva: [
    {
      ask: "What are the two parts of a slotted opto transducer?",
      say: "An infrared LED and a phototransistor. They face each other across a small gap.",
    },
    {
      ask: "What voltage does it give with the beam blocked, and with the beam through?",
      say: "About 0.1 volts when the disc blocks it, and about 4.9 volts when the slot lets it through.",
    },
    {
      ask: "What does one pulse mean in this setup?",
      say: "One complete turn of the shaft, because the disc has only one slot.",
    },
    {
      ask: "How do you get rev/min from the one second setting?",
      say: "The counter shows turns per second. I multiply that by 60.",
    },
    {
      ask: "Why did you count for a minute at 2 V and 3 V?",
      say: "The counter only sees whole turns. At a low speed one missed pulse is a big part of the count, so I count longer.",
    },
    {
      ask: "Why is there a power amplifier before the motor?",
      say: "The knob is a 10 kΩ potentiometer and can only give a few milliamps. The amplifier gives the current that the motor needs.",
    },
    {
      ask: "What does the graph of speed against voltage look like, and why?",
      say: "Nearly a straight line. The field is constant, so the back EMF grows with the speed, and it almost equals the voltage.",
    },
    {
      ask: "Why does the line not go through zero?",
      say: "The motor first has to beat the friction, and some voltage is lost in the brushes. So it needs a small voltage before it turns.",
    },
    {
      ask: "Why infrared light, and not a normal lamp?",
      say: "The phototransistor is most sensitive to infrared. It is also disturbed less by the light of the room.",
    },
    {
      ask: "Can this disc tell the direction of the rotation?",
      say: "No, one row of pulses looks the same both ways. An encoder with two sensors, a quarter step apart, can tell it.",
    },
    {
      ask: "Where are slotted opto sensors used?",
      say: "In printers and mice, to count objects on a belt, as end switches, and to measure the speed of motors.",
    },
  ],
};
export default lesson;
