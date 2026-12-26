import {
  box,
  circle,
  coil,
  graph,
  line,
  path,
  placeIn,
  resistor,
  text,
  dot,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

/** The bench with its meters. Only what is behind them changes. */
const bench = (left: string, right: string, short: boolean): Draw => [
  box(15, 130, 120, 160, ["variac"], { part: "variac" }),
  path("M75 130V80H155", { part: "variac amp" }),
  circle(185, 80, 30, "A", { part: "amp" }),
  path("M215 80H255", { part: "amp watt" }),
  circle(285, 80, 30, "W", { part: "watt", tone: "action" }),
  path("M285 110V340", { part: "watt", dashed: true, tone: "action" }),
  path("M315 80H470V112", { part: "watt first" }),
  path("M375 80V180", { part: "volt" }),
  circle(375, 210, 30, "V", { part: "volt" }),
  path("M375 240V340", { part: "volt" }),
  path("M75 290V340H470V308", { part: "variac first" }),
  path("M470 112" + [0, 1, 2, 3].map(() => "c30 0 30 49 0 49").join(""), {
    part: "first",
  }),
  line(512, 100, 512, 320, { part: "core" }),
  line(524, 100, 524, 320, { part: "core" }),
  path("M566 112" + [0, 1, 2, 3].map(() => "c-30 0 -30 49 0 49").join(""), {
    part: "second",
  }),
  short
    ? path("M566 112V80H640V340H566V308", {
        part: "second end",
        tone: "action",
      })
    : [
        path("M566 112V80H630M566 308V340H630", { part: "second end" }),
        dot(635, 80, { part: "end", tone: "action" }),
        dot(635, 340, { part: "end", tone: "action" }),
      ],
  text(440, 382, left, { part: "first" }),
  text(590, 382, right, { part: "second end" }),
  short
    ? []
    : text(612, 210, "open", { part: "end", tone: "action", at: "middle" }),
];

const axes = {
  at: [100, 50, 510, 280] as [number, number, number, number],
  x: [0, 1.3] as [number, number],
  y: [0, 1.15] as [number, number],
};
const place = placeIn(axes);

const lesson: Lesson = {
  id: "lab-transformer-tests",
  course: "EEE 2288",
  title: "Transformer: open circuit and short circuit test",
  topics: ["Open circuit and short circuit test of a transformer"],
  asked:
    "Earlier series did both tests in one lab class, but the last three did not. Look at your own list of experiments first.",
  recap: "board",
  stages: {
    open: {
      label:
        "The open circuit test. The variac feeds the low voltage side through an ammeter and a wattmeter. A voltmeter sits across it. The high voltage side is open.",
      draw: bench("low side", "high side", false),
    },
    short: {
      label:
        "The short circuit test. The variac feeds the high voltage side with a small voltage. The low voltage side is closed by a thick wire.",
      draw: bench("high side", "low side", true),
    },
    compare: {
      head: ["", "Open", "Short"],
      rows: [
        ["Feed", "low side", "high side"],
        ["Voltage", "rated", "2 to 12%"],
        ["Current", "very small", "rated"],
        ["W shows", "core loss", "copper loss"],
        ["Gives", "$R_c$, $X_m$", "$R$, $X$"],
      ],
    },
    model: {
      label:
        "The equivalent circuit. Rc and Xm stand across the input. R and X lie in series on the way to the load.",
      draw: [
        path("M40 90H400", { part: "wire" }),
        path("M40 350H640", { part: "wire" }),
        resistor(150, 90, 260, "R_c", { down: true, part: "shunt" }),
        coil(270, 90, 260, "X_m", { down: true, part: "shunt" }),
        resistor(370, 90, 120, "R", { part: "series" }),
        coil(490, 90, 150, "X", { part: "series" }),
        dot(640, 90, { part: "wire" }),
        dot(640, 350, { part: "wire" }),
        text(40, 220, "in", { part: "wire" }),
        text(630, 220, "load", { part: "wire" }),
      ],
    },
    steps: {
      steps: [
        "Rated current from the nameplate",
        "Wires for the open test, variac at zero",
        "Up to rated voltage. Note V, A and W",
        "Back to zero, switch off, change the wires",
        "Short test: slowly up to rated current",
        "Back to zero, then switch off",
      ],
    },
    efficiency: {
      label:
        "Efficiency against load. It climbs quickly, is highest where copper loss equals core loss, and then falls slowly.",
      draw: [
        graph({
          ...axes,
          xName: "load",
          yName: "η",
          xMarks: [[1, "full"]],
          curves: [
            {
              f: (x) => (x === 0 ? 0 : (100 * x) / (100 * x + 5 + 9 * x * x)),
              part: "eta",
              tone: "action",
            },
          ],
        }),
        dot(...place(0.745, 74.5 / (74.5 + 10)), { part: "best" }),
        path(`M${place(0.745, 0)[0]} 330V${place(0, 0.87)[1]}`, {
          part: "best",
          dashed: true,
        }),
        text(375, 230, "copper = core", { part: "best", at: "end" }),
      ],
    },
    board: {
      points: [
        "Open: rated voltage, W is core loss",
        "Short: rated current, W is copper loss",
        "$R_c = V^2/W$ and $R = W/I^2$",
        "$Z = V/I$ and $X = \\sqrt{Z^2 - R^2}$",
        "Always start with the variac at zero",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "How good is a transformer? You could load it fully and measure. But for a big one that costs a lot of power.",
          cue: "efficiency:eta",
        },
        {
          say: "There is a cheaper way. A transformer has only two kinds of loss, and we can measure each one alone.",
          cue: "compare:4",
        },
        {
          say: "Core loss comes from the flux, and the flux needs voltage. Copper loss comes from the current.",
          cue: "model:shunt,series",
        },
        {
          say: "So one test has full voltage and almost no current. The other has full current and almost no voltage.",
          cue: "compare:3",
        },
      ],
    },
    {
      id: "open",
      title: "The open circuit test",
      lines: [
        {
          say: "Feed the low voltage side, and leave the high side open. The low side is safer, and its voltage is easy to get.",
          cue: "open:first,variac,end",
        },
        {
          say: "The ammeter and the wattmeter coil are in series. The voltmeter is across. Start with the variac at zero.",
          cue: "open:amp,watt,volt",
        },
        {
          say: "Turn up to the rated voltage, and read all three meters. Only a small current flows, so W is the core loss.",
          cue: "open:watt,core",
          formula: "\\cos\\varphi_0 = \\dfrac{W}{V I_0}",
        },
        {
          say: "From this we get the two branches that stand across the input.",
          cue: "model:shunt",
          formula:
            "R_c = \\dfrac{V^2}{W} \\qquad X_m = \\dfrac{V}{I_0 \\sin\\varphi_0}",
        },
      ],
      stop: {
        question:
          "Open test at 100 V: the ammeter shows 0.5 A, and the wattmeter 20 W. What is $R_c$?",
        choices: ["200 Ω", "80 Ω", "500 Ω", "5 Ω"],
        answer: 2,
        because:
          "$R_c = V^2/W = 10000/20 = 500$ Ω. $V/I_0 = 200$ Ω mixes $R_c$ and $X_m$, because only a part of the current makes loss.",
      },
    },
    {
      id: "short",
      title: "The short circuit test",
      lines: [
        {
          say: "Turn the variac back to zero, and switch off before you touch a wire. Now feed the high side, and close the low side with a short, thick wire.",
          cue: "short:first,variac,end",
        },
        {
          say: "Turn up very slowly, and watch only the ammeter. Stop at the rated current. A few percent of the voltage are enough.",
          cue: "short:amp,variac",
        },
        {
          say: "With so little voltage there is almost no flux. So W is the copper loss at full load.",
          cue: "short:watt,volt,amp",
          formula: "R = \\dfrac{W}{I^2}",
        },
        {
          say: "The voltmeter gives the whole impedance. The rest is geometry, a triangle with a right angle.",
          cue: "model:series",
          formula: "Z = \\dfrac{V}{I} \\qquad X = \\sqrt{Z^2 - R^2}",
        },
      ],
      stop: {
        question:
          "Someone puts the full rated voltage on the shorted transformer. What happens?",
        choices: [
          "The wattmeter shows the core loss",
          "Nothing, a short circuit has no voltage",
          "The rated current flows",
          "8 to 50 times the rated current flows",
        ],
        answer: 3,
        because:
          "2 to 12% of the voltage already push the rated current. So 100% push roughly 8 to 50 times as much, and the coils burn.",
      },
    },
    {
      id: "use",
      title: "What to do with it",
      lines: [
        {
          say: "Now we know the efficiency at any load, without ever loading it. The core loss stays. The copper loss goes with the square of the load.",
          cue: "efficiency:eta",
          formula:
            "\\eta = \\dfrac{x S \\cos\\varphi}{x S \\cos\\varphi + P_c + x^2 P_{cu}}",
        },
        {
          say: "It is best where both losses are equal.",
          cue: "efficiency:best,eta",
        },
      ],
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "If the wattmeter turns backwards, swap the two ends of one of its coils. Both coils need the right direction.",
          cue: "open:watt",
        },
        {
          say: "And be quick with the short test. The coils get warm, their resistance rises, and your R is too big.",
          cue: "steps:5",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Say which side you feed in each test, and what the wattmeter shows, and why.",
          cue: "board:2",
        },
        {
          say: "Work out the four values from your readings.",
          cue: "board:4",
        },
        {
          say: "And say why the variac has to be at zero before you switch on.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const v = rand.of([110, 200, 220]);
    const w = rand.of([20, 25, 40]);
    const i0 = rand.of([0.4, 0.5, 0.8]);
    const short = rand.of([
      { v: 10, i: 2, w: 12, r: 3, z: 5, x: 4 },
      { v: 26, i: 2, w: 20, r: 5, z: 13, x: 12 },
      { v: 40, i: 4, w: 96, r: 6, z: 10, x: 8 },
      { v: 15, i: 3, w: 27, r: 3, z: 5, x: 4 },
    ]);
    const core = rand.of([20, 30]);
    const copper = rand.of([40, 60]);
    const half = (1000 * 0.5) / (1000 * 0.5 + core + copper / 4);
    return [
      number(
        `Open test: ${v} V, ${i0} A, ${w} W. What is the power factor?`,
        w / (v * i0),
        "",
        `$\\cos\\varphi_0 = ${w}/(${v} \\times ${i0}) = ${tidy(w / (v * i0), 3)}$. It is small, because most of the current only makes the flux.`,
        3,
      ),
      number(
        `Open test: ${v} V, ${i0} A, ${w} W. What is $R_c$?`,
        (v * v) / w,
        "Ω",
        `$R_c = ${v}^2/${w} = ${tidy((v * v) / w, 0)}$ Ω.`,
      ),
      number(
        `Short test: ${short.v} V, ${short.i} A, ${short.w} W. What is the reactance $X$?`,
        short.x,
        "Ω",
        `$Z = ${short.v}/${short.i} = ${short.z}$ Ω and $R = ${short.w}/${short.i ** 2} = ${short.r}$ Ω. So $X = \\sqrt{${short.z}^2 - ${short.r}^2} = ${short.x}$ Ω.`,
      ),
      number(
        `A transformer of 1 kVA has ${core} W core loss and ${copper} W copper loss at full load. What is its efficiency at half load and power factor 1?`,
        half * 100,
        "%",
        `Output 500 W, core ${core} W, copper $0.5^2 \\times ${copper} = ${copper / 4}$ W. So $500/${500 + core + copper / 4} = ${tidy(half * 100, 1)}$%.`,
        1,
      ),
      order(
        rand,
        "Put the short circuit test in order.",
        [
          "Work out the rated current from the nameplate",
          "Close the low side with a thick wire",
          "Check that the variac is at zero, and switch on",
          "Turn up slowly to the rated current",
          "Read V, A and W",
          "Turn back to zero, and switch off",
        ],
        "You need the rated current first, because it tells you where to stop. The variac starts and ends at zero.",
      ),
      sort(
        rand,
        "Which test is it?",
        {
          "Open test": ["Rated voltage", "Core loss", "Feeds the low side"],
          "Short test": ["Rated current", "Copper loss", "Feeds the high side"],
        },
        "Voltage makes flux, and flux makes core loss. Current makes copper loss.",
      ),
      choice(
        rand,
        "In the open test the wattmeter shows 8 W at half of the rated voltage. Can you take this as the core loss?",
        [
          "No, at the rated voltage it is much higher",
          "Yes, the core loss is always the same",
          "Yes, if you double it",
          "No, it is copper loss",
        ],
        "Core loss grows roughly with the square of the voltage. So the test needs the rated voltage, or the value is about four times too small.",
      ),
    ];
  },
  viva: [
    {
      ask: "What do you find with the open circuit test?",
      say: "The core loss, and the branch across the input: the core resistance and the magnetizing reactance.",
    },
    {
      ask: "What do you find with the short circuit test?",
      say: "The copper loss at full load, and the series resistance and reactance of the coils.",
    },
    {
      ask: "Why is the open test done on the low voltage side?",
      say: "It needs the rated voltage, and the low one is easier to get and safer. The current is also easier to read there.",
    },
    {
      ask: "Why is the short test done on the high voltage side?",
      say: "It needs the rated current, and that is smaller on the high side. A few percent of the high voltage are also easier to set.",
    },
    {
      ask: "Why can you forget the copper loss in the open test?",
      say: "Only 2 to 5 percent of the rated current flow. Copper loss goes with the square, so almost nothing is left.",
    },
    {
      ask: "Why can you forget the core loss in the short test?",
      say: "The voltage is only a few percent, so the flux is very small, and with it the core loss.",
    },
    {
      ask: "Why is the power factor so low without load?",
      say: "Almost the whole current only makes the flux. It lags the voltage by nearly 90 degrees.",
    },
    {
      ask: "Why not test a transformer with a real load?",
      say: "It would take the full power all the time, and a big load is hard to find. The two tests need only the losses.",
    },
    {
      ask: "Can you put the values of both tests into one drawing?",
      say: "Not as they are. One test is made on the low side and one on the high side. First I bring all values to one side with the square of the turns ratio.",
    },
    {
      ask: "When is the efficiency at its maximum?",
      say: "When the copper loss is equal to the core loss.",
    },
    {
      ask: "Which coil of the wattmeter goes where?",
      say: "The current coil goes in series with the transformer, and the pressure coil across the supply.",
    },
    {
      ask: "Why does the variac start at zero?",
      say: "In the short test even a small voltage gives a big current. And from zero I can stop as soon as a reading looks wrong.",
    },
  ],
};
export default lesson;
