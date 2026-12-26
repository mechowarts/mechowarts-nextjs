import {
  arrow,
  box,
  capacitor,
  circle,
  dot,
  ground,
  line,
  path,
  resistor,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { trace } from "./parts";

/** The inside of the 555, with the numbers of its pins. */
const block: Draw = [
  text(90, -2, "8  V_{CC}", { part: "divider" }),
  resistor(90, 20, 100, "5k", { down: true, other: true, part: "divider" }),
  resistor(90, 120, 100, "5k", { down: true, other: true, part: "divider" }),
  resistor(90, 220, 100, "5k", { down: true, other: true, part: "divider" }),
  ground(90, 320, { part: "divider" }),
  text(90, 384, "1", { part: "divider" }),
  dot(90, 120, { part: "divider" }),
  dot(90, 220, { part: "divider" }),
  text(112, 98, "2/3", { part: "divider", tone: "action", at: "start" }),
  text(112, 198, "1/3", { part: "divider", tone: "action", at: "start" }),
  // The upper comparator, from pin 6.
  path("M240 72V168L320 120Z", { part: "upper" }),
  path("M90 120H180V142H240", { part: "upper" }),
  path("M206 20V98H240", { part: "upper" }),
  text(206, -2, "6", { part: "upper" }),
  path("M250 142h14M250 98h14m-7 -7v14", { part: "upper" }),
  // The lower one, from pin 2.
  path("M240 192V288L320 240Z", { part: "lower" }),
  path("M90 220H240", { part: "lower" }),
  path("M206 350V262H240", { part: "lower" }),
  text(206, 374, "2", { part: "lower" }),
  path("M250 262h14M250 220h14m-7 -7v14", { part: "lower" }),
  // The flip-flop.
  box(380, 80, 100, 200, [], { part: "ff" }),
  line(320, 120, 380, 120, { part: "ff upper" }),
  line(320, 240, 380, 240, { part: "ff lower" }),
  text(402, 120, "R", { part: "ff upper" }),
  text(402, 240, "S", { part: "ff lower" }),
  text(430, 48, "flip-flop", { part: "ff" }),
  text(458, 120, "Q", { part: "ff out" }),
  text(458, 240, "Q", { part: "ff discharge" }),
  path("M447 220h20", { part: "ff discharge" }),
  path("M430 340V284", { part: "ff" }),
  text(430, 366, "4", { part: "ff" }),
  arrow(480, 120, 610, 120, { part: "out", tone: "action" }),
  text(645, 120, "3", { part: "out", tone: "action" }),
  text(560, 88, "output", { part: "out", tone: "action" }),
  path("M480 240H550M550 214V266M550 228L590 204V190H620M550 252L590 276V306", {
    part: "discharge",
  }),
  path("M590 276l-16 -2m16 2l-7 -14", { part: "discharge" }),
  ground(590, 306, { part: "discharge" }),
  text(645, 190, "7", { part: "discharge" }),
];

/**
 * The chip as a box, with the pins that a circuit needs. `top` are the pins on
 * the supply: 8, and 4 where nobody uses the reset.
 */
const chip = (
  left: [string, number][],
  right: [string, number][],
  top = "4, 8",
) => [
  box(270, 90, 180, 230, "555", { part: "chip" }),
  text(360, 112, top, { part: "chip", small: true }),
  text(360, 302, "1", { part: "chip", small: true }),
  left.map(([pin, y]) =>
    text(282, y, pin, { part: "chip", at: "start", small: true }),
  ),
  right.map(([pin, y]) =>
    text(438, y, pin, { part: "chip", at: "end", small: true }),
  ),
  path("M360 90V20", { part: "supply" }),
  path("M360 320V370", { part: "supply" }),
  path("M60 370H600", { part: "supply" }),
];

const mono: Draw = [
  chip(
    [
      ["7", 130],
      ["6", 190],
      ["2", 280],
    ],
    [["3", 190]],
  ),
  path("M120 20H520", { part: "supply" }),
  text(560, 20, "V_{CC}", { part: "supply" }),
  resistor(120, 20, 110, "R", { down: true, other: true, part: "R" }),
  path("M120 130H270M120 130V190H270", { part: "R C" }),
  dot(120, 130, { part: "R C" }),
  dot(120, 190, { part: "R C" }),
  capacitor(120, 190, 180, "C", { down: true, other: true, part: "C" }),
  arrow(180, 280, 266, 280, { part: "trigger", tone: "action" }),
  text(212, 312, "trigger", { part: "trigger", tone: "action" }),
  arrow(450, 190, 570, 190, { part: "out", tone: "action" }),
  text(610, 190, "out", { part: "out", tone: "action" }),
];

const astable: Draw = [
  chip(
    [
      ["7", 130],
      ["6", 250],
      ["2", 290],
    ],
    [["3", 190]],
  ),
  path("M120 20H520", { part: "supply" }),
  text(560, 20, "V_{CC}", { part: "supply" }),
  resistor(120, 20, 110, "R_A", { down: true, other: true, part: "up" }),
  path("M120 130H270", { part: "down" }),
  dot(120, 130, { part: "down" }),
  resistor(120, 130, 110, "R_B", { down: true, other: true, part: "up down" }),
  path("M120 250H270M220 250V290H270", { part: "self" }),
  dot(120, 250, { part: "self" }),
  dot(220, 250, { part: "self" }),
  path("M120 240V250", { part: "up down" }),
  capacitor(120, 250, 120, "C", { down: true, other: true, part: "C" }),
  path("M144 24V344", { part: "charge", only: true, moves: true }),
  path("M144 344V146H262", { part: "empty", only: true, moves: true }),
  arrow(450, 190, 570, 190, { part: "out", tone: "action" }),
  text(610, 190, "out", { part: "out", tone: "action" }),
];

/** A push button that joins the wire above it to ground. */
const button = (x: number, part: string): Draw => [
  path(`M${x} 160V200M${x} 240V370M${x + 22} 200V240M${x + 22} 220H${x + 40}`, {
    part,
    tone: "action",
  }),
  circle(x, 204, 5, [], { part, tone: "action" }),
  circle(x, 236, 5, [], { part, tone: "action" }),
];

const bistable: Draw = [
  chip(
    [
      ["2", 160],
      ["6", 280],
    ],
    [
      ["4", 160],
      ["3", 280],
    ],
    "8",
  ),
  path("M100 20H590", { part: "supply" }),
  text(480, 48, "V_{CC}", { part: "supply" }),
  resistor(100, 20, 140, "10k", { down: true, other: true, part: "set" }),
  path("M100 160H270", { part: "set" }),
  dot(100, 160, { part: "set" }),
  button(100, "set"),
  text(150, 262, "ON", { part: "set", tone: "action", at: "start" }),
  resistor(590, 20, 140, "10k", { down: true, part: "reset" }),
  path("M590 160H450", { part: "reset" }),
  dot(590, 160, { part: "reset" }),
  button(590, "reset"),
  text(612, 262, "OFF", { part: "reset", tone: "action", at: "start" }),
  path("M270 280H228V370", { part: "six" }),
  arrow(450, 280, 530, 280, { part: "out" }),
  text(502, 312, "out", { part: "out" }),
];

/** Rise and fall of a capacitor on a sheet, where `high` is the supply. */
const rise = (
  from: number,
  to: number,
  start: number,
  tau: number,
  part: string,
) =>
  trace(
    (x) => [x, 250 - 160 * (1 - (1 - start) * Math.exp(-(x - from) / tau))],
    from,
    to,
    { part, tone: "action" },
  );
const fall = (
  from: number,
  to: number,
  start: number,
  tau: number,
  part: string,
) =>
  trace((x) => [x, 250 - 160 * start * Math.exp(-(x - from) / tau)], from, to, {
    part,
    tone: "action",
  });

const LN2 = Math.LN2;
const up = 130;
const down = 65;

const lesson: Lesson = {
  id: "timer-555",
  course: "MTE 2205",
  title: "The 555 timer",
  topics: [
    "Timers: Functional block diagram",
    "design and applications of 555 timers",
  ],
  asked:
    "Every final since 2019 asks it, for 3 to 5 marks: the inside of the chip, one of its three modes with waveforms, or a small design. No class test had it yet.",
  recap: "write",
  stages: {
    block: {
      label:
        "The inside of the 555. Three equal resistors divide the supply. Two comparators watch pins 6 and 2. They reset and set a flip-flop. It drives the output on pin 3 and a transistor on pin 7.",
      draw: block,
    },
    mono: {
      label:
        "A 555 in monostable mode. A resistor R goes from the supply to pins 7 and 6, a capacitor C from there to ground. A trigger comes in at pin 2. Pins 4 and 8 are on the supply, pin 1 is on ground.",
      draw: mono,
    },
    pulse: {
      label:
        "Three waves. The trigger drops for a moment. The capacitor charges to two thirds of the supply and is emptied. The output is high during that time.",
      draw: [
        text(8, 40, "trigger", { part: "trigger", at: "start", small: true }),
        path("M110 24H170V60H190V24H650", { part: "trigger" }),
        text(8, 200, "V_C", { part: "cap", tone: "action", at: "start" }),
        path("M110 250H170M450 250H650", { part: "cap", tone: "action" }),
        rise(170, 450, 0, 280 / Math.log(3), "cap"),
        path("M450 143V250", { part: "cap", tone: "action" }),
        path("M110 143H650", { part: "cap", dashed: true, tone: "soft" }),
        text(560, 118, "2/3 V_{CC}", { part: "cap" }),
        text(8, 330, "out", { part: "out", at: "start" }),
        path("M110 360H170V300H450V360H650", { part: "out" }),
        arrow(310, 385, 174, 385, { part: "time" }),
        arrow(310, 385, 446, 385, { part: "time" }),
        text(310, 332, "T", { part: "time" }),
      ],
    },
    astable: {
      label:
        "A 555 in astable mode. The resistors R A and R B and the capacitor C stand in a row from the supply to ground. Pin 7 sits between the resistors, pins 6 and 2 on the capacitor.",
      draw: astable,
    },
    swing: {
      label:
        "The capacitor swings between one third and two thirds of the supply. The output is high while it charges and low while it empties.",
      draw: [
        text(8, 200, "V_C", { part: "cap", tone: "action", at: "start" }),
        path("M110 143H650M110 197H650", {
          part: "cap",
          dashed: true,
          tone: "soft",
        }),
        text(100, 143, "2/3", { part: "cap", small: true, at: "end" }),
        text(100, 230, "1/3", { part: "cap", small: true, at: "end" }),
        [0, 1, 2].map((i) => {
          const at = 120 + i * (up + down) * LN2 * 1.25;
          const top = at + up * LN2 * 1.25;
          const end = top + down * LN2 * 1.25;
          return [
            rise(at, top, 1 / 3, up * 1.25, "cap high"),
            fall(top, end, 2 / 3, down * 1.25, "cap low"),
            path(`M${at} 360V300H${top}`, { part: "out high" }),
            path(`M${top} 300V360H${end}`, { part: "out low" }),
          ];
        }),
        text(8, 330, "out", { part: "out", at: "start" }),
        text(120 + (up * LN2 * 1.25) / 2, 332, "T_1", { part: "high" }),
        text(120 + (up + down / 2) * LN2 * 1.25, 388, "T_2", { part: "low" }),
      ],
    },
    bistable: {
      label:
        "A 555 in bistable mode. A button at pin 2 switches it on, a button at pin 4 switches it off. Both pins have a resistor to the supply. Pin 6 is on ground.",
      draw: bistable,
    },
    memory: {
      label:
        "The ON button pulls pin 2 down for a moment, and the output goes high and stays. The OFF button pulls pin 4 down, and the output goes low and stays.",
      draw: [
        text(8, 60, "pin 2", { part: "set", at: "start", small: true }),
        path("M110 40H200V80H230V40H650", { part: "set", tone: "action" }),
        text(8, 180, "pin 4", { part: "reset", at: "start", small: true }),
        path("M110 160H470V200H500V160H650", { part: "reset", tone: "action" }),
        text(8, 310, "out", { part: "out", at: "start", small: true }),
        path("M110 340H200V270H470V340H650", { part: "out" }),
        path("M200 90V262", { part: "set", dashed: true, tone: "soft" }),
        path("M470 210V262", { part: "reset", dashed: true, tone: "soft" }),
        text(335, 308, "stays on", { part: "out" }),
        text(575, 308, "stays off", { part: "out" }),
      ],
    },
    write: {
      steps: [
        "3 resistors, 2 comparators, flip-flop",
        "Pin 2 < 1/3: on, pin 6 > 2/3: off",
        "Monostable: $T = 1.1RC$",
        "Astable: $f = \\frac{1.44}{(R_A + 2R_B)C}$",
        "Bistable: two buttons, no capacitor",
      ],
    },
  },
  scenes: [
    {
      id: "inside",
      title: "Inside the chip",
      lines: [
        {
          say: "A timer is a circuit that switches something for a set time, or on and off again and again. The most used timer chip is the five five five.",
          text: "A timer is a circuit that switches something for a set time, or on and off again and again. The most used timer chip is the 555.",
          cue: "mono:chip,out",
        },
        {
          say: "Look inside. Three equal resistors divide the supply. They make two marks, at one third and at two thirds.",
          cue: "block:divider",
        },
        {
          say: "Two comparators watch these marks. One answers when pin six rises above two thirds. The other one answers when pin two falls below one third.",
          cue: "block:upper,lower",
        },
        {
          say: "They work on a flip-flop, a memory for one bit. Pin two sets it, and the output goes high. Pin six resets it, and the output goes low.",
          cue: "block:ff,upper,lower,out",
        },
        {
          say: "While the output is low, a transistor joins pin seven to ground. It keeps the capacitor outside empty.",
          cue: "block:discharge",
        },
      ],
      stop: {
        question:
          "Pin 2 falls to one quarter of $V_{CC}$. What does the output do?",
        choices: [
          "It goes high",
          "It goes low",
          "It follows pin 2",
          "Nothing, pin 2 has to rise above 2/3",
        ],
        answer: 0,
        because:
          "One quarter is below one third, so the lower comparator sets the flip-flop. Pin 6 is the one that looks at 2/3.",
      },
    },
    {
      id: "mono",
      title: "One push, one pulse",
      lines: [
        {
          say: "In mono-stable mode there are one resistor and one capacitor outside. The output rests at low.",
          text: "In monostable mode there are one resistor and one capacitor outside. The output rests at low.",

          cue: "mono:R,C,out",
        },
        {
          say: "Push the button. Pin two drops for a moment, the output goes high, and the capacitor charges through R.",
          cue: "pulse:trigger,cap,out",
        },
        {
          say: "At two thirds the upper comparator ends it. The output falls, and the capacitor is emptied.",
          cue: "pulse:cap,out",
        },
        {
          say: "Charging from zero to two thirds takes one point one times R C. This is the length of the pulse.",
          cue: "pulse:time,cap",
          formula: "T = RC\\ln 3 = 1.1\\,RC",
        },
      ],
    },
    {
      id: "astable",
      title: "It never rests",
      lines: [
        {
          say: "In a-stable mode the timer triggers itself, because pins two and six both sit on the capacitor.",
          text: "In astable mode the timer triggers itself, because pins 2 and 6 both sit on the capacitor.",
          cue: "astable:self,C",
        },
        {
          say: "It charges through both resistors, up to two thirds. Then it empties through R B alone, down to one third. And so on.",
          text: "It charges through both resistors, up to 2/3. Then it empties through $R_B$ alone, down to 1/3. And so on.",
          cue: "swing:cap,out",
        },
        {
          say: "So both resistors count in the high time, but only R B in the low time.",
          text: "So both resistors count in the high time, but only $R_B$ in the low time.",
          cue: "swing:high,low,out",
          formula:
            "\\begin{gathered} T_1 = 0.693(R_A + R_B)C \\\\ T_2 = 0.693R_BC \\end{gathered}",
        },
        {
          say: "Add both times, and turn the sum over. That is the frequency.",
          cue: "swing:cap,high,low",
          formula: "f = \\dfrac{1}{T_1 + T_2} = \\dfrac{1.44}{(R_A + 2R_B)C}",
        },
      ],
      stop: {
        question: "Why is the high time always longer than the low time?",
        choices: [
          "The capacitor charges through both resistors, but empties through one",
          "The two comparators have different speeds",
          "The transistor is slow to switch on",
          "Two thirds is more than one third",
        ],
        answer: 0,
        because:
          "$R_A + R_B$ is always more than $R_B$. So the duty cycle stays above 50%. A big $R_B$ brings it close.",
      },
    },
    {
      id: "bistable",
      title: "Two buttons, one memory",
      lines: [
        {
          say: "In bi-stable mode there is no capacitor. Pin six is on ground, so nothing ends the pulse.",
          text: "In bistable mode there is no capacitor. Pin 6 is on ground, so nothing ends the pulse.",
          cue: "bistable:six,out",
        },
        {
          say: "One button pulls pin two down, and the output goes high. It stays high after you let go.",
          cue: "memory:set,out",
        },
        {
          say: "The other button pulls pin four down, the reset. The output goes low, and stays low.",
          cue: "memory:reset,out",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the block diagram, and tell what happens at one third and at two thirds. Every mode follows from that.",
          cue: "write:2",
        },
        {
          say: "Then choose the mode. One push for a fixed time is mono-stable.",
          text: "Then choose the mode. One push for a fixed time is monostable.",
          cue: "write:3",
        },
        {
          say: "On and off without an end is a-stable. A memory with two buttons is bi-stable.",
          text: "On and off without an end is astable. A memory with two buttons is bistable.",
          cue: "write:5",
        },
        {
          say: "For a design, choose the capacitor first, and work out the resistor. Then draw the circuit with its waves.",
          cue: "write:5",
          formula: "R = \\dfrac{T}{1.1\\,C}",
        },
      ],
    },
  ],
  practice: (rand) => {
    const c = rand.of([10, 47, 100]);
    const t = rand.of([2, 3, 8]);
    const r = rand.of([22, 47, 100]);
    const cm = rand.of([10, 22, 47]);
    const [ra, rb, ca] = rand.of([
      [10, 20, 10],
      [20, 40, 1],
      [12, 24, 2],
      [30, 15, 4],
    ]);
    const f = 1440 / ((ra + 2 * rb) * ca);
    const duty = (100 * (ra + rb)) / (ra + 2 * rb);
    return [
      number(
        `A monostable 555 has $R$ = ${r} kΩ and $C$ = ${cm} µF. How long is its pulse, in seconds?`,
        (1.1 * r * cm) / 1000,
        "s",
        `$T = 1.1RC = 1.1 \\times ${r} \\times 10^3 \\times ${cm} \\times 10^{-6} = ${Number(((1.1 * r * cm) / 1000).toFixed(3))}$ s.`,
      ),
      number(
        `A lamp has to stay on for ${t} s after a push. You take $C$ = ${c} µF. Which $R$ do you need, in kΩ?`,
        (t * 1000) / (1.1 * c),
        "kΩ",
        `$R = \\frac{T}{1.1C} = \\frac{${t}}{1.1 \\times ${c} \\times 10^{-6}} = ${Number(((t * 1000) / (1.1 * c)).toFixed(1))}$ kΩ.`,
      ),
      number(
        `An astable 555 has $R_A$ = ${ra} kΩ, $R_B$ = ${rb} kΩ and $C$ = ${ca} µF. What is its frequency, in Hz?`,
        f,
        "Hz",
        `$f = \\frac{1.44}{(${ra} + 2 \\times ${rb}) \\times 10^3 \\times ${ca} \\times 10^{-6}} = ${Number(f.toFixed(2))}$ Hz.`,
      ),
      number(
        `For which part of each period is its output high, in percent? ($R_A$ = ${ra} kΩ, $R_B$ = ${rb} kΩ)`,
        duty,
        "%",
        `The duty cycle is $\\frac{R_A + R_B}{R_A + 2R_B} = \\frac{${ra + rb}}{${ra + 2 * rb}} = ${Number(duty.toFixed(1))}$%.`,
      ),
      sort(
        rand,
        "Which mode fits?",
        {
          Monostable: [
            "A door bell that rings for 4 s after a push",
            "A tap that closes itself after 10 s",
          ],
          Astable: [
            "A lamp that blinks at a crossing",
            "A clock signal for a counter",
          ],
          Bistable: ["A fan with an ON and an OFF button"],
        },
        "One fixed pulse, pulses without an end, or a state that stays until the next push.",
      ),
      order(
        rand,
        "A monostable 555 gets a push. Put what happens in order.",
        [
          "Pin 2 falls below one third",
          "The flip-flop is set, and the output goes high",
          "The capacitor charges through $R$",
          "Pin 6 reaches two thirds",
          "The output falls, and the capacitor is emptied",
        ],
        "Pin 2 starts the pulse, and pin 6 ends it. $R$ and $C$ only decide how long it takes from one to the other.",
      ),
      choice(
        rand,
        "What is the job of the transistor at pin 7?",
        [
          "It empties the capacitor while the output is low",
          "It makes the output current bigger",
          "It charges the capacitor from the supply",
          "It resets the flip-flop when pin 4 is low",
        ],
        "It is a switch to ground. When the flip-flop is reset it closes, and the capacitor loses its charge through it.",
      ),
    ];
  },
  written: [
    (rand) => {
      const t = rand.of([4, 6, 8, 10]);
      const what = rand.of([
        "A pump gives oil to a machine",
        "A fan clears the air above a stove",
        "A small tap waters a plant",
      ]);
      return {
        ask: `${what}, for ${t} s at each tap on a switch. Which mode of the 555 does this job? Draw its circuit, find $R$ for a capacitor of 100 µF, and sketch the three waves.`,
        guide: [
          [
            1,
            "Monostable mode, and its circuit: $R$ from $V_{CC}$ to pins 7 and 6, $C$ to ground, button at pin 2, load at pin 3",
          ],
          [
            1,
            `$T = 1.1RC$. With $C = 100$ µF: $R = \\frac{${t}}{1.1 \\times 10^{-4}} = ${((t * 10) / 1.1).toFixed(1)}$ kΩ`,
          ],
          [
            1,
            "Working: pin 2 falls below 1/3, the output goes high, $C$ charges, at 2/3 the output goes low and $C$ is emptied",
          ],
          [1, "The waves of the trigger, the capacitor and the output"],
        ],
        figure: { label: "A 555 in monostable mode.", draw: mono },
      };
    },
    () => ({
      ask: "What is inside a 555? Draw it with its pin numbers, and say what each block does. Then add two buttons, so that the chip remembers which one was pressed last.",
      guide: [
        [
          2,
          "The diagram: three 5 kΩ resistors, two comparators, flip-flop, discharge transistor, output stage, with pin numbers",
        ],
        [
          1,
          "Pin 2 below $\\frac{1}{3}V_{CC}$ sets the flip-flop. Pin 6 above $\\frac{2}{3}V_{CC}$ resets it",
        ],
        [
          1,
          "Bistable: one button pulls pin 2 to ground, one pulls pin 4 to ground, both pins with a resistor to $V_{CC}$, and pin 6 on ground",
        ],
        [1, "The output stays high or low until the other button is pressed"],
      ],
      figure: { label: "The inside of the 555.", draw: block },
    }),
  ],
  past: {
    test: [],
    final: [
      "7ad8b833-c786-43bc-9483-41bf56d6fe49",
      "00df9bbd-6751-427a-8126-6d9c5ac4b7c7",
      "64a9c4a5-87bf-4ceb-a5d5-8c4b39ee9ac1",
      "4e5a37e8-63bd-499a-b5ee-a3c80e34b942",
      "0bdfd003-9bf0-4fec-a00d-e7d760365d58",
      "d39086aa-6350-4f2b-832b-43555cb16a57",
    ],
  },
};
export default lesson;
