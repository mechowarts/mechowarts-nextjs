import {
  box,
  capacitor,
  dot,
  graph,
  ground,
  line,
  opAmp,
  path,
  resistor,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

/** The capacitor of the 555 for R1 = 10k, R2 = 68k and 10 µF, over 12 V. */
const high = 0.693 * 78 * 0.01;
const low = 0.693 * 68 * 0.01;
const charge = (t: number) => {
  const at = t % (high + low);
  return at < high
    ? 1 - (2 / 3) * Math.exp((-at / high) * Math.LN2)
    : (2 / 3) * Math.exp((-(at - high) / low) * Math.LN2);
};

const lesson: Lesson = {
  id: "lab-proteus",
  course: "MTE 2210",
  title: "Proteus: from a circuit to a board",
  topics: ["Circuit simulation and PCB design with Proteus"],
  asked:
    "One experiment of the series before the newest. You simulate a 555 timer and an op-amp, and then turn a circuit into a printed board.",
  recap: "board",
  stages: {
    draw: {
      steps: [
        "Press `P` and pick the parts",
        "Place them and set their values",
        "Join the pins with wires",
        "Add **power** and **ground**",
        "Add a scope or a meter",
        "Press play",
      ],
    },
    timer: {
      label:
        "A 555 timer that blinks. From the supply, R1 and R2 and the capacitor C stand in a row down to ground. Pin 7 sits between R1 and R2. Pins 6 and 2 sit on the capacitor. The output is pin 3.",
      draw: [
        path("M110 40H540", { part: "power" }),
        text(596, 40, "+12 V", { part: "power" }),
        resistor(180, 40, 110, "R1", { part: "r1", down: true, other: true }),
        resistor(180, 150, 110, "R2", { part: "r2", down: true, other: true }),
        capacitor(180, 260, 100, "C", {
          part: "c",
          down: true,
          other: true,
          tone: "action",
        }),
        dot(180, 150, { part: "chip" }),
        dot(180, 260, { part: "chip" }),
        path("M180 150H330M180 260H330", { part: "chip" }),
        box(330, 100, 150, 210, "555", { part: "chip" }),
        text(312, 128, "7", { part: "chip", small: true }),
        text(300, 238, "6, 2", { part: "chip", small: true }),
        path("M380 40V100M440 40V100", { part: "power" }),
        text(362, 74, "8", { part: "power", small: true }),
        text(458, 74, "4", { part: "power", small: true }),
        path("M180 360H405V310", { part: "ground" }),
        text(422, 336, "1", { part: "ground", small: true }),
        ground(290, 360, { part: "ground" }),
        path("M480 205H590", { part: "out", tone: "action" }),
        text(500, 180, "3", { part: "out", small: true, tone: "action" }),
        text(628, 205, "out", { part: "out", tone: "action" }),
      ],
    },
    waves: {
      label:
        "The voltage of the capacitor goes up and down between one third and two thirds of the supply. The output is high while it goes up and zero while it goes down.",
      draw: [
        graph({
          at: [90, 50, 520, 150],
          x: [0, 3],
          y: [0, 1],
          yName: "capacitor",
          yMarks: [
            [1 / 3, "4 V"],
            [2 / 3, "8 V"],
          ],
          curves: [
            { f: charge, part: "cap", tone: "action" },
            { f: () => 1 / 3, dashed: true, tone: "soft" },
            { f: () => 2 / 3, dashed: true, tone: "soft" },
          ],
        }),
        graph({
          at: [90, 270, 520, 80],
          x: [0, 3],
          y: [0, 1.2],
          xName: "s",
          yName: "output",
          xMarks: [1, 2],
          curves: [
            {
              f: (t) => (t % (high + low) < high ? 1 : 0),
              part: "out",
            },
          ],
        }),
      ],
    },
    amp: {
      label:
        "An inverting amplifier. The input goes through R1 to the minus input. Rf leads from the output back to the minus input. The plus input is on ground.",
      draw: [
        opAmp(450, 220, { part: "amp" }),
        text(70, 180, "in", { part: "r1" }),
        resistor(100, 180, 160, "R1", { part: "r1" }),
        path("M260 180H320", { part: "amp" }),
        dot(280, 180, { part: "amp" }),
        path("M280 180V80H300", { part: "rf", tone: "action" }),
        resistor(300, 80, 180, "Rf", { part: "rf", tone: "action" }),
        path("M480 80H520V220", { part: "rf", tone: "action" }),
        dot(520, 220, { part: "amp" }),
        path("M450 220H580", { part: "amp" }),
        text(615, 220, "out", { part: "amp" }),
        path("M320 260H290V310", { part: "plus" }),
        ground(290, 310, { part: "plus" }),
      ],
    },
    make: {
      steps: [
        "Give each part a footprint",
        "Place the parts on the board",
        "Draw the tracks",
        "Run the design rule check",
        "Print, etch and drill",
        "Solder and test",
      ],
    },
    tracks: {
      label:
        "A small board from above. A chip with eight pads, a connector at the edge, a thick track for the supply and thin tracks for the signals. The rest is a copper area for ground.",
      draw: [
        box(60, 40, 560, 320, [], { part: "edge" }),
        box(290, 130, 120, 130, "chip", { part: "parts" }),
        [0, 1, 2, 3].map((i) => [
          dot(275, 145 + i * 33, { part: "parts" }),
          dot(425, 145 + i * 33, { part: "parts" }),
        ]),
        box(60, 130, 60, 130, [], { part: "connector" }),
        [0, 1, 2].map((i) => dot(90, 155 + i * 40, { part: "connector" })),
        path("M90 155H150V84H480V145H425", {
          part: "power",
          tone: "action",
        }),
        path("M90 149H144V78H486V151H425", {
          part: "power",
          tone: "action",
        }),
        text(560, 110, "supply", { part: "power", tone: "action" }),
        path("M90 195H190V178H275", { part: "signal" }),
        path("M425 211H520V300H560", { part: "signal" }),
        text(500, 330, "signal", { part: "signal" }),
        line(90, 235, 90, 320, { part: "ground" }),
        text(180, 320, "ground area", { part: "ground" }),
      ],
    },
    board: {
      points: [
        "**Every circuit** needs a ground",
        "**555:** between $\\frac{1}{3}$ and $\\frac{2}{3}$ of the supply",
        "**Blink:** $f = 1.44 / ((R_1 + 2R_2)C)$",
        "**Op-amp:** gain $-R_f/R_1$, up to the supply",
        "**Footprint:** the real size of a part",
        "**Supply tracks:** wide and short",
      ],
    },
  },
  scenes: [
    {
      id: "draw",
      title: "Draw and run",
      lines: [
        {
          say: "Proteus lets you test a circuit before you buy one part. First you pick the parts, and then you join them.",
          cue: "draw:3",
        },
        {
          say: "Don't forget power and ground. Without a ground, the program can't calculate any voltage.",
          cue: "draw:4",
        },
        {
          say: "Now add a scope, and press play. Then you change a value and see at once what it does.",
          cue: "draw:6",
        },
      ],
    },
    {
      id: "timer",
      title: "Make it blink",
      lines: [
        {
          say: "The first circuit is a five five five timer. The capacitor fills through both resistors.",
          text: "The first circuit is a 555 timer. The capacitor fills through both resistors.",
          cue: "timer:power,r1,r2,c",
        },
        {
          say: "At two thirds of the supply the chip stops this. It empties the capacitor through R two and pin seven.",
          text: "At two thirds of the supply the chip stops this. It empties the capacitor through $R_2$ and pin 7.",
          cue: "timer:c,r2,chip",
        },
        {
          say: "At one third it starts again. So the output goes on and off for ever.",
          cue: "waves:cap,out",
        },
        {
          say: "With ten and sixty eight kilo ohms and ten microfarads, it blinks about once a second.",
          text: "With 10 kΩ, 68 kΩ and 10 µF, it blinks about once a second.",
          cue: "waves:out",
          formula:
            "f = \\dfrac{1.44}{(R_1 + 2R_2)\\,C} \\approx 1\\ \\text{Hz}",
        },
      ],
      stop: {
        question:
          "You want the light to blink more slowly. What do you change?",
        choices: [
          "A smaller capacitor",
          "A bigger capacitor",
          "A higher supply",
          "A smaller $R_2$",
        ],
        answer: 1,
        because:
          "A bigger capacitor needs longer to fill and to empty. The supply doesn't matter, because both limits are parts of it.",
      },
    },
    {
      id: "amp",
      title: "The inverting amplifier",
      lines: [
        {
          say: "The second circuit makes a signal bigger and turns it around. Two resistors set the gain.",
          cue: "amp:r1,rf,amp",
          formula: "v_{out} = -\\dfrac{R_f}{R_1}\\, v_{in}",
        },
        {
          say: "Look at both signals on the scope. If the top of the output is flat, it has reached the supply. Make the input smaller.",
          cue: "amp:amp,plus",
          formula: "v_{out} = -\\dfrac{R_f}{R_1}\\, v_{in}",
        },
      ],
      stop: {
        question:
          "$R_1 = 10$ kΩ, $R_f = 100$ kΩ, the supply is ±12 V. The input is 2 V. What do you measure?",
        choices: ["−20 V", "About −11 V", "+20 V", "0.2 V"],
        answer: 1,
        because:
          "The gain of −10 wants −20 V. But the output can't go beyond the supply, so it stays a bit above −12 V.",
      },
    },
    {
      id: "make",
      title: "From the drawing to a board",
      lines: [
        {
          say: "A drawing has no sizes, but a board does. So each part gets a footprint: its real shape with its pads.",
          cue: "make:1",
        },
        {
          say: "Put the connectors at the edge, and parts that belong together side by side. Then the tracks stay short.",
          cue: "tracks:connector,parts,edge",
        },
        {
          say: "Draw the supply wide, because it carries the most current. Fill the free area with copper for ground.",
          cue: "tracks:power,ground",
        },
        {
          say: "The design rule check finds tracks that are too close or missing. Only then print, etch and drill.",
          cue: "make:5",
        },
        {
          say: "Print the copper side the right way round. A mirrored board is the classic mistake, and no chip fits on it.",
          cue: "make:6",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Say why a circuit needs a ground. All voltages are measured from it.",
          cue: "board:1",
        },
        {
          say: "Explain the timer with its two limits, one third and two thirds.",
          cue: "board:3",
        },
        {
          say: "Give the gain of the amplifier, and say what stops it.",
          cue: "board:4",
        },
        {
          say: "And say what a footprint is. It is the real size of a part on the board.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [r1, r2, uf] = rand.of([
      [4, 34, 10],
      [12, 30, 10],
      [8, 32, 1],
      [2, 71, 10],
    ] as const);
    const f = 1.44 / ((r1 + 2 * r2) * uf * 1e-3);
    const first = rand.of([5, 10, 20]);
    const times = rand.of([4, 5, 8]);
    const input = rand.of([0.5, 1]);
    const supply = rand.of([9, 12, 15]);
    return [
      number(
        `A 555 has $R_1 = ${r1}$ kΩ, $R_2 = ${r2}$ kΩ and $C = ${uf}$ µF. How fast does it blink?`,
        Math.round(f * 10) / 10,
        "Hz",
        `$(R_1 + 2R_2)C = ${r1 + 2 * r2} \\cdot 10^3 \\times ${uf} \\cdot 10^{-6} = ${((r1 + 2 * r2) * uf) / 1000}$ s, and $1.44$ over this is ${Math.round(f * 10) / 10} Hz.`,
        3,
      ),
      number(
        `An inverting amplifier has $R_1 = ${first}$ kΩ and $R_f = ${first * times}$ kΩ. The input is ${input} V. What is the output? Mind the sign.`,
        -times * input,
        "V",
        `$-\\frac{${first * times}}{${first}} \\times ${input} = ${-times * input}$ V.`,
      ),
      number(
        `A 555 runs on ${supply} V. At which voltage does the capacitor stop filling?`,
        (2 * supply) / 3,
        "V",
        `At two thirds of the supply: $\\frac{2}{3} \\times ${supply} = ${(2 * supply) / 3}$ V.`,
      ),
      order(
        rand,
        "Turn a tested circuit into a board. Put the steps in order.",
        [
          "Give each part a footprint",
          "Place the parts",
          "Draw the tracks",
          "Run the design rule check",
          "Print and etch",
          "Drill the holes",
          "Solder the parts",
        ],
        "A mistake costs nothing before you print. So the check comes before the etching.",
      ),
      sort(
        rand,
        "Does it belong to the drawing or to the board?",
        {
          Schematic: ["Symbol of a resistor", "Wire", "Voltage probe"],
          "PCB layout": ["Footprint", "Track", "Drill hole"],
        },
        "The schematic shows how the parts are joined. The layout shows where they really lie.",
      ),
      choice(
        rand,
        "The simulation of your 555 works, but the real board does nothing. What do you check first?",
        [
          "The supply and ground at the pins of the chip",
          "The colour of the board",
          "The version of Proteus",
          "The stop time of the simulation",
        ],
        "Measure at the pins themselves. A cold joint, a cut track or a chip the wrong way round is the most common reason.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is Proteus used for?",
      say: "To draw and simulate circuits, even with a microcontroller and its program, and to design the printed board.",
    },
    {
      ask: "Why does each circuit need a ground?",
      say: "A voltage is always between two points. The ground is the zero from which the program measures all others.",
    },
    {
      ask: "How does the 555 blink?",
      say: "The capacitor fills up to two thirds of the supply and empties down to one third, again and again. The output follows this.",
    },
    {
      ask: "Why is the output longer on than off?",
      say: "The capacitor fills through both resistors, but it empties only through R two. So filling takes longer.",
    },
    {
      ask: "What is the gain of an inverting amplifier?",
      say: "Minus R f over R one. The minus says that the output is turned around.",
    },
    {
      ask: "Why does the output of an op-amp get flat?",
      say: "It can't go beyond its supply. If gain times input is bigger than that, the top is cut off.",
    },
    {
      ask: "What is a footprint?",
      say: "The real shape of a part on the board, with the place and the size of its pads.",
    },
    {
      ask: "Why are supply tracks wider?",
      say: "They carry more current. A thin track has more resistance, gets warm and loses voltage.",
    },
    {
      ask: "What is a via?",
      say: "A hole with copper inside. It joins a track on one side of the board with a track on the other side.",
    },
    {
      ask: "What does the design rule check look for?",
      say: "Tracks and pads that are too close, tracks that are too thin, and pins that are not joined yet.",
    },
    {
      ask: "Why does a real circuit differ from the simulation?",
      say: "Real parts have tolerances and noise, and wires have resistance. The simulation uses perfect parts.",
    },
  ],
};
export default lesson;
