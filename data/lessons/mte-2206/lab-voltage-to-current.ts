import {
  box,
  circle,
  dot,
  graph,
  line,
  path,
  placeIn,
  resistor,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { pot, tidy } from "./parts";

const axes = {
  at: [110, 40, 490, 290] as [number, number, number, number],
  x: [0, 1.7] as [number, number],
  y: [0, 28] as [number, number],
};
const place = placeIn(axes);

const lesson: Lesson = {
  id: "lab-voltage-to-current",
  course: "MTE 2206",
  title: "Voltage to current converter",
  topics: ["Characteristics of a voltage to current converter"],
  asked:
    "The last two series did this in one lab class. The lab quiz asks what the output depends on, why the load doesn’t matter, and where it is used.",
  recap: "board",
  stages: {
    loop: {
      label:
        "A converter sends a current through a long wire to a receiver and back. The same current flows everywhere in the loop.",
      draw: [
        box(20, 120, 150, 160, ["voltage", "to", "current"], {
          part: "sender",
        }),
        box(510, 120, 150, 160, ["receiver"], { part: "receiver" }),
        line(170, 150, 270, 150, { part: "wire" }),
        resistor(270, 150, 140, "", { part: "wire" }),
        line(410, 150, 510, 150, { part: "wire" }),
        line(170, 250, 510, 250, { part: "wire" }),
        text(340, 105, "long wire", { part: "wire" }),
        path("M176 150H506", { part: "flow", only: true, moves: true }),
        path("M506 250H176", { part: "flow", only: true, moves: true }),
        text(340, 205, "same current", { part: "flow", tone: "action" }),
        text(340, 330, "volts get lost on the way", { part: "loss" }),
      ],
    },
    rig: {
      label:
        "The slider sets the input voltage of the converter, and a voltmeter reads it. An ammeter sits in series between the converter and the load, the heater element.",
      draw: [
        text(60, 30, "+5 V", { part: "slider" }),
        pot(60, 55, 190, { part: "slider" }),
        text(60, 275, "0 V", { part: "slider" }),
        line(110, 150, 250, 150, { part: "slider conv" }),
        box(250, 100, 120, 100, "V to I", { part: "conv" }),
        path("M180 150V225", { part: "volt" }),
        circle(180, 260, 34, "V", { part: "volt" }),
        path("M180 294V330", { part: "volt" }),
        line(370, 150, 436, 150, { part: "amp" }),
        circle(470, 150, 34, "A", { part: "amp", tone: "action" }),
        path("M504 150H590V170", { part: "amp load" }),
        resistor(590, 170, 130, "", { down: true, part: "load" }),
        text(565, 235, "load", { part: "load", at: "end" }),
        path("M590 300V330H60V295", { part: "load volt" }),
      ],
    },
    steps: {
      steps: [
        "Slider at zero, voltmeter at the input",
        "Ammeter in series with the load, then supply on",
        "Input at 0 V: note the small current",
        "Set 0.5 V, 1.0 V and 1.5 V, and note the current",
        "Stay at 1.5 V: unplug the load, then try the lamp",
      ],
    },
    line: {
      label:
        "Current against input voltage is a straight line. It reaches 24 milliamps at 1.5 volts.",
      draw: [
        graph({
          ...axes,
          xName: "V",
          yName: "mA",
          xMarks: [0.5, 1, 1.5],
          yMarks: [8, 16, 24],
          curves: [{ f: (v) => 0.3 + 16 * v, to: 1.6, part: "line" }],
        }),
        [0, 0.5, 1, 1.5].map((v) =>
          dot(...place(v, 0.3 + 16 * v), { part: "line" }),
        ),
        path(
          `M${place(0.5, 8.3).join(" ")}H${place(1.5, 0)[0]}V${place(0, 24.3)[1]}`,
          { part: "slope", dashed: true, tone: "action" },
        ),
        text(400, 268, "ΔV", { part: "slope", tone: "action" }),
        text(560, 160, "ΔI", { part: "slope", tone: "action", at: "start" }),
      ],
    },
    limit: {
      label:
        "Current against the load. It stays at 24 milliamps up to 500 ohms, and then it falls.",
      draw: [
        graph({
          at: [110, 40, 490, 290],
          x: [0, 1700],
          y: [0, 30],
          xName: "load in Ω",
          yName: "mA",
          xMarks: [500, 1000],
          yMarks: [24, 12],
          curves: [
            { f: () => 24, to: 500, part: "flat", tone: "action" },
            { f: (r) => 12000 / r, from: 500, part: "fall" },
          ],
        }),
        text(122, 128, "constant", {
          part: "flat",
          tone: "action",
          at: "start",
        }),
        text(400, 190, "12 V is not enough", { part: "fall", at: "start" }),
      ],
    },
    board: {
      points: [
        "$I = K\\,V_{in}$ with $K$ = 16 mA/V",
        "0 to 1.5 V in, 0 to 24 mA out",
        "The load doesn’t change the current",
        "Only while $I R_L$ stays below the supply",
        "Ammeter in series. Voltmeter across",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "A sensor sits far away. Send its voltage along a long wire, and a part of it is lost on the way.",
          cue: "loop:wire,loss",
        },
        {
          say: "A current is different. It is the same in the whole loop, so nothing is lost. That is why industry sends signals as currents.",
          cue: "loop:flow,wire",
        },
        {
          say: "For this we need a circuit that takes a voltage, and gives a current that fits to it. This is the converter.",
          cue: "loop:sender",
          formula: "I_{out} = K\\,V_{in}",
        },
        {
          say: "K is the transfer ratio. On our trainer, one volt gives sixteen milliamps. In this lab we check that.",
          text: "$K$ is the transfer ratio. On our trainer, 1 V gives 16 mA. In this lab we check that.",
          cue: "loop:sender",
          formula: "K = 16\\ \\text{mA/V}",
        },
      ],
    },
    {
      id: "circuit",
      title: "The circuit",
      lines: [
        {
          say: "The slider gives the input voltage. The voltmeter sits across the input, from the wire to zero volts.",
          cue: "rig:slider,volt",
        },
        {
          say: "The load is the heater element of the trainer. The ammeter goes in series with it, so that the whole current runs through the meter.",
          cue: "rig:amp,load",
        },
        {
          say: "Never put an ammeter across something. It is almost a bare wire, and it would be a short circuit.",
          cue: "rig:amp",
        },
      ],
    },
    {
      id: "bench",
      title: "On the bench",
      lines: [
        {
          say: "Start with the slider at zero, and switch on. A tiny current may flow already. Note it, it is the offset.",
          cue: "steps:3",
        },
        {
          say: "Then half a volt, one volt, and one and a half. Write down the current each time.",
          cue: "steps:4",
        },
        {
          say: "Don't go higher. The input is only made for one and a half volts.",
          cue: "steps:4",
        },
        {
          say: "Last, stay at one and a half volts and change the load. Watch the voltage at the output. It changes a lot.",
          cue: "steps:5",
        },
      ],
    },
    {
      id: "read",
      title: "Read and calculate",
      lines: [
        {
          say: "Plot the current against the input voltage. You get a straight line.",
          cue: "line:line",
        },
        {
          say: "The transfer ratio is its slope. Take the change of the current over the change of the voltage, and the offset drops out.",
          cue: "line:slope,line",
          formula: "K = \\dfrac{\\Delta I}{\\Delta V}",
        },
      ],
      stop: {
        question: "You read 8.4 mA at 0.5 V and 24.4 mA at 1.5 V. What is $K$?",
        choices: ["16.3 mA/V", "16 mA/V", "16.8 mA/V", "32.8 mA/V"],
        answer: 1,
        because:
          "$(24.4 - 8.4)/(1.5 - 0.5) = 16$ mA/V. With one reading alone, the small offset would still be in it.",
      },
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "Now the main point. If the load gets bigger, the converter raises its output voltage, and keeps the current the same.",
          cue: "limit:flat",
          formula: "V_L = I_{out}\\,R_L",
        },
        {
          say: "But it runs on twelve volts. With a load that needs more, the current falls. So a constant current has a limit.",
          cue: "limit:fall",
        },
        {
          say: "Without any load no current can flow, and the output goes up close to the supply.",
          cue: "limit:fall",
        },
      ],
      stop: {
        question: "20 mA should flow through 1 kΩ. Can our converter do it?",
        choices: [
          "Yes, it is a constant current source",
          "Yes, because 20 mA is below 24 mA",
          "No, it would need 20 V",
          "No, the load has to be 50 Ω",
        ],
        answer: 2,
        because:
          "20 mA times 1000 Ω is 20 V. The converter has a supply of 12 V, so it gives less current than it should.",
      },
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Say the rule: the output current is proportional to the input voltage, with sixteen milliamps for each volt.",
          cue: "board:2",
        },
        {
          say: "Say why the load doesn't matter, and when it does.",
          cue: "board:4",
        },
        {
          say: "And be ready to show where each meter goes, and why.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const v = rand.of([0.4, 0.75, 1.25, 1.4]);
    const low = rand.of([8.1, 8.3, 8.5]);
    const high = low + rand.of([15.6, 15.8, 16.2, 16.4]);
    const ma = rand.of([10, 16, 20]);
    const load = rand.of([100, 250, 400]);
    return [
      number(
        `The converter has $K$ = 16 mA/V. The input is ${v} V. Which current flows?`,
        16 * v,
        "mA",
        `$16 \\times ${v} = ${tidy(16 * v)}$ mA.`,
      ),
      number(
        `You read ${low} mA at 0.5 V and ${tidy(high)} mA at 1.5 V. What is the transfer ratio from the slope?`,
        high - low,
        "mA/V",
        `$(${tidy(high)} - ${low})/(1.5 - 0.5) = ${tidy(high - low)}$ mA/V.`,
        0.7,
      ),
      number(
        `The converter sends ${ma} mA through ${load} Ω. Which voltage is at its output?`,
        (ma * load) / 1000,
        "V",
        `$${ma / 1000} \\times ${load} = ${tidy((ma * load) / 1000)}$ V. That is below 12 V, so it works.`,
      ),
      number(
        `The supply is 12 V. Up to which load can the converter keep ${ma} mA? Take the whole 12 V.`,
        12000 / ma,
        "Ω",
        `$12 / ${ma / 1000} = ${12000 / ma}$ Ω. A real converter needs some of the 12 V itself, so stay below.`,
      ),
      order(
        rand,
        "Put the steps in order.",
        [
          "Slider at zero, and both meters in place",
          "Supply on, and note the current at 0 V",
          "Set 0.5 V, 1.0 V and 1.5 V, and note the current",
          "Change the load at 1.5 V",
          "Find the slope of the line",
        ],
        "Both meters are in place before the supply comes on. The slope needs all the readings.",
      ),
      choice(
        rand,
        "The input is 1.5 V, but the ammeter shows 0 mA. The output voltage is almost 12 V. What is wrong?",
        [
          "The loop is open, so no current can flow",
          "The load is a short circuit",
          "The input voltage is too small",
          "The transfer ratio is too low",
        ],
        "The converter raises its voltage to push the current, but there is no way for it. Look for a loose lead, or a blown fuse in the ammeter.",
      ),
    ];
  },
  viva: [
    {
      ask: "What does a voltage to current converter do?",
      say: "It gives an output current that is proportional to its input voltage, whatever the load is.",
    },
    {
      ask: "What is the transfer ratio, and how big is it here?",
      say: "It is the output current for each volt at the input. On our trainer it is 16 milliamps per volt.",
    },
    {
      ask: "Why are signals sent as a current and not as a voltage?",
      say: "The same current flows in the whole loop, so the resistance of a long wire doesn’t change it. A voltage would drop on the way.",
    },
    {
      ask: "What is the 4 to 20 mA standard?",
      say: "4 milliamps is the lowest reading and 20 the highest. If the current is zero, we know that a wire is broken.",
    },
    {
      ask: "What happens to the output when you unplug the load?",
      say: "No current can flow. The output voltage goes up until it is close to the supply.",
    },
    {
      ask: "Up to which load does the current stay constant?",
      say: "As long as current times load stays below the supply. With 24 mA and 12 V that is less than 500 ohms.",
    },
    {
      ask: "Why do you use the slope, and not one reading?",
      say: "There can be a small offset current at 0 V. It is in every reading, so it drops out of the difference.",
    },
    {
      ask: "Where did you put the ammeter, and why?",
      say: "In series with the load, because the whole current has to run through it. Across the load it would be a short circuit.",
    },
    {
      ask: "What is the simple formula of an op-amp converter?",
      say: "The current is the input voltage divided by one resistor. The op-amp raises its output until the voltage on that resistor equals the input.",
    },
    {
      ask: "Which circuit is at the other end of the wire?",
      say: "A current to voltage converter. Its ratio is the inverse, so the first voltage comes back.",
    },
  ],
};
export default lesson;
