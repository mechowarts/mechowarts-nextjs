import {
  arrow,
  coil,
  dot,
  graph,
  line,
  path,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { meter, tidy } from "./parts";

/** Everything brought over to the first side. */
const circuit = [
  source(50, 100, 240, "V_1", { down: true, part: "supply" }),
  line(50, 100, 300, 100, { part: "supply" }),
  line(50, 340, 610, 340, { part: "supply" }),
  resistor(165, 100, 240, "R_0", { down: true, part: "iron" }),
  coil(255, 100, 240, "X_0", { down: true, part: "mag" }),
  dot(165, 100, { part: "iron" }),
  dot(255, 100, { part: "mag" }),
  resistor(300, 100, 140, "R_{01}", { part: "copper" }),
  coil(440, 100, 130, "X_{01}", { part: "leak" }),
  line(570, 100, 610, 100, { part: "load" }),
  resistor(610, 100, 240, "", { down: true, part: "load" }),
  text(588, 220, "load", { part: "load", at: "end" }),
];

/** The circuit of the open or of the short circuit test, with its meters. */
const test = (short: boolean) => [
  source(50, 110, 200, "V", { down: true, part: "supply" }),
  line(50, 110, 134, 110, { part: "supply" }),
  meter(160, 110, "W", { part: "watt meters" }),
  line(186, 110, 244, 110, { part: "supply" }),
  meter(270, 110, "A", { part: "amp meters" }),
  line(296, 110, 450, 110, { part: "supply" }),
  line(50, 310, 450, 310, { part: "supply" }),
  line(360, 110, 360, 184, { part: "volt meters" }),
  meter(360, 210, "V", { part: "volt meters" }),
  line(360, 236, 360, 310, { part: "volt meters" }),
  coil(450, 110, 200, "", { down: true, part: "fed" }),
  path("M485 150V270M497 150V270"),
  coil(532, 110, 200, "", { down: true, part: "other" }),
  short
    ? path("M532 110H630V310H532", { part: "other", tone: "action" })
    : [
        line(532, 110, 620, 110, { part: "other" }),
        line(532, 310, 620, 310, { part: "other" }),
        dot(625, 110, { part: "other" }),
        dot(625, 310, { part: "other" }),
      ],
  text(420, 355, short ? "high side" : "low side", { part: "fed" }),
  text(590, 355, short ? "low side" : "high side", { part: "other" }),
  short
    ? text(530, 70, "shorted", { part: "other", tone: "action", at: "start" })
    : text(575, 70, "open", { part: "other" }),
  text(20, 40, short ? "a few percent of V" : "rated V", {
    part: "supply",
    tone: "action",
    at: "start",
  }),
];

/** The load voltage, the two drops and the supply voltage, all to one scale. */
const drops = [
  arrow(60, 250, 390, 250, { part: "load" }),
  text(280, 280, "V_2'", { part: "load" }),
  arrow(60, 250, 224, 365, { part: "current load" }),
  text(250, 378, "I", { part: "current load" }),
  arrow(390, 250, 447, 290, { part: "drops", tone: "action" }),
  text(398, 306, "I R_{01}", { part: "drops", tone: "action" }),
  arrow(447, 290, 522, 184, { part: "drops", tone: "action" }),
  text(506, 256, "I X_{01}", { part: "drops", tone: "action", at: "start" }),
  arrow(60, 250, 522, 184, { part: "first" }),
  text(554, 174, "V_1", { part: "first" }),
];

const lesson: Lesson = {
  id: "transformer-circuit",
  course: "EEE 2287",
  title: "Transformer: equivalent circuit, tests and efficiency",
  topics: ["Electro-magnetic principle and Transformers"],
  asked:
    "The open and short circuit tests came in six of the eight finals in the bank and in two class tests, for 4 to 10 marks: how they are done, what they show, or with numbers.",
  recap: "write",
  stages: {
    circuit: {
      label:
        "The equivalent circuit. R0 and X0 stand across the supply. R01 and X01 are in line with the load.",
      draw: circuit,
    },
    open: {
      label:
        "Open circuit test. The low voltage side gets its rated voltage through a wattmeter and an ammeter. The high voltage side is open.",
      draw: test(false),
    },
    short: {
      label:
        "Short circuit test. The high voltage side gets a small voltage through the meters. The low voltage side is shorted.",
      draw: test(true),
    },
    losses: {
      label:
        "Losses against load. The iron loss is a flat line. The copper loss grows with the square of the load. The efficiency is highest where they cross.",
      draw: [
        graph({
          at: [80, 50, 540, 300],
          x: [0, 1.2],
          y: [0, 10],
          xName: "load",
          curves: [
            { f: () => 3, part: "iron" },
            { f: (x) => 6 * x * x, part: "copper" },
            {
              f: (x) => (9.4 * x) / (x + 0.03 + 0.06 * x * x),
              part: "best",
              tone: "action",
            },
          ],
        }),
        text(150, 230, "iron loss", { part: "iron", at: "start" }),
        text(612, 308, "copper loss", { part: "copper", at: "end" }),
        text(330, 58, "efficiency", { part: "best", tone: "action" }),
        line(398, 90, 398, 350, { part: "best", dashed: true }),
        dot(398, 260, { part: "best" }),
      ],
    },
    drops: {
      label:
        "Phasors of a loaded transformer. The voltage of the load points to the right, and the current lags it. The drop over the resistance lies along the current, the drop over the reactance at a right angle to it. Together they reach the supply voltage.",
      draw: drops,
    },
    write: {
      head: ["", "Open", "Short"],
      rows: [
        ["Feed", "Low side", "High side"],
        ["Voltage", "Rated", "Very low"],
        ["Current", "Very low", "Rated"],
        ["Wattmeter", "$P_i$, iron", "$P_c$, copper"],
        ["Gives", "$R_0$, $X_0$", "$R_{01}$, $X_{01}$"],
      ],
    },
  },
  scenes: [
    {
      id: "circuit",
      title: "Every fault is one part",
      lines: [
        {
          say: "A real transformer has a few small faults. Each of them becomes one part of a circuit, and then you can calculate with it.",
          cue: "circuit",
        },
        {
          say: "The heat in the iron is a resistance across the supply. The coil beside it takes the current that makes the flux.",
          cue: "circuit:iron,mag",
          formula: "R_0 = \\dfrac{V_1}{I_w} \\qquad X_0 = \\dfrac{V_1}{I_\\mu}",
        },
        {
          say: "The copper has resistance, and some flux leaks past the other coil. These two parts sit in line with the load.",
          cue: "circuit:copper,leak",
          formula: "",
        },
        {
          say: "They hold both coils at once. To bring the second side over, divide it by the square of the turns ratio.",
          cue: "circuit:copper,leak",
          formula:
            "R_{01} = R_1 + \\dfrac{R_2}{K^2}, \\quad K = \\dfrac{N_2}{N_1}",
        },
      ],
    },
    {
      id: "open",
      title: "Open circuit test",
      lines: [
        {
          say: "Two tests find all of these parts. In the first one, a side stays open. Mostly it is the high voltage side.",
          cue: "open:other",
        },
        {
          say: "The low side gets its rated voltage. So the flux is full, but the current is tiny. The wattmeter reads only the iron loss.",
          cue: "open:supply,watt,fed",
          formula: "W_0 \\approx P_i",
        },
        {
          say: "Three meters are enough. They give the angle, then the two parts of the current, and then the two parts of the circuit.",
          cue: "open:meters",
          formula: "\\cos\\varphi_0 = \\dfrac{W_0}{V_1I_0}",
        },
      ],
    },
    {
      id: "short",
      title: "Short circuit test",
      lines: [
        {
          say: "In the second test, the low side is shorted. Now a few percent of the voltage already drives the rated current.",
          cue: "short:other,supply",
        },
        {
          say: "Little voltage means little flux, and almost no iron loss. So now the wattmeter reads the copper loss at full load.",
          cue: "short:watt",
          formula: "W_{sc} = I_{sc}^2R_{01}",
        },
        {
          say: "Voltage over current is the impedance. Take the resistance out of it, and the leakage reactance is left.",
          cue: "short:volt,amp",
          formula:
            "Z_{01} = \\dfrac{V_{sc}}{I_{sc}}, \\quad X_{01} = \\sqrt{Z_{01}^2 - R_{01}^2}",
        },
        {
          say: "Why short the low side? Then the meters sit on the high side. The rated current is smaller there, and easier to measure.",
          cue: "short:meters,fed",
          formula: "",
        },
      ],
      stop: {
        question:
          "Which test shows almost only the copper loss on its wattmeter?",
        choices: [
          "Open circuit, since no load current flows",
          "Short circuit, since the flux is tiny",
          "Open circuit, since the voltage is full",
          "Short circuit, since the current is tiny",
        ],
        answer: 1,
        because:
          "With a few percent of the voltage there is almost no flux, so almost no iron loss. The current is the rated one, so the copper gets hot as at full load.",
      },
    },
    {
      id: "use",
      title: "What the tests tell you",
      lines: [
        {
          say: "Now you can find the efficiency at any load. The iron loss is always there. The copper loss goes with the square of the load.",
          cue: "losses:iron,copper",
          formula:
            "\\eta = \\dfrac{xS\\cos\\varphi}{xS\\cos\\varphi + P_i + x^2P_c}",
        },
        {
          say: "The efficiency is highest where both losses are equal.",
          cue: "losses:best,iron,copper",
          formula: "x^2P_c = P_i",
        },
        {
          say: "Now the phasors, for a lagging load. Start with the voltage of the load. Add the drop over R along the current, and the drop over X at a right angle to it.",
          text: "Now the phasors, for a lagging load. Start with the voltage of the load. Add the drop over $R_{01}$ along the current, and the drop over $X_{01}$ at a right angle to it.",
          cue: "drops",
          formula: "\\vec V_1 = \\vec V_2' + \\vec I(R_{01} + jX_{01})",
        },
        {
          say: "With a load, the output voltage changes a little. The regulation says by how many percent. Use plus for a lagging load, and minus for a leading one.",
          cue: "drops:drops,first,load",
          formula:
            "\\dfrac{I(R_{01}\\cos\\varphi \\pm X_{01}\\sin\\varphi)}{V} \\times 100",
        },
        {
          say: "One loss comes from the volts, the other from the amps. Neither depends on the power factor. So the size is given in volt amps, never in watts.",
          text: "One loss comes from the volts, the other from the amps. Neither depends on the power factor. So the size is given in kVA, never in kW.",
          cue: "losses:iron,copper",
          formula: "",
        },
      ],
      stop: {
        question:
          "The iron loss is 100 W and the full load copper loss is 400 W. At which load is the efficiency highest?",
        choices: ["A quarter", "Half", "Full load", "Twice full load"],
        answer: 1,
        because:
          "$x^2 \\times 400 = 100$, so $x = 0.5$. At a quarter the copper loss would be only 25 W, because it goes with the square.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For each test, draw the circuit with its three meters. Say which side you feed.",
          cue: "write:1",
        },
        {
          say: "Then compare voltage and current. One test has the full voltage, the other the full current.",
          cue: "write:3",
        },
        {
          say: "That tells you what the wattmeter reads: the iron loss, or the copper loss at full load.",
          cue: "write:4",
        },
        {
          say: "Then find the parts of the circuit from the readings.",
          cue: "write:5",
          formula:
            "R_0 = \\dfrac{V^2}{W_0} \\qquad R_{01} = \\dfrac{W_{sc}}{I_{sc}^2}",
        },
        {
          say: "Last, use both losses for the efficiency. The parts of the short circuit test give the regulation.",
          cue: "write:5",
          formula: "\\eta = \\dfrac{\\text{out}}{\\text{out} + P_i + x^2P_c}",
        },
      ],
    },
  ],
  practice: (rand) => {
    const w0 = rand.of([80, 100, 125, 160]);
    const [r, x] = rand.of([
      [3, 4],
      [0.6, 0.8],
      [1.5, 2],
      [0.9, 1.2],
    ]);
    const amps = rand.of([5, 10, 20]);
    const load = rand.of([0.5, 0.75, 1]);
    const pi = rand.of([100, 150, 200]);
    const pc = rand.of([240, 320, 400]);
    const out = load * 10000 * 0.8;
    const lost = pi + load * load * pc;
    const lineAmps = rand.of([6, 9, 12]);
    return [
      number(
        `Open circuit test on the 200 V side: the wattmeter reads ${w0} W. How big is $R_0$, seen from this side?`,
        40000 / w0,
        "Ω",
        `All of the power is lost in $R_0$, which has the full voltage: $R_0 = 200^2/${w0} = ${tidy(40000 / w0)}$ Ω.`,
      ),
      number(
        `Short circuit test: ${tidy(amps * Math.hypot(r, x))} V, ${amps} A and ${tidy(amps * amps * r)} W. How big is the leakage reactance $X_{01}$?`,
        x,
        "Ω",
        `$Z = ${tidy(amps * Math.hypot(r, x))}/${amps} = ${tidy(Math.hypot(r, x), 2)}$ Ω and $R = ${tidy(amps * amps * r)}/${amps}^2 = ${r}$ Ω. So $X = \\sqrt{Z^2 - R^2} = ${x}$ Ω.`,
      ),
      sort(
        rand,
        "Which test is it?",
        {
          "Open circuit": [
            "The flux is full",
            "The meters show $R_0$ and $X_0$",
          ],
          "Short circuit": [
            "The current is the rated one",
            "The voltage is a few percent",
          ],
        },
        "The full voltage gives the full flux and the iron loss. The rated current gives the copper loss.",
      ),
      number(
        `A 10 kVA transformer has an iron loss of ${pi} W and a full load copper loss of ${pc} W. What is its efficiency at ${load === 1 ? "full load" : load === 0.5 ? "half load" : "three quarters of full load"} with a power factor of 0.8?`,
        (100 * out) / (out + lost),
        "%",
        `Out: ${tidy(out)} W. Lost: $${pi} + ${load}^2 \\times ${pc} = ${tidy(lost)}$ W. So $\\eta = ${tidy(out)}/${tidy(out + lost)} = ${tidy((100 * out) / (out + lost), 2)}$%.`,
        0.3,
      ),
      choice(
        rand,
        "A transformer gives a higher voltage with its load than without. What kind of load is it?",
        [
          "A leading one, such as capacitors",
          "A lagging one, such as motors",
          "A pure resistance, such as heaters",
          "None, because this can't happen",
        ],
        "For a leading current the term with $X_{01}$ gets a minus. If it is bigger than the $R_{01}$ term, the regulation is negative.",
      ),
      number(
        `The high side of a three phase transformer is connected in delta. Each line carries ${lineAmps} A. How much flows in each of its coils?`,
        lineAmps / Math.sqrt(3),
        "A",
        `In delta, two coils share each line: $${lineAmps}/\\sqrt 3 = ${tidy(lineAmps / Math.sqrt(3), 2)}$ A. In star, coil and line carry the same.`,
      ),
    ];
  },
  written: [
    (rand) => {
      const w0 = rand.of([100, 150, 200]);
      const i0 = w0 / 50;
      const [r, x] = rand.of([
        [3, 4],
        [2.4, 3.2],
      ]);
      const loss = w0 + 100 * r;
      const mu = i0 * Math.sqrt(1 - 0.04);
      return {
        ask: `A 10 kVA, 250/1000 V, 50 Hz transformer gave these readings. Open circuit test on the low side: 250 V, ${i0} A, ${w0} W. Short circuit test on the high side: ${tidy(10 * Math.hypot(r, x))} V, 10 A, ${tidy(100 * r)} W. Find the parts of the equivalent circuit, and the efficiency and regulation at full load with a power factor of 0.8 lagging.`,
        guide: [
          [
            1,
            `Low side: $I_w = ${w0}/250 = ${tidy(w0 / 250, 2)}$ A and $I_\\mu = ${tidy(mu, 2)}$ A, so $R_0 = ${tidy(62500 / w0)}$ Ω and $X_0 = ${tidy(250 / mu)}$ Ω`,
          ],
          [
            1,
            `High side: $R = ${tidy(100 * r)}/10^2 = ${r}$ Ω, $Z = ${tidy(Math.hypot(r, x))}$ Ω, so $X = ${x}$ Ω. For the low side, divide both by $4^2$`,
          ],
          [
            1,
            `$\\eta = 8000/(8000 + ${w0} + ${tidy(100 * r)}) = ${tidy((100 * 8000) / (8000 + loss), 2)}$%`,
          ],
          [
            1,
            `Regulation: $10 \\times (${r} \\times 0.8 + ${x} \\times 0.6)/1000 = ${tidy(r * 0.8 + x * 0.6, 2)}$%`,
          ],
        ],
      };
    },
    () => ({
      ask: "How is the short circuit test of a transformer done? Draw its circuit. Why does its wattmeter read the copper loss, and why is it the low voltage side that is shorted?",
      guide: [
        [
          1.5,
          "The circuit: supply that can be set, W, A and V on the high side, low side shorted",
        ],
        [
          1,
          "Raise the voltage from zero until the rated current flows. Read W, A and V",
        ],
        [
          1,
          "Only a few percent of the voltage is needed. The flux is tiny, so the iron loss is too, and $W = I^2R_{01}$",
        ],
        [
          0.5,
          "On the high side the rated current is smaller, so normal meters can be used",
        ],
      ],
      figure: { label: "The short circuit test.", draw: test(true) },
    }),
  ],
  past: {
    test: [
      "6765fb06-09bc-4b72-bf92-115b79e9d7f0",
      "21a6f658-ddc7-4a4b-8d8a-0a49692dd0c9",
    ],
    final: [
      "a7f03f90-727d-446e-b697-a3cdc38cabd0",
      "052c61bd-a5b1-41cb-83b4-6bfa555d9115",
      "7fd621ca-1ba7-4ae8-8178-f04fa19e3d3b",
      "cddf9b32-dfe9-4814-96eb-06bab086a811",
      "39d36624-9ba2-48df-838e-f34f4371de71",
    ],
  },
};
export default lesson;
