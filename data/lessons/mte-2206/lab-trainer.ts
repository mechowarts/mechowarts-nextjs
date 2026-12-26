import { arrow, box, circle, path, resistor, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const lesson: Lesson = {
  id: "lab-trainer",
  course: "MTE 2206",
  title: "The trainer: from sensor to display",
  topics: ["Components of the DIGIAC 1750 transducer trainer"],
  asked:
    "The 24 series had this as the first class of the lab: name the modules of the trainer, and say what each one is for.",
  recap: "board",
  stages: {
    chain: {
      label:
        "The measuring chain. Heat goes into a sensor, its small signal into conditioning, and the result to a display.",
      draw: [
        path(
          "M40 250c-14 -20 14 -30 0 -50c-14 -20 14 -30 0 -50M66 250c-14 -20 14 -30 0 -50c-14 -20 14 -30 0 -50",
          { part: "sensor", tone: "action" },
        ),
        text(54, 290, "heat", { part: "sensor", tone: "action" }),
        box(105, 150, 115, 100, "sensor", { part: "sensor" }),
        arrow(220, 200, 256, 200, { part: "between" }),
        box(260, 150, 200, 100, "conditioning", { part: "middle" }),
        arrow(460, 200, 496, 200, { part: "between" }),
        box(500, 150, 160, 100, ["23.5 °C"], {
          part: "end",
          tone: "action",
        }),
        text(162, 110, "1 mV", { part: "between" }),
        text(570, 110, "display", { part: "end" }),
      ],
    },
    sensors: {
      head: ["Measures", "Module", "Gives"],
      rows: [
        ["Heat", "Pt100, thermistor", "ohms"],
        ["Heat", "Thermocouple", "millivolts"],
        ["Light", "LDR", "ohms"],
        ["Light", "Photovoltaic cell", "volts"],
        ["Position", "LVDT", "AC volts"],
        ["Strain", "Strain gauge", "ohms"],
      ],
    },
    kinds: {
      head: ["Active", "Passive"],
      rows: [
        ["Makes a voltage", "Changes R or L"],
        ["No supply", "Needs a supply"],
        ["Thermocouple", "Pt100, LDR, LVDT"],
        ["Photovoltaic cell", "Strain gauge"],
      ],
    },
    divider: {
      label:
        "A sensor that changes its resistance sits in series with a fixed resistor on a supply. The voltage across it is the signal.",
      draw: [
        text(200, 30, "+5 V", { part: "supply" }),
        path("M200 50V70", { part: "supply" }),
        resistor(200, 70, 130, "R", { down: true, part: "fixed", other: true }),
        resistor(200, 200, 140, "", {
          down: true,
          part: "sensor",
          tone: "action",
        }),
        path("M160 300L240 235m-16 2l16 -2l-4 15", {
          part: "sensor",
          tone: "action",
        }),
        text(145, 262, "sensor", { part: "sensor", tone: "action", at: "end" }),
        path("M200 340V360M200 200H380", { part: "signal" }),
        text(200, 382, "0 V", { part: "supply" }),
        path("M200 350H430V304M380 200H430V236", { part: "signal" }),
        circle(430, 270, 34, "V", { part: "signal" }),
        text(490, 270, "signal", { part: "signal", at: "start" }),
      ],
    },
    middle: {
      head: ["Module", "What it does"],
      rows: [
        ["Amplifier", "Makes it bigger"],
        ["Bridge", "Tiny ΔR to voltage"],
        ["Filter", "Takes the noise out"],
        ["Comparator", "Yes or no at a limit"],
        ["Converter", "V to I, V to frequency"],
      ],
    },
    fan: {
      label:
        "An example. A temperature sensor, an amplifier, a comparator with a limit, and a relay that switches a fan.",
      draw: [
        box(10, 120, 105, 90, "sensor", { part: "sensor" }),
        arrow(115, 165, 146, 165, { part: "amp" }),
        box(150, 120, 150, 90, "amplifier", { part: "amp" }),
        arrow(300, 165, 331, 165, { part: "comp" }),
        box(335, 120, 172, 90, "comparator", {
          part: "comp",
          tone: "action",
        }),
        arrow(507, 165, 546, 165, { part: "relay" }),
        box(550, 120, 115, 90, "relay", { part: "relay" }),
        arrow(420, 285, 420, 214, { part: "comp" }),
        text(420, 310, "limit", { part: "comp" }),
        text(607, 290, "fan", { part: "relay" }),
        path("M607 210V262", { part: "relay" }),
      ],
    },
    steps: {
      steps: [
        "Supply off. Find the modules you need",
        "Leads: sensor, conditioning, display",
        "Lead from sliders and meter to 0 V",
        "Meter on its highest range",
        "Supply on. Touch the sensor and watch",
        "Trace one signal, module by module",
      ],
    },
    board: {
      points: [
        "Sensor, conditioning, display or switch",
        "Active: makes its own voltage",
        "Passive: changes R or L, needs a supply",
        "Bridge and amplifier for small signals",
        "Comparator and relay: on or off",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "This trainer looks full of parts. But each circuit on it is the same chain of three links.",
          cue: "chain:sensor,middle,end,between",
        },
        {
          say: "The sensor feels something, for example heat, and turns it into a small electrical signal.",
          cue: "chain:sensor",
        },
        {
          say: "Conditioning makes this signal big and clean. Then a display shows it, or a switch acts on it.",
          cue: "chain:middle,end",
        },
        {
          say: "So for each module ask one question: which link of the chain is it?",
          cue: "chain:between",
        },
      ],
    },
    {
      id: "sensors",
      title: "First link: the sensors",
      lines: [
        {
          say: "Heat has the most sensors. A platinum wire and a thermistor change their resistance. A thermocouple makes millivolts by itself.",
          cue: "sensors:2",
        },
        {
          say: "For light there is a resistor that gets smaller in the light, and a cell that makes a voltage.",
          cue: "sensors:4",
        },
        {
          say: "Then come position and strain. An L V D T measures a small movement. A strain gauge feels how a beam bends.",
          text: "Then come position and strain. An LVDT measures a small movement. A strain gauge feels how a beam bends.",
          cue: "sensors:6",
        },
        {
          say: "A sensor that makes its own voltage is called active. One that only changes a value is passive.",
          cue: "kinds:4",
        },
        {
          say: "A passive sensor needs a supply. In series with a resistor, its change becomes a change of voltage.",
          cue: "divider:supply,fixed,sensor,signal",
          formula: "V = 5\\ \\text{V} \\cdot \\dfrac{R_s}{R + R_s}",
        },
      ],
      stop: {
        question: "Which of these works without any supply?",
        choices: ["Strain gauge", "LDR", "Pt100", "Thermocouple"],
        answer: 3,
        because:
          "A thermocouple makes its own millivolts from the difference of temperature. The other three only change their resistance, so a current has to flow first.",
      },
    },
    {
      id: "middle",
      title: "Second link: conditioning",
      lines: [
        {
          say: "A few millivolts are too small for most displays. An amplifier makes them bigger.",
          cue: "middle:1",
        },
        {
          say: "A strain gauge changes its resistance by less than one percent. A bridge shows only the change, and then the amplifier can work.",
          cue: "middle:2",
        },
        {
          say: "Filters take out noise. A comparator compares with a limit, and its output knows only yes or no.",
          cue: "middle:4",
        },
      ],
      stop: {
        question:
          "A lamp should switch on when it gets dark. Which module makes the decision?",
        choices: [
          "The amplifier",
          "The comparator",
          "The filter",
          "The bridge",
        ],
        answer: 1,
        because:
          "The comparator compares the light signal with a limit that you set. Its output is either high or low, which is just what a switch needs.",
      },
    },
    {
      id: "bench",
      title: "On the bench",
      lines: [
        {
          say: "Here is a whole chain. The sensor feels the heat, the comparator knows the limit, and a relay switches the fan.",
          cue: "fan:sensor,amp,comp,relay",
        },
        {
          say: "Build it with the supply off. The modules share one zero volt inside. But your sliders and the meter need a lead to it.",
          cue: "steps:3",
        },
        {
          say: "Then switch on, warm the sensor with your finger, and follow the signal with the meter, from module to module.",
          cue: "steps:6",
        },
        {
          say: "Where the signal stops, there is your mistake. This is the fastest way to find a bad lead.",
          cue: "fan:amp,comp",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "The board points at a module. Say its name, what goes in, and what comes out.",
          cue: "board:1",
        },
        {
          say: "Say if a sensor is active or passive, and why.",
          cue: "board:3",
        },
        {
          say: "And build a chain in words, for example for a lamp that goes on in the dark.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const mv = rand.of([4, 8, 12]);
    const gain = rand.of([100, 250, 500]);
    const r = rand.of([1, 2.2, 4.7]);
    const rs = rand.of([1.5, 3.3, 10]);
    const limit = rand.of([35, 45, 60]);
    return [
      number(
        `A thermocouple gives ${mv} mV. The amplifier has a gain of ${gain}. What is its output?`,
        (mv * gain) / 1000,
        "V",
        `$${mv} \\times ${gain} = ${mv * gain}$ mV, or ${tidy((mv * gain) / 1000)} V.`,
      ),
      number(
        `An LDR of ${rs} kΩ is in series with ${r} kΩ on 5 V. Which voltage is across the LDR?`,
        (5 * rs) / (r + rs),
        "V",
        `$5 \\times ${rs}/(${r} + ${rs}) = ${tidy((5 * rs) / (r + rs))}$ V.`,
      ),
      number(
        `A sensor gives 10 mV for each °C, and the amplifier has a gain of 10. At which voltage do you set the comparator, so that it switches at ${limit} °C?`,
        limit / 10,
        "V",
        `$${limit} \\times 10$ mV $= ${limit * 10}$ mV. Times 10 that is ${limit / 10} V.`,
      ),
      sort(
        rand,
        "Which sensors need a supply?",
        {
          "Active: no supply": ["Thermocouple", "Photovoltaic cell"],
          "Passive: needs one": ["Strain gauge", "LDR", "Pt100", "LVDT"],
        },
        "Active sensors make a voltage themselves. Resistance or inductance can only be seen when a current flows. The LVDT needs an AC supply.",
      ),
      order(
        rand,
        "A fan should start when it gets hot. Put the modules in the order of the signal.",
        ["Temperature sensor", "Amplifier", "Comparator", "Relay", "Fan"],
        "First feel, then make it bigger, then decide, then switch. A comparator can’t drive a fan, so the relay comes between them.",
      ),
      choice(
        rand,
        "The sensor gives the right voltage, but the meter behind the amplifier jumps around without sense. Both modules have their own supply. What do you check first?",
        [
          "Whether the 0 V points of both modules are joined",
          "Whether the sensor is active or passive",
          "Whether the comparator has the right limit",
          "Whether the relay clicks",
        ],
        "A voltage is always measured between two points. Without a common 0 V the amplifier doesn’t know what the signal refers to.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is a transducer?",
      say: "A part that changes one kind of energy or quantity into another, here for example heat into a voltage.",
    },
    {
      ask: "Name the three parts of a measuring system.",
      say: "The sensor, the signal conditioning, and the display or the part that acts.",
    },
    {
      ask: "What is the difference between an active and a passive sensor?",
      say: "An active one makes its own voltage, like a thermocouple. A passive one changes its resistance or inductance and needs a supply.",
    },
    {
      ask: "Which temperature sensors are on the trainer?",
      say: "A platinum RTD, a thermistor, a type K thermocouple, and an IC sensor.",
    },
    {
      ask: "What does NTC mean?",
      say: "Negative temperature coefficient. The resistance of the thermistor gets smaller when it gets warmer.",
    },
    {
      ask: "What does an LDR do?",
      say: "Its resistance falls when more light falls on it. In the dark it is very big.",
    },
    {
      ask: "Why do we use a Wheatstone bridge?",
      say: "It shows a very small change of resistance as a voltage around zero, and this voltage can be amplified.",
    },
    {
      ask: "What does a comparator do?",
      say: "It compares its input with a limit. The output is high on one side of the limit and low on the other.",
    },
    {
      ask: "Why do we need an amplifier?",
      say: "Many sensors give only millivolts. An amplifier brings them to volts, so that a meter or a converter can use them.",
    },
    {
      ask: "Why do we need a relay?",
      say: "A small signal can’t drive a heater or a motor. The relay lets the small current switch a big one.",
    },
    {
      ask: "How do you find a mistake in a long chain?",
      say: "I follow the signal with a meter from the sensor on. The first module with a wrong output is the place to look.",
    },
  ],
};
export default lesson;
