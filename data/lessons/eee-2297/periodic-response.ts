import {
  arrow,
  box,
  dot,
  graph,
  line,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { adder, axes, condenser, type Frame } from "./parts";

const P = Math.PI;

/** A source, a resistor and a capacitor whose voltage is the output. */
const lowPass = [
  source(90, 100, 230, "v_s", { down: true, part: "in" }),
  resistor(90, 100, 290, "R", { part: "ohm" }),
  dot(380, 100),
  dot(380, 330),
  condenser(380, 100, 230, "C", { part: "cap" }),
  line(380, 100, 540, 100, { part: "out" }),
  line(90, 330, 380, 330),
  line(380, 330, 540, 330, { part: "out" }),
  dot(545, 100, { part: "out" }),
  dot(545, 330, { part: "out" }),
  text(545, 215, "v_o", { part: "out", tone: "action" }),
];

const waveFrame = (left: number): Frame => ({
  at: [left, 110, 200, 180],
  x: [0, 4 * P],
  y: [-1.2, 1.2],
});

/** The square wave of a source, and the same wave behind the RC circuit. */
const tau = 0.12;
const rounded = (t: number) => {
  const at = ((t % 1) + 1) % 1;
  const edge = (1 - Math.exp(-0.5 / tau)) / (1 + Math.exp(-0.5 / tau));
  return at < 0.5
    ? 1 - (1 + edge) * Math.exp(-at / tau)
    : -1 + (1 + edge) * Math.exp(-(at - 0.5) / tau);
};
const squareFrame: Frame = {
  at: [50, 60, 580, 280],
  x: [0, 2.2],
  y: [-1.5, 1.5],
  xName: "t",
};

const lesson: Lesson = {
  id: "periodic-response",
  course: "EEE 2297",
  title: "Periodic inputs: one harmonic at a time",
  topics: ["System response", "Frequency response of LTI systems"],
  asked:
    "In six of the nine finals, for 2 to 6 marks a part, but in no class test so far. A sum of waves goes into a circuit, and you find the output or the power.",
  recap: "write",
  stages: {
    single: {
      label:
        "A sine goes into a system. A sine of the same frequency comes out. It is smaller and comes later.",
      draw: [
        graph({
          ...waveFrame(20),
          curves: [{ f: Math.sin, part: "in" }],
        }),
        text(120, 60, "in", { part: "in" }),
        arrow(245, 200, 276, 200),
        box(280, 145, 110, 110, "H(ω)"),
        arrow(394, 200, 425, 200),
        graph({
          ...waveFrame(440),
          curves: [
            {
              f: (t) => 0.6 * Math.sin(t - 0.9),
              part: "out",
              tone: "action",
            },
          ],
        }),
        text(540, 60, "out", { part: "out" }),
      ],
    },
    circuit: {
      label:
        "A source, a resistor R and a capacitor C in a loop. The output is the voltage of the capacitor.",
      draw: lowPass,
    },
    size: {
      label:
        "The size of H against the frequency. It is one at zero, 0.71 at the frequency one over RC, and gets smaller and smaller.",
      draw: [
        graph({
          at: [80, 60, 530, 260],
          x: [0, 6],
          y: [0, 1.15],
          xName: "ω",
          yName: "|H|",
          xMarks: [[1, "1/RC"]],
          yMarks: [[1, "1"]],
          curves: [
            {
              f: (w) => 1 / Math.sqrt(1 + w * w),
              part: "curve",
              tone: "action",
            },
          ],
        }),
        line(168, 320, 168, 160, { part: "corner", dashed: true }),
        line(80, 160, 168, 160, { part: "corner", dashed: true }),
        text(190, 150, "0.71", { part: "corner", at: "start" }),
        text(450, 235, "high ω: small", { part: "curve" }),
      ],
    },
    lanes: {
      label:
        "The input is split into a steady part, a first and a third harmonic. Each goes through the system on its own lane, and then they are added.",
      draw: [
        ...(
          [
            [70, "steady", "H(0)", "zero"],
            [200, "n = 1", "H(ω_0)", "one"],
            [330, "n = 3", "H(3ω_0)", "three"],
          ] as [number, string, string, string][]
        ).map(([y, name, h, part]) => [
          text(75, y, name, { part }),
          arrow(135, y, 206, y, { part }),
          box(210, y - 40, 170, 80, h, { part }),
          line(380, y, 490, y, { part }),
        ]),
        line(490, 70, 490, 170, { part: "zero sum" }),
        line(490, 230, 490, 330, { part: "three sum" }),
        line(380, 200, 465, 200, { part: "one sum" }),
        adder(490, 200, { part: "sum" }),
        arrow(516, 200, 580, 200, { part: "sum", tone: "action" }),
        text(625, 200, "v_o", { part: "sum", tone: "action" }),
      ],
    },
    table: {
      head: ["ω", "In", "$H$", "Out"],
      rows: [
        ["0", "3", "1", "3"],
        ["2", "10", "$0.71\\angle{-45°}$", "$7.1\\angle{-45°}$"],
        ["6", "2", "$0.32\\angle{-72°}$", "$0.63\\angle{-72°}$"],
      ],
    },
    shapes: {
      label:
        "A square wave goes in, dashed. Behind the circuit its corners are round, because the high harmonics are missing.",
      draw: [
        axes(squareFrame),
        graph({
          ...squareFrame,
          xName: undefined,
          curves: [
            {
              f: (t) => (t % 1 < 0.5 ? 1 : -1),
              dashed: true,
              part: "in",
            },
            { f: rounded, part: "out", tone: "action" },
          ],
        }),
        text(120, 45, "in", { part: "in" }),
        text(350, 255, "out", { part: "out", tone: "action" }),
      ],
    },
    power: {
      head: ["ω", "$V$", "$I$", "Angle", "Power"],
      rows: [
        ["0", "2 V", "3 A", "", "6 W"],
        ["$\\omega_0$", "10 V", "4 A", "60°", "10 W"],
        ["$3\\omega_0$", "4 V", "1 A", "0°", "2 W"],
        ["all", "", "", "", "18 W"],
      ],
    },
    write: {
      steps: [
        "Find $H(j\\omega)$ with $j\\omega L$ and $1/j\\omega C$",
        "Steady part: $\\omega = 0$",
        "Each harmonic: put in $n\\omega_0$. Sizes times, angles plus",
        "Add the outputs as functions of time",
        "$P = V_0I_0 + \\frac12\\sum V_nI_n\\cos\\theta_n$",
      ],
    },
  },
  scenes: [
    {
      id: "single",
      title: "One wave in, one wave out",
      lines: [
        {
          say: "Send one sine into a linear, time invariant system. After a short while, a sine of the same frequency comes out.",
          cue: "single:in,out",
        },
        {
          say: "Only two things can change: its size and its phase. The frequency response H tells you both, for every frequency.",
          cue: "single:out",
          formula: "H(j\\omega) = |H|\\angle\\phi",
        },
        {
          say: "Take this circuit. With impedances it is a simple voltage divider.",
          cue: "circuit:ohm,cap,out",
          formula:
            "H = \\dfrac{1/j\\omega C}{R + 1/j\\omega C} = \\dfrac{1}{1 + j\\omega RC}",
        },
        {
          say: "Slow waves pass. Fast waves get small, because the capacitor is almost a short circuit for them. It is a low pass filter.",
          cue: "size:curve,corner",
          formula: "|H| = \\dfrac{1}{\\sqrt{1 + (\\omega RC)^2}}",
        },
      ],
      stop: {
        question:
          "A 50 Hz sine goes into an LTI circuit. Which frequency comes out in the steady state?",
        choices: [
          "50 Hz and its harmonics",
          "Less than 50 Hz",
          "Only 50 Hz",
          "It depends on $R$ and $C$",
        ],
        answer: 2,
        because:
          "A linear, time invariant system changes only size and phase. New frequencies come from nonlinear parts.",
      },
    },
    {
      id: "many",
      title: "Many waves at once",
      lines: [
        {
          say: "A periodic input is a sum of such waves. The system is linear, so every wave goes through alone.",
          cue: "lanes",
        },
        {
          say: "Start with the steady part. Its frequency is zero. So a capacitor is a gap, and a coil is a wire.",
          cue: "lanes:zero",
          formula: "H(0) = 1",
        },
        {
          say: "Then the first harmonic. Multiply its size by the size of H, and add the angle of H to its phase.",
          cue: "lanes:one",
          formula: "V_o = V_s \\cdot H(j\\omega_0)",
        },
        {
          say: "For the third harmonic, H has a new value, because the frequency is three times as high.",
          cue: "lanes:three",
          formula: "V_o = V_s \\cdot H(j3\\omega_0)",
        },
        {
          say: "Last, add the outputs as functions of time. Never add the phasors, because their frequencies differ.",
          cue: "lanes:sum",
        },
      ],
    },
    {
      id: "example",
      title: "With numbers",
      lines: [
        {
          say: "Here R C is half a second. The input has a steady part, and waves at two and at six.",
          text: "Here $RC$ = 0.5 s. The input has a steady part, and waves at $\\omega$ = 2 and 6.",
          cue: "circuit:in",
          formula: "v_s = 3 + 10\\sin 2t + 2\\sin 6t",
        },
        {
          say: "At two, H is one over one plus j. That is size zero point seven one, and minus forty five degrees.",
          text: "At $\\omega$ = 2, $H = 1/(1 + j)$. That is size 0.71, and minus 45 degrees.",
          cue: "table:2",
          formula: "H(j2) = \\dfrac{1}{1 + j1}",
        },
        {
          say: "At six it is one over one plus three j. The wave gets much smaller, and comes later.",
          text: "At $\\omega$ = 6, $H = 1/(1 + j3)$. The wave gets much smaller, and comes later.",
          cue: "table:3",
          formula: "H(j6) = \\dfrac{1}{1 + j3}",
        },
        {
          say: "Now write the sum. This table is most of your answer in the exam.",
          cue: "table",
          formula:
            "\\begin{gathered}v_o = 3 + 7.1\\sin(2t - 45°)\\\\ + 0.63\\sin(6t - 72°)\\end{gathered}",
        },
        {
          say: "You can see it in the shape too. When the high harmonics get small, the corners get round.",
          cue: "shapes:in,out",
        },
      ],
      stop: {
        question:
          "A signal has an average and harmonics at 1, 2, 3 and 4 kHz. It goes through an ideal low pass filter up to 2.5 kHz. What comes out?",
        choices: [
          "The average, 1 kHz and 2 kHz",
          "Only 1 kHz and 2 kHz",
          "Everything, but smaller",
          "Only the average",
        ],
        answer: 0,
        because:
          "An ideal filter leaves everything below its limit as it is, also the average at 0 Hz, and stops all the rest.",
      },
    },
    {
      id: "power",
      title: "Average power",
      lines: [
        {
          say: "Only waves of the same frequency make average power together. All mixed products average to zero.",
          cue: "power:1",
        },
        {
          say: "So take voltage times current for the steady part. For each harmonic take half the product, and the cosine of the angle between.",
          cue: "power",
          formula:
            "P = V_0I_0 + \\tfrac12\\textstyle\\sum V_nI_n\\cos\\theta_n",
        },
        {
          say: "The RMS value adds the squares in the same way.",
          cue: "power",
          formula: "V_{rms} = \\sqrt{V_0^2 + \\tfrac12\\textstyle\\sum V_n^2}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "First find H of the circuit, with j omega still in it.",
          text: "First find $H$ of the circuit, with $j\\omega$ still in it.",
          cue: "write:1",
        },
        {
          say: "Then the steady part, with omega zero. Many students forget it.",
          text: "Then the steady part, with $\\omega = 0$. Many students forget it.",
          cue: "write:2",
        },
        {
          say: "Then a table with one row for each harmonic. Sizes are multiplied, angles are added.",
          cue: "write:3",
        },
        {
          say: "Write the output as a sum in time. If the input is a square or a sawtooth, find its Fourier series first.",
          cue: "write:4",
        },
        {
          say: "For power, take the angle between voltage and current of the same harmonic.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const rc = rand.of([0.1, 0.2, 0.5]);
    const times = rand.of([1, 2, 3]);
    const w = times / rc;
    const size = 1 / Math.sqrt(1 + times * times);
    const angle = (-Math.atan(times) * 180) / Math.PI;
    const peak = rand.of([10, 20]);
    const steady = rand.of([3, 4, 6]);
    const first = rand.of([4, 6, 8]);
    const v0 = rand.of([2, 5]);
    const i0 = rand.of([2, 3]);
    const v1 = rand.of([10, 20]);
    const i1 = rand.of([2, 4]);
    return [
      number(
        `An RC low pass filter has $RC$ = ${rc} s. How big is $|H|$ at $\\omega$ = ${w} rad/s? Give two decimals.`,
        size,
        "",
        `$\\omega RC = ${times}$, so $|H| = 1/\\sqrt{1 + ${times * times}} = ${size.toFixed(2)}$.`,
      ),
      number(
        `The input is $${peak}\\sin ${w}t$ V, and $RC$ = ${rc} s. By how many degrees is the output shifted? Give the sign too.`,
        angle,
        "°",
        `$H = 1/(1 + j${times})$. Its angle is $-\\tan^{-1}${times} = ${angle.toFixed(0)}$ degrees. The output comes later.`,
      ),
      sort(
        rand,
        "What does an LTI system change in a sine, and what not?",
        {
          Changes: ["Its size", "Its phase"],
          "Stays the same": ["Its frequency", "Its sine shape"],
        },
        "This is why sines are used: every other shape comes out bent, but a sine stays a sine.",
      ),
      order(
        rand,
        "A square wave goes into a circuit. How do you find the output?",
        [
          "Find the Fourier series of the input",
          "Put the $n\\omega_0$ of each harmonic into $H(j\\omega)$",
          "Multiply sizes and add angles",
          "Add all outputs as functions of time",
        ],
        "The series breaks the hard question into many easy ones, and superposition puts the answers together.",
      ),
      number(
        `A voltage is $${steady} + ${first}\\cos t$ V. How big is its RMS value? Give two decimals.`,
        Math.sqrt(steady * steady + (first * first) / 2),
        "V",
        `$\\sqrt{${steady}^2 + ${first}^2/2} = \\sqrt{${steady * steady + (first * first) / 2}} = ${Math.sqrt(steady * steady + (first * first) / 2).toFixed(2)}$ V.`,
      ),
      number(
        `$v = ${v0} + ${v1}\\cos 2t$ V and $i = ${i0} + ${i1}\\cos(2t - 60°)$ A. How big is the average power?`,
        v0 * i0 + (v1 * i1) / 4,
        "W",
        `Steady: $${v0} \\times ${i0} = ${v0 * i0}$ W. Harmonic: $\\frac12 \\times ${v1} \\times ${i1} \\times \\cos 60° = ${(v1 * i1) / 4}$ W. Together ${v0 * i0 + (v1 * i1) / 4} W.`,
      ),
      choice(
        rand,
        "Why don’t you add the phasors of different harmonics?",
        [
          "They turn at different speeds",
          "They have different units",
          "Phasors can never be added",
          "The system is not linear",
        ],
        "The angle between two harmonics changes all the time. Only their functions of time can be added.",
      ),
    ];
  },
  written: [
    (rand) => {
      const steady = rand.of([2, 5]);
      const first = rand.of([10, 20]);
      const third = rand.of([3, 5]);
      const rc = 1;
      const h = (w: number) => 1 / Math.sqrt(1 + (w * rc) ** 2);
      const a = (w: number) => (Math.atan(w * rc) * 180) / Math.PI;
      return {
        ask: `In the circuit, $R$ = 1 Ω and $C$ = 1 F. The input is $v_s = ${steady} + ${first}\\cos t + ${third}\\cos 3t$ V. Find the steady state output $v_o(t)$.`,
        guide: [
          [
            1,
            "$H(j\\omega) = \\dfrac{1/j\\omega C}{R + 1/j\\omega C} = \\dfrac{1}{1 + j\\omega}$",
          ],
          [1, `$\\omega = 0$: $H = 1$, so the steady part stays ${steady} V`],
          [
            1,
            `$\\omega = 1$: $H = ${h(1).toFixed(3)}\\angle{-${a(1).toFixed(0)}°}$, so ${(first * h(1)).toFixed(2)} V`,
          ],
          [
            1,
            `$\\omega = 3$: $H = ${h(3).toFixed(3)}\\angle{-${a(3).toFixed(1)}°}$, so ${(third * h(3)).toFixed(2)} V`,
          ],
          [
            1,
            `$v_o = ${steady} + ${(first * h(1)).toFixed(2)}\\cos(t - ${a(1).toFixed(0)}°) + ${(third * h(3)).toFixed(2)}\\cos(3t - ${a(3).toFixed(1)}°)$ V`,
          ],
        ],
        figure: {
          label:
            "A source, a resistor R and a capacitor C in a loop. The output is the voltage of the capacitor.",
          draw: lowPass,
        },
      };
    },
    () => ({
      ask: "Define the frequency response of a circuit. Why is it important in the study of signals and systems?",
      guide: [
        [
          2,
          "$H(j\\omega)$ is output phasor over input phasor in the steady state. $|H|$ is the gain and its angle is the phase shift, both as functions of $\\omega$",
        ],
        [
          1,
          "Every signal is a sum of waves, so $H$ gives the output for any input: $Y = HX$",
        ],
        [
          1,
          "It shows what a circuit does as a filter: which frequencies pass, the bandwidth, and distortion",
        ],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "304fb8ef-14d5-4428-8859-884a3865335b",
      "e588fd4f-2975-47f7-8adb-bbebc53e0016",
      "6acb1af8-30cc-4145-894d-e8a958d56e85",
      "735a7464-071b-4060-9d3c-3ab40bb51da8",
      "76287196-978d-4061-ba19-06918c51d39c",
      "a74952ac-40cd-481d-a19e-99734eb45e97",
    ],
  },
};
export default lesson;
