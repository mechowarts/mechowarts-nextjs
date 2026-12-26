import {
  arrow,
  chain,
  circle,
  dot,
  graph,
  line,
  path,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

/** A target with shots on it, given from its centre. */
const target = (x: number, name: string, shots: [number, number][]) => [
  [90, 55, 20].map((r) => circle(x, 160, r, [], { part: name, tone: "soft" })),
  shots.map(([a, b]) => dot(x + a, 160 + b, { part: name, tone: "action" })),
  text(x, 290, name, { part: name }),
];

const lesson: Lesson = {
  id: "measurement-errors",
  course: "MTE 2205",
  title: "Errors and uncertainty",
  topics: ["Errors in measurement and its eliminations"],
  asked:
    "In eight of the nine finals we have, for 2 to 6 marks a part. Class tests give it up to 10 marks. The uncertainty of a calculated result comes back most.",
  recap: "write",
  stages: {
    targets: {
      label:
        "Three targets. On the first the shots lie together but beside the centre. On the second they are spread around the centre. On the third they lie together in the centre.",
      draw: [
        target(110, "precise", [
          [40, -52],
          [50, -44],
          [38, -38],
          [52, -58],
          [46, -34],
        ]),
        target(340, "accurate", [
          [-48, 12],
          [36, -38],
          [10, 50],
          [-22, -44],
          [44, 22],
        ]),
        target(570, "both", [
          [-6, 4],
          [8, -6],
          [2, 10],
          [-8, -8],
          [12, 6],
        ]),
      ],
    },
    words: {
      points: [
        "Accuracy: close to the true value",
        "Precision: readings agree",
        "Resolution: smallest change you can read",
        "Sensitivity: output for each unit of input",
      ],
    },
    kinds: {
      head: ["Error", "Comes from", "Cure"],
      rows: [
        ["Gross", "a human mistake", "care, read again"],
        ["Systematic", "instrument, place, habit", "calibrate"],
        ["Random", "many small causes", "average"],
      ],
    },
    bias: {
      label:
        "Reading against true value. The line of the instrument runs above the ideal line by the same amount everywhere. That amount is the bias.",
      draw: [
        graph({
          at: [90, 50, 500, 300],
          x: [0, 10],
          y: [0, 10],
          xName: "true value",
          yName: "reading",
          curves: [
            { f: (x) => 0.75 * x, part: "ideal", dashed: true },
            { f: (x) => 0.75 * x + 2, part: "bias", tone: "action", to: 9.6 },
          ],
        }),
        arrow(390, 215, 390, 161, { part: "bias" }),
        text(374, 130, "bias", { part: "bias", tone: "action", at: "end" }),
        text(560, 220, "ideal", { part: "ideal" }),
      ],
    },
    trace: {
      label:
        "Your meter is calibrated against a working standard, that one against the national standard, and that one against the SI unit.",
      draw: [
        chain([
          ["Your", "meter"],
          ["Working", "standard"],
          ["National", "standard"],
          ["SI", "unit"],
        ]),
        text(340, 310, "each is checked by the next"),
      ],
    },
    band: {
      label:
        "A line of values. The true value lies a little beside the reading, and the gap is the error. The uncertainty is a band around the reading.",
      draw: [
        line(50, 230, 630, 230),
        path("M300 110V230", { part: "error", dashed: true }),
        path("M400 110V230"),
        text(270, 85, "true?", { part: "error" }),
        text(415, 85, "reading"),
        arrow(330, 170, 303, 170, { part: "error" }),
        arrow(370, 170, 397, 170, { part: "error" }),
        text(290, 170, "error", { part: "error", at: "end" }),
        path("M240 215v30M560 215v30", { part: "band", tone: "action" }),
        path("M240 230H560", { part: "band", tone: "action", moves: true }),
        text(400, 285, "\u00b1 uncertainty", { part: "band", tone: "action" }),
      ],
    },
    triangle: {
      label:
        "A right triangle. One short side comes from the first reading, the other from the second. The long side is the uncertainty of the result.",
      draw: [
        path("M130 320H470V120", { part: "legs" }),
        path("M448 320V298H470", { part: "legs", tone: "soft" }),
        line(130, 320, 470, 120, { part: "total", tone: "action" }),
        text(300, 352, "from reading 1", { part: "legs" }),
        text(488, 220, "from 2", { part: "legs", at: "start" }),
        text(270, 195, "result", { part: "total", tone: "action", at: "end" }),
      ],
    },
    circuit: {
      label:
        "A source feeds a resistor R. An ammeter sits in the wire, and a voltmeter lies across the resistor.",
      draw: [
        source(100, 70, 270, "", { down: true }),
        line(100, 70, 222, 70),
        circle(262, 70, 40, "I", { part: "I", tone: "action" }),
        line(302, 70, 590, 70),
        line(100, 340, 590, 340),
        resistor(420, 70, 270, "R", { down: true, other: true, part: "R" }),
        line(590, 70, 590, 165),
        circle(590, 205, 40, "E", { part: "E", tone: "action" }),
        line(590, 245, 590, 340),
      ],
    },
    write: {
      steps: [
        "Accurate: near the truth. Precise: near each other",
        "Gross: care. Systematic: calibrate. Random: average",
        "Uncertainty: the range of the truth",
        "Value first, then $\\frac{\\partial R}{\\partial x} w_x$ for each reading",
        "Root of the sum of their squares",
        "Write $R \\pm w_R$ with its unit",
      ],
    },
  },
  scenes: [
    {
      id: "words",
      title: "Close or steady",
      lines: [
        {
          say: "Shots that lie close together are precise, even when all of them miss the centre.",
          cue: "targets:precise",
        },
        {
          say: "Shots spread around the centre are accurate on average. A good instrument is accurate and precise.",
          cue: "targets:accurate,both",
        },
        {
          say: "Two more words. Resolution is the smallest change you can read. Sensitivity is how much the output moves for each unit of input.",
          cue: "words",
        },
        {
          say: "Accuracy is often a percent of the full scale. Then the error is the same everywhere, and a small reading suffers most.",
          cue: "words:1",
          formula: "\\pm 1\\% \\text{ of } 200\\,\\Omega = \\pm 2\\,\\Omega",
        },
      ],
    },
    {
      id: "kinds",
      title: "Three kinds of error",
      lines: [
        {
          say: "An error is the difference between the reading and the true value. A gross error is a human mistake. Take care, and read again.",
          cue: "kinds:1",
        },
        {
          say: "A systematic error, also called bias, pushes every reading the same way. So an average can't remove it.",
          cue: "bias:bias",
        },
        {
          say: "Calibration can. You compare the instrument with a better standard, and correct the difference.",
          cue: "bias:ideal,bias",
        },
        {
          say: "That standard was checked against a better one, all the way up. This unbroken chain is called traceability.",
          cue: "trace",
        },
        {
          say: "Random errors jump both ways, from many small causes. Take many readings and average them.",
          cue: "kinds:3",
        },
      ],
      stop: {
        question:
          "A thermometer shows 2 °C too much, every time. What removes this error?",
        choices: [
          "The average of 50 readings",
          "Calibration with a standard",
          "A display with more digits",
          "A second person who reads it",
        ],
        answer: 1,
        because:
          "It is a bias. All 50 readings are 2 °C too high, so their average is 2 °C too high as well.",
      },
    },
    {
      id: "band",
      title: "Uncertainty",
      lines: [
        {
          say: "You never know the true value, so you never know the error exactly.",
          cue: "band:error",
        },
        {
          say: "But you can give a range around your reading, where the true value probably lies. That is the uncertainty.",
          cue: "band:band",
        },
        {
          say: "Often a result is worked out from several readings. Each one brings its own uncertainty, called w.",
          cue: "triangle:legs",
        },
        {
          say: "They are seldom all at their worst at the same time. So we don't add them. We add their squares, and take the root.",
          cue: "triangle:total,legs",
          formula:
            "w_R = \\sqrt{\\left(\\tfrac{\\partial R}{\\partial x_1}w_1\\right)^2 + \\left(\\tfrac{\\partial R}{\\partial x_2}w_2\\right)^2}",
        },
        {
          say: "The derivative says how strongly a reading acts on the result.",
          cue: "triangle:legs",
        },
      ],
    },
    {
      id: "power",
      title: "Two ways to find a power",
      lines: [
        {
          say: "If the result is only a product, work in percent. The power of each quantity goes in front of its percent.",
          cue: "circuit:E,R",
          formula:
            "\\dfrac{w_P}{P} = \\sqrt{\\left(2\\dfrac{w_E}{E}\\right)^2 + \\left(\\dfrac{w_R}{R}\\right)^2}",
        },
        {
          say: "Let every reading be good to one percent. From E squared over R, the power is uncertain by two point two percent.",
          text: "Let every reading be good to 1%. From $E^2/R$, the power is uncertain by 2.2%.",
          cue: "circuit:E,R",
          formula: "\\sqrt{(2 \\times 1)^2 + 1^2} = 2.24\\%",
        },
        {
          say: "From E times I it is only one point four percent. So the second way is better, because nothing is squared.",
          text: "From $EI$ it is only 1.4%. So the second way is better, because nothing is squared.",
          cue: "circuit:E,I",
          formula: "\\sqrt{1^2 + 1^2} = 1.41\\%",
        },
      ],
      stop: {
        question:
          "$P = EI$. $E$ is known to 3% and $I$ to 4%. How uncertain is $P$?",
        choices: ["7%", "5%", "3.5%", "12%"],
        answer: 1,
        because:
          "$\\sqrt{3^2 + 4^2} = 5$. Adding them to 7% would mean that both are at their worst at the same moment.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For a definition, use the target. Accurate is near the truth, precise is near each other.",
          cue: "write:1",
        },
        {
          say: "For the errors, write the cause and the cure of each kind.",
          cue: "write:2",
        },
        {
          say: "For uncertainty, first work out the value. Then find each derivative, and multiply it by its uncertainty.",
          cue: "write:4",
          formula: "\\dfrac{\\partial R}{\\partial x}\\,w_x",
        },
        {
          say: "Square, add, take the root, and give the result as a value, plus or minus.",
          cue: "write:6",
          formula:
            "w_R = \\sqrt{\\left(\\tfrac{\\partial R}{\\partial x_1}w_1\\right)^2 + \\left(\\tfrac{\\partial R}{\\partial x_2}w_2\\right)^2}",
        },
      ],
    },
  ],
  practice: (rand) => {
    const full = rand.of([200, 500, 1000]);
    const percent = rand.of([0.5, 1]);
    const reading = full * rand.of([0.1, 0.2, 0.25]);
    const off = (full * percent) / 100;
    const [w1, w2, w] = rand.of([
      [0.3, 0.4, 0.5],
      [0.6, 0.8, 1],
      [0.5, 1.2, 1.3],
      [0.9, 1.2, 1.5],
    ]);
    const [e, r] = rand.of([
      [1, 1],
      [1.5, 4],
      [2, 3],
      [0.5, 2],
    ]);
    const total = Math.sqrt(4 * e * e + r * r);
    const bits = rand.of([8, 10]);
    const span = rand.of([20, 40, 100]);
    return [
      choice(
        rand,
        "A mass of 50.0 g is weighed four times: 47.1, 47.2, 47.1 and 47.2 g. How good is the scale?",
        [
          "Precise, but not accurate",
          "Accurate, but not precise",
          "Both accurate and precise",
          "It has only random errors",
        ],
        "The readings agree within 0.1 g, so it is precise. But all are about 3 g too low, which is a bias.",
      ),
      number(
        `An ohmmeter measures up to ${full} Ω with an accuracy of ±${percent}% of full scale. It shows ${reading} Ω. How big can the error be, in percent of this reading?`,
        (100 * off) / reading,
        "%",
        `The error is ${percent}% of ${full} Ω, which is ${off} Ω. Compared with ${reading} Ω this is $${off}/${reading} = ${Number(((100 * off) / reading).toFixed(2))}$%.`,
      ),
      sort(
        rand,
        "What kind of error is it?",
        {
          Gross: ["12.5 is written down as 15.2"],
          Systematic: [
            "The pointer does not rest at zero",
            "A steel ruler is used on a hot day",
          ],
          Random: [
            "The last digit jumps up and down",
            "Small gusts of wind move a balance",
          ],
        },
        "Bias pushes every reading the same way. Random errors go both ways. A gross error is a mistake of a person.",
      ),
      number(
        `Two resistors in series are known to ±${w1} Ω and ±${w2} Ω. What is the uncertainty of the sum?`,
        w,
        "Ω",
        `For a sum both derivatives are 1, so $\\sqrt{${w1}^2 + ${w2}^2} = ${w}$ Ω.`,
      ),
      number(
        `A power is found from $P = E^2/R$. $E$ is known to ${e}% and $R$ to ${r}%. How uncertain is $P$? Give two digits after the point.`,
        total,
        "%",
        `$E$ is squared, so it counts twice: $\\sqrt{(2 \\times ${e})^2 + ${r}^2} = ${total.toFixed(2)}$%.`,
      ),
      order(
        rand,
        "Put the steps to the uncertainty of a result in order.",
        [
          "Work out the value from the formula",
          "Find the derivative for each reading",
          "Multiply each one by its uncertainty",
          "Square the products and add them",
          "Take the root",
        ],
        "Every term has to be in the unit of the result before it is squared. That is what the multiplication does.",
      ),
      number(
        `A digital thermometer covers a range of ${span} °C, and its converter has ${bits} bits. What is its resolution? Answer in °C with three digits.`,
        span / 2 ** bits,
        "°C",
        `${bits} bits give $2^{${bits}} = ${2 ** bits}$ codes, so one step is $${span}/${2 ** bits} = ${Number((span / 2 ** bits).toFixed(4))}$ °C.`,
      ),
    ];
  },
  written: [
    (rand) => {
      const t = rand.of([50, 80, 100]);
      const wr = rand.of([0.2, 0.3]);
      const wt = rand.of([1, 2]);
      const value = 100 * (1 + 0.0039 * t);
      const a = (1 + 0.0039 * t) * wr;
      const b = 100 * t * 0.000039;
      const c = 100 * 0.0039 * wt;
      const w = Math.hypot(a, b, c);
      const tidy = (one: number) => Number(one.toFixed(3));
      return {
        ask: `The resistance of a platinum sensor is $R = R_0(1 + \\alpha T)$, with $R_0 = 100\\ \\Omega \\pm ${wr}\\%$, $\\alpha = 0.0039\\ ^\\circ\\mathrm{C}^{-1} \\pm 1\\%$ and $T = ${t} \\pm ${wt}\\ ^\\circ\\mathrm{C}$. Find the resistance and its uncertainty.`,
        guide: [
          [1, `Value: $100(1 + 0.0039 \\times ${t}) = ${tidy(value)}$ Ω`],
          [
            1,
            `Derivatives: $\\partial R/\\partial R_0 = 1 + \\alpha T = ${tidy(1 + 0.0039 * t)}$, $\\partial R/\\partial\\alpha = R_0T = ${100 * t}$, $\\partial R/\\partial T = R_0\\alpha = 0.39$`,
          ],
          [
            1,
            `Times the uncertainties ${wr} Ω, 0.000039 and ${wt} °C: ${tidy(a)}, ${tidy(b)} and ${tidy(c)} Ω`,
          ],
          [
            1,
            `Root of the squares: $w_R = ${tidy(w)}$ Ω, so $R = ${value.toFixed(1)} \\pm ${w.toFixed(2)}$ Ω`,
          ],
        ],
      };
    },
    () => ({
      ask: "A thermometer shows 25.0 °C. Its error is one number, its uncertainty is a range. Explain both ideas with this reading. Then name three kinds of error, and a cure for each.",
      guide: [
        [
          1,
          "Error: reading minus true value, one number with a sign. It is never known exactly",
        ],
        [
          1,
          "Uncertainty: a range around the reading where the true value probably lies, such as ±0.5 °C",
        ],
        [1, "Gross: a wrong digit written down. Take care and repeat"],
        [1, "Systematic or bias: a zero that is off. Calibrate and correct"],
        [
          1,
          "Random: noise in the last digit. Take the average of many readings",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "2ee98776-b3e9-47bf-92fe-cb4c68e9768d",
      "5c939441-6d58-4995-9a8f-696f04d1bd41",
      "1a21186f-9b70-4216-a1f8-6a52b86fd32c",
    ],
    final: [
      "d2fa2004-3fde-4c6c-ba06-05270e36a665",
      "c5a05d0d-fff0-4dd5-8aae-54560d35150a",
      "c22e0f63-f0cd-4518-9d73-d9f48fcb40fd",
      "8a824796-5015-47bd-90df-38db4ef5b702",
      "b60fb002-227a-4efb-829d-e72893020fec",
      "dea05473-21d0-41a0-ad04-c8e478475aa4",
    ],
  },
};
export default lesson;
