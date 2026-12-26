import {
  arrow,
  capacitor,
  coil,
  dot,
  graph,
  line,
  path,
  resistor,
  text,
} from "@/lib/lessons/draw";
import { number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { battery, condenser, contact } from "./parts";

/** A battery, a switch and a resistor that fill a capacitor. */
const charging = [
  battery(70, 90, 240, "V"),
  line(70, 90, 130, 90),
  contact(130, 90, { part: "switch" }),
  text(165, 25, "t = 0", { part: "switch" }),
  resistor(200, 90, 270, "R"),
  condenser(470, 90, 240, "", { part: "cap", tone: "action" }),
  text(505, 210, "v_C", { part: "cap", tone: "action", at: "start" }),
  line(70, 330, 470, 330),
  path("M200 90H470V190", { part: "flow", only: true, moves: true }),
];

/** A coil that is fed through one resistor, and has another one beside it. */
const coilCircuit = ([volts, first, second, henry]: [
  string,
  string,
  string,
  string,
]) => [
  battery(112, 90, 240, volts),
  resistor(112, 90, 128, first, { part: "source" }),
  contact(240, 90, { part: "switch" }),
  text(275, 28, "t = 0", { part: "switch" }),
  line(310, 90, 560, 90),
  dot(390, 90),
  dot(390, 330),
  resistor(390, 90, 240, second, { down: true, other: true, part: "beside" }),
  coil(560, 90, 240, henry, { down: true, part: "coil" }),
  line(112, 330, 560, 330),
  arrow(540, 130, 540, 175, { part: "coil", tone: "action" }),
  text(520, 150, "i", { part: "coil", tone: "action", at: "end" }),
];

const run = (t: number) => 9 * (1 - Math.exp(-t));

const lesson: Lesson = {
  id: "first-order-circuits",
  course: "EEE 2297",
  title: "RC and RL circuits after a switch",
  topics: [
    "Solution techniques",
    "Solution of analog electrical and mechanical systems",
  ],
  asked:
    "In seven of the nine finals, often more than once, for 3 to 5 marks a part, and in three class tests. A switch opens or closes, and you find a current or a voltage.",
  recap: "write",
  stages: {
    charge: {
      label:
        "A battery V, a switch that closes at time zero, a resistor R and a capacitor in one loop.",
      draw: charging,
    },
    late: {
      label:
        "After a long time. Left, a capacitor lets no direct current through, like a gap in the wire. Right, a coil is like a plain wire.",
      draw: [
        capacitor(150, 50, 160, "", { down: true, part: "cap" }),
        text(220, 130, "=", { part: "cap" }),
        line(290, 50, 290, 95, { part: "cap", tone: "action" }),
        dot(290, 95, { part: "cap", tone: "action" }),
        dot(290, 165, { part: "cap", tone: "action" }),
        line(290, 165, 290, 210, { part: "cap", tone: "action" }),
        text(220, 260, "a gap", { part: "cap" }),
        coil(430, 50, 160, "", { down: true, part: "coil" }),
        text(495, 130, "=", { part: "coil" }),
        line(565, 50, 565, 210, { part: "coil", tone: "action" }),
        text(500, 260, "a wire", { part: "coil" }),
      ],
    },
    curve: {
      label:
        "A value rises from its start to its end. After one tau 63 percent of the way is done. After five tau it is almost there.",
      draw: [
        graph({
          at: [70, 50, 540, 290],
          x: [0, 6],
          y: [0, 10],
          xMarks: [
            [1, "τ"],
            [5, "5τ"],
          ],
          curves: [
            { f: () => 9, dashed: true, part: "end" },
            { f: run, part: "way", tone: "action" },
          ],
        }),
        text(330, 55, "end", { part: "end" }),
        line(160, 340, 160, 175, { part: "one", dashed: true }),
        line(70, 175, 160, 175, { part: "one", dashed: true }),
        text(180, 195, "63%", { part: "one", at: "start" }),
        line(520, 340, 520, 81, { part: "five", dashed: true }),
        text(505, 230, "99%", { part: "five", at: "end" }),
        text(620, 372, "t", { at: "end" }),
      ],
    },
    free: {
      label:
        "A charged capacitor with a resistor across it. Its voltage falls from V zero towards zero.",
      draw: [
        condenser(70, 90, 220, "C", { part: "circuit" }),
        line(70, 90, 210, 90, { part: "circuit" }),
        resistor(210, 90, 220, "R", { down: true, part: "circuit" }),
        line(70, 310, 210, 310, { part: "circuit" }),
        path("M70 180V90H210V310H80", {
          part: "flow",
          only: true,
          moves: true,
        }),
        graph({
          at: [370, 80, 260, 240],
          x: [0, 5],
          y: [0, 1.15],
          xName: "t",
          curves: [{ f: (t) => Math.exp(-t), part: "fall", tone: "action" }],
        }),
        text(390, 80, "V_0", { part: "fall", at: "start" }),
        text(500, 180, "v(t)", { part: "fall", tone: "action", at: "start" }),
      ],
    },
    example: {
      label:
        "A 24 volt battery feeds a coil of 2 henry through 4 ohm and a switch. A resistor of 8 ohm is beside the coil. The switch opens at time zero.",
      draw: [
        coilCircuit(["24 V", "4 Ω", "8 Ω", "2 H"]),
        path("M112 90H560V330H112", {
          part: "before",
          only: true,
          moves: true,
        }),
        path("M560 90V330H390V90H560", {
          part: "after",
          only: true,
          moves: true,
        }),
      ],
    },
    write: {
      steps: [
        "Before: $C$ is a gap, $L$ is a wire. Find $x_0$",
        "$v_C$ and $i_L$ don’t jump at $t = 0$",
        "After a long time: find $x_\\infty$",
        "$\\tau = R_{th}C$ or $L/R_{th}$, sources off",
        "$x = x_\\infty + (x_0 - x_\\infty)e^{-t/\\tau}$",
      ],
    },
  },
  scenes: [
    {
      id: "jump",
      title: "What can’t jump",
      lines: [
        {
          say: "Close this switch. The capacitor does not get the battery voltage at once, because charge needs time to arrive.",
          cue: "charge:switch,cap,flow",
        },
        {
          say: "So the voltage of a capacitor never jumps. In the same way, the current of a coil never jumps.",
          cue: "charge:cap",
          formula:
            "\\begin{gathered}v_C(0^+) = v_C(0^-)\\\\ i_L(0^+) = i_L(0^-)\\end{gathered}",
        },
        {
          say: "After a long time nothing changes any more. Then a capacitor is like a gap, and a coil is like a plain wire.",
          cue: "late:cap,coil",
          formula: "",
        },
      ],
      stop: {
        question:
          "A coil has carried a steady current for a long time. How big is the voltage across it?",
        choices: [
          "The full source voltage",
          "Zero",
          "$L$ times the current",
          "It depends on $R$",
        ],
        answer: 1,
        because:
          "$v = L\\,di/dt$, and a steady current has no slope. So the coil is like a plain wire.",
      },
    },
    {
      id: "curve",
      title: "The curve between",
      lines: [
        {
          say: "Between start and end the curve is always the same: fast at first, and then slower and slower.",
          cue: "curve:way,end",
        },
        {
          say: "The time constant tau says how slow it is. For a capacitor it is R times C. For a coil it is L over R.",
          cue: "curve:way,one",
          formula: "\\tau = RC \\qquad \\tau = \\dfrac{L}{R}",
        },
        {
          say: "After one tau, sixty three percent of the way is done. After five tau we call it finished.",
          cue: "curve:one,five,way",
        },
        {
          say: "One formula holds all of it: the end value, plus the distance from the start, which dies out.",
          cue: "curve:way,end",
          formula: "x(t) = x_\\infty + (x_0 - x_\\infty)e^{-t/\\tau}",
        },
        {
          say: "What stays is the steady state response. What dies out is the transient response.",
          cue: "curve:end",
          formula:
            "\\underbrace{x_\\infty}_{\\text{steady}} + \\underbrace{(x_0 - x_\\infty)e^{-t/\\tau}}_{\\text{transient}}",
        },
      ],
    },
    {
      id: "free",
      title: "Without a source",
      lines: [
        {
          say: "Now there is no source. A charged capacitor empties through a resistor, and ends at zero. This is called the source free response.",
          cue: "free:circuit,flow",
        },
        {
          say: "To prove the formula, add the two currents at the upper node. Together they are zero.",
          cue: "free:circuit",
          formula: "C\\dfrac{dv}{dt} + \\dfrac{v}{R} = 0",
        },
        {
          say: "Bring v to one side and t to the other, and integrate from the start. That gives the exponential.",
          cue: "free:fall",
          formula:
            "\\ln\\dfrac{v}{V_0} = -\\dfrac{t}{RC} \\;\\Rightarrow\\; v = V_0e^{-t/RC}",
        },
      ],
      stop: {
        question:
          "A capacitor falls from 10 V to 3.7 V in 2 ms, through 1 kΩ. How big is it?",
        choices: ["0.5 µF", "3.7 µF", "20 µF", "2 µF"],
        answer: 3,
        because:
          "37% is left after one $\\tau$. So $\\tau$ = 2 ms, and $C = \\tau/R$ = 2 ms / 1 kΩ = 2 µF.",
      },
    },
    {
      id: "example",
      title: "One worked example",
      lines: [
        {
          say: "This switch was closed for a long time. The coil is a wire, so it takes all the current. The eight ohms get nothing.",
          cue: "example:source,coil,before",
          formula: "i(0) = \\dfrac{24}{4} = 6\\text{ A}",
        },
        {
          say: "Then the switch opens. The coil keeps its six amperes, and now they have to go through the eight ohms.",
          cue: "example:coil,beside,after",
          formula: "i(0^+) = 6\\text{ A}",
        },
        {
          say: "Stand at the coil, and look out. Only the eight ohms are left, so they set the time constant.",
          cue: "example:beside",
          formula:
            "\\tau = \\dfrac{L}{R_{th}} = \\dfrac{2}{8} = 0.25\\text{ s}",
        },
        {
          say: "There is no source any more, so the current ends at zero. Now put the numbers together.",
          cue: "example:coil,beside,after",
          formula: "i(t) = 6e^{-4t}\\text{ A}",
        },
        {
          say: "All the energy that the coil had stored turns into heat. For a capacitor it is half C times v squared.",
          cue: "example:coil,beside,after",
          formula:
            "w = \\tfrac12 Li^2 = 36\\text{ J} \\qquad w = \\tfrac12 Cv^2",
        },
        {
          say: "With nothing beside the coil, a very high voltage appears at the switch. That is how a spark plug works.",
          cue: "example:switch,coil",
          formula: "v = L\\dfrac{di}{dt}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "First the time before the switch. Draw the capacitor as a gap and the coil as a wire, and find the start value.",
          cue: "write:1",
        },
        {
          say: "Write that this value does not jump. That sentence earns a mark.",
          cue: "write:2",
        },
        {
          say: "Then the value after a long time, with the switch in its new position.",
          cue: "write:3",
        },
        {
          say: "For tau, switch the sources off, and find the resistance that the capacitor or the coil sees.",
          cue: "write:4",
        },
        {
          say: "Put start, end and tau into the one formula. Test it at time zero, and sketch it.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const r = rand.of([2, 5, 10]);
    const c = rand.of([2, 4, 20]);
    const first = rand.of([4, 6, 10]);
    const henry = rand.of([1, 2, 4]);
    const ohm = rand.of([5, 10, 20]);
    const start = rand.of([2, 4]);
    const end = rand.of([10, 12, 20]);
    const amps = rand.of([2, 3, 4]);
    const milli = rand.of([5, 10]);
    const micro = rand.of([2, 5]);
    const tau = (henry / ohm) * 1000;
    const later = end + (start - end) * Math.exp(-1);
    const show = (value: number, digits = 2) => Number(value.toFixed(digits));
    return [
      sort(
        rand,
        "A switch closes. What can jump, and what can’t?",
        {
          "Can’t jump": ["Voltage of a capacitor", "Current of a coil"],
          "Can jump": ["Current of a capacitor", "Voltage of a coil"],
        },
        "A jump of $v_C$ needs an infinite current, and a jump of $i_L$ needs an infinite voltage. The other two are free.",
      ),
      number(
        `A capacitor of ${c} µF fills through ${r} kΩ. How long is the time constant, in ms?`,
        r * c,
        "ms",
        `$\\tau = RC = ${r}$ kΩ $\\times ${c}$ µF $= ${r * c}$ ms. Kilo times micro is milli.`,
      ),
      order(
        rand,
        "A switch opens at $t = 0$. How do you find $i_L(t)$?",
        [
          "Draw the old circuit with the coil as a wire",
          "Take over the current, because it doesn’t jump",
          "Draw the new circuit, and find the end value and $\\tau$",
          "Put the three values into the formula",
        ],
        "Three numbers are enough: start, end and time constant.",
      ),
      number(
        `A coil of ${henry} H carries ${first} A. It empties through ${ohm} Ω. How big is the current after ${2 * tau} ms?`,
        first * Math.exp(-2),
        "A",
        `$\\tau = ${henry}/${ohm}$ s $= ${tau}$ ms, so this is $2\\tau$. $${first}e^{-2} = ${show(first * Math.exp(-2))}$ A.`,
      ),
      number(
        `A source of $${start}u(-t) + ${end}u(t)$ V feeds a resistor and a capacitor in series. So it jumps from ${start} V to ${end} V at $t = 0$. How high is the voltage of the capacitor after one time constant?`,
        later,
        "V",
        `$${end} + (${start} - ${end})e^{-1} = ${show(later)}$ V. So 63% of the way from ${start} to ${end} is done.`,
      ),
      number(
        `A coil of ${milli} mH carries ${amps} A. A switch stops the current in ${micro} µs. How high is the voltage at the gap, in kV?`,
        (milli * amps) / micro,
        "kV",
        `$v = L\\,\\Delta i/\\Delta t = ${milli}$ mH $\\times ${amps}$ A $/ ${micro}$ µs $= ${(milli * amps) / micro}$ kV.`,
      ),
      number(
        `A capacitor of ${c} µF is charged to ${end} V. How much energy does it hold, in mJ?`,
        (c * end * end) / 2000,
        "mJ",
        `$w = \\frac12Cv^2 = \\frac12 \\times ${c}$ µF $\\times (${end}$ V$)^2 = ${show((c * end * end) / 2000, 3)}$ mJ.`,
      ),
    ];
  },
  written: [
    (rand) => {
      const first = rand.of([3, 6]);
      const amps = rand.of([2, 4, 5]);
      const second = rand.of([5, 10, 20]);
      const henry = rand.of([1, 2, 4]);
      const volts = first * amps;
      const rate = second / henry;
      return {
        ask: "The switch in the circuit was closed for a long time. It opens at $t = 0$. Find the time constant and $i(t)$ for $t > 0$. Sketch it.",
        guide: [
          [
            1,
            `Before: the coil is a wire, and ${second} Ω gets no current. $i(0^-) = ${volts}/${first} = ${amps}$ A`,
          ],
          [1, `The current of a coil can’t jump: $i(0^+) = ${amps}$ A`],
          [
            1,
            `After: only ${second} Ω is left. $\\tau = ${henry}/${second} = ${1 / rate}$ s, and $i(\\infty) = 0$`,
          ],
          [1, `$i(t) = ${amps}e^{-${rate}t}$ A`],
          [
            1,
            `Sketch: from ${amps} A down to 37% at $\\tau$, almost 0 at $5\\tau$`,
          ],
        ],
        figure: {
          label: `A battery of ${volts} volts, ${first} ohm and a switch feed a coil of ${henry} henry, with ${second} ohm beside it.`,
          draw: coilCircuit([
            `${volts} V`,
            `${first} Ω`,
            `${second} Ω`,
            `${henry} H`,
          ]),
        },
      };
    },
    () => ({
      ask: "A capacitor $C$ is charged to $V_0$, and is then connected to a resistor $R$. Prove that $v(t) = V_0e^{-t/RC}$. Why is this called a transient response?",
      guide: [
        [1, "KCL at the upper node: $C\\,dv/dt + v/R = 0$"],
        [1, "Separated: $dv/v = -dt/RC$"],
        [
          2,
          "Integrated from $V_0$ to $v$, and from 0 to $t$: $\\ln(v/V_0) = -t/RC$, so $v = V_0e^{-t/RC}$",
        ],
        [
          1,
          "It comes only from the stored energy, and it dies out: after $5RC$ less than 1% is left",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "eb123aa6-d9c9-4b88-8031-34f4f9a55ca5",
      "a9eaee4e-6c33-428f-b8b1-f424ed37c28c",
      "66012272-1dbf-4ba5-bd29-ce03d77439e9",
    ],
    final: [
      "fdb579eb-467e-4536-baac-f6c6ebf9b893",
      "01e73190-e55c-4107-ae9b-99d8d1647918",
      "287a2a12-4dec-4377-bb35-1bfc5078ea24",
      "508e78ce-c4a9-449a-bf87-9504a36c7659",
      "68e61c03-69cc-4188-a89a-d1920f0edf85",
      "2983056e-0e7a-4998-a01d-3e4025bf2b48",
    ],
  },
};
export default lesson;
