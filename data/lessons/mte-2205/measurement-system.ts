import { arrow, box, dot, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { trace } from "./parts";

/** The six elements in two rows, each with its part of a kitchen scale. */
const system = [
  text(103, 14, "quantity"),
  arrow(103, 32, 103, 72),
  ...[
    ["Sensing", "bar, gauge"],
    ["Conversion", "bridge"],
    ["Manipulation", "amplifier"],
    ["Conditioning", "filter"],
    ["Transmission", "cable"],
    ["Presentation", "display"],
  ].map(([name, example], i) => {
    const x = 5 + (i % 3) * 237;
    const y = i < 3 ? 76 : 260;
    const part = String(i + 1);
    return [
      box(x, y, 196, 92, [], { part }),
      text(x + 98, y + 29, name, { part }),
      text(x + 98, y + 65, example, { part, tone: "action", small: true }),
      i % 3 ? arrow(x - 38, y + 46, x - 4, y + 46, { part }) : [],
    ];
  }),
  path("M577 168V214H103V240", { part: "4" }),
  arrow(103, 214, 103, 256, { part: "4" }),
  arrow(577, 352, 577, 386, { part: "6" }),
  text(460, 390, "reading", { part: "6" }),
];

const lesson: Lesson = {
  id: "measurement-system",
  course: "MTE 2205",
  title: "Measurement systems, sensors and instruments",
  topics: [
    "Functional elements of a measurement system",
    "Selection criteria of sensors for mechatronic systems",
    "Definition and Classification of Instruments",
    "Components",
  ],
  asked:
    "Every final since 2018 asks it. Most parts give 3 or 4 marks: a definition, then a block diagram, a difference or an example. Class tests ask the same for 2 to 8 marks.",
  recap: "write",
  stages: {
    balance: {
      label:
        "A beam balance. The unknown load hangs on the left, a standard weight of one kilogram on the right.",
      draw: [
        path("M340 100V350M270 350H410", { tone: "soft" }),
        line(150, 100, 530, 100),
        path("M150 100L80 250H220Z", { part: "unknown" }),
        path("M530 100L460 250H600Z", { part: "standard" }),
        box(115, 190, 70, 60, "?", { part: "unknown", tone: "action" }),
        box(490, 190, 80, 60, "1 kg", { part: "standard" }),
        text(150, 290, "unknown", { part: "unknown", tone: "action" }),
        text(530, 290, "standard", { part: "standard" }),
      ],
    },
    system: {
      label:
        "The six elements of a measurement system in a row: sensing, conversion, manipulation, conditioning, transmission and presentation. Each has its part of a kitchen scale.",
      draw: system,
    },
    mic: {
      label:
        "Sound moves a thin plate with a coil on it in front of a magnet. The coil gives a voltage.",
      draw: [
        [60, 95, 130].map((x) =>
          path(`M${x} 130Q${x + 40} 200 ${x} 270`, {
            part: "sound",
            tone: "action",
          }),
        ),
        text(90, 320, "sound", { part: "sound", tone: "action" }),
        path("M200 110Q235 200 200 290", { part: "plate" }),
        path("M218 180H262M218 220H262", { part: "plate" }),
        path("M262 165v70m12 -70v70m12 -70v70m12 -70v70", { part: "plate" }),
        box(318, 150, 110, 100, ["N  S"], { part: "plate" }),
        text(280, 320, "coil and magnet", { part: "plate" }),
        path("M262 165V90H466V150M298 235V280H466V250", { part: "out" }),
        dot(466, 150, { part: "out" }),
        dot(466, 250, { part: "out" }),
        trace((x) => [x, 200 - 50 * Math.sin((x - 480) / 13)], 480, 650, {
          part: "out",
          tone: "action",
        }),
        text(565, 320, "voltage", { part: "out", tone: "action" }),
      ],
    },
    three: {
      head: ["", "What it does", "Example"],
      rows: [
        ["Sensor", "answers", "Bourdon tube"],
        ["Transducer", "changes energy", "microphone"],
        ["Actuator", "moves", "motor"],
      ],
    },
    power: {
      head: ["", "Active", "Passive"],
      rows: [
        ["Supply", "none", "needed"],
        ["Gives", "a voltage", "a change of R, L or C"],
        ["Example", "piezo crystal", "strain gauge"],
      ],
    },
    absolute: {
      head: ["", "Absolute", "Secondary"],
      rows: [
        ["Value from", "its own constants", "a marked scale"],
        ["Calibrated", "not needed", "needed"],
        ["Example", "tangent galvanometer", "voltmeter"],
      ],
    },
    kinds: {
      head: ["Instrument", "Gives", "Example"],
      rows: [
        ["Indicating", "the value now", "ammeter"],
        ["Recording", "every value", "data logger"],
        ["Integrating", "the total", "energy meter"],
      ],
    },
    direct: {
      head: ["", "Direct", "Indirect"],
      rows: [
        ["How", "compare with a standard", "calculate it"],
        ["Example", "length with a ruler", "power from V and I"],
      ],
    },
    choose: {
      points: [
        "Range: does it cover the job?",
        "Accuracy, resolution, sensitivity",
        "Speed: can it follow the change?",
        "Place: heat, dust, vibration, contact",
        "Output, supply, size, life, cost",
      ],
    },
    loop: {
      label:
        "A furnace under control. The controller compares the set value with the measured one and drives the heater. A sensor and an amplifier bring the temperature back.",
      draw: [
        text(64, 40, "set value", { part: "control" }),
        arrow(10, 100, 126, 100, { part: "control" }),
        box(130, 60, 160, 80, "Controller", { part: "control" }),
        arrow(293, 100, 331, 100, { part: "heat" }),
        box(335, 60, 120, 80, "Heater", { part: "heat" }),
        arrow(458, 100, 506, 100, { part: "heat" }),
        box(510, 60, 150, 80, "Furnace", { part: "heat furnace" }),
        arrow(585, 143, 585, 276, { part: "sense" }),
        box(510, 280, 150, 80, "Sensor", { part: "sense", tone: "action" }),
        arrow(507, 320, 469, 320, { part: "sense" }),
        box(300, 280, 165, 80, "Amplifier", { part: "sense" }),
        line(300, 320, 210, 320, { part: "sense" }),
        arrow(210, 320, 210, 144, { part: "sense" }),
      ],
    },
    issues: {
      points: [
        "Noise: ground, shield, filter, average",
        "Bandwidth: every part is fast enough",
        "Sampling: often enough for the signal",
        "Amplifier: gain, linearity, impedance",
        "Feedback: use the reading to control",
      ],
    },
    write: {
      steps: [
        "Measure: compare with a standard. Instrumentation: measure and control",
        "Sensing, conversion, manipulation, conditioning, transmission, presentation",
        "Sensor answers, transducer changes energy, actuator moves",
        "Choose by range, accuracy, speed, place, cost",
        "Draw the loop, control the noise",
      ],
    },
  },
  scenes: [
    {
      id: "system",
      title: "Six elements",
      lines: [
        {
          say: "To measure is to compare an unknown quantity with a known standard. The result is a number with a unit.",
          cue: "balance:unknown,standard",
        },
        {
          say: "A digital kitchen scale does this too. Between the rice and the number, the signal passes six elements.",
          cue: "system",
        },
        {
          say: "The primary sensing element touches the quantity. Here a metal bar bends, and a strain gauge on it changes its resistance.",
          cue: "system:1",
        },
        {
          say: "Conversion gives the signal a form that is easy to use. A bridge turns the resistance into a voltage.",
          cue: "system:2",
        },
        {
          say: "Manipulation changes only the size. The amplifier makes a small voltage bigger.",
          cue: "system:3",
        },
        {
          say: "Conditioning takes out the noise. Transmission carries the signal to where you need it.",
          cue: "system:4,5",
        },
        {
          say: "Presentation shows the value, stores it, or gives it to a controller.",
          cue: "system:6",
        },
      ],
      stop: {
        question:
          "A bridge turns a change of resistance into a voltage. Which element is it?",
        choices: [
          "Primary sensing",
          "Variable conversion",
          "Variable manipulation",
          "Data presentation",
        ],
        answer: 1,
        because:
          "The form changes, from resistance to voltage. Manipulation would keep the form and change only the size, as an amplifier does.",
      },
    },
    {
      id: "transducer",
      title: "Sensor or transducer",
      lines: [
        {
          say: "Why is a microphone called a transducer? Because it takes in sound energy, and gives out electrical energy.",
          cue: "mic:sound,plate,out",
        },
        {
          say: "So a sensor answers to a quantity, a transducer changes the form of energy, and an actuator turns a signal into motion.",
          cue: "three",
        },
        {
          say: "An active transducer makes its own voltage. A passive one needs a supply, because only its resistance, inductance or capacitance changes.",
          cue: "power",
        },
      ],
    },
    {
      id: "kinds",
      title: "Kinds of instruments",
      lines: [
        {
          say: "An instrument measures a quantity. Instrumentation joins instruments into a system that measures and controls. You can't control what you don't measure.",
          cue: "loop",
        },
        {
          say: "An absolute instrument gives the value from its own constants. It is slow to use, so you find it mostly in standards laboratories.",
          cue: "absolute:1",
        },
        {
          say: "A secondary instrument reads directly, but only after it was calibrated against an absolute one. Almost every meter is of this kind.",
          cue: "absolute",
        },
        {
          say: "An indicating instrument shows the value now. A recording one keeps it, and an integrating one adds it up, like an energy meter.",
          cue: "kinds",
        },
        {
          say: "Measuring is direct when you compare with a standard, as with a ruler. It is indirect when you work the value out, as power from volts and amperes.",
          cue: "direct",
        },
      ],
      stop: {
        question:
          "Your home energy meter counts kilowatt hours. What kind of instrument is it?",
        choices: ["Indicating", "Recording", "Integrating", "Absolute"],
        answer: 2,
        because:
          "It adds up power over time. An indicating wattmeter would show only the power of this moment.",
      },
    },
    {
      id: "choose",
      title: "Choose and build",
      lines: [
        {
          say: "To choose a sensor, start with its range. A cheap and exact sensor is useless if the furnace is hotter than it can stand.",
          cue: "choose:1",
        },
        {
          say: "Then check accuracy, speed, and the place where it has to live. Cost comes last, but it counts.",
          cue: "choose:5",
        },
        {
          say: "Now build the system around it. The amplified signal goes back to the controller, which compares it with the set value and drives the heater.",
          cue: "loop:sense,control,heat",
        },
        {
          say: "Five things can spoil it: noise, a part that is too slow, too few samples, a poor amplifier, or no feedback.",
          cue: "issues:5",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Start with the definitions. To measure is to compare with a standard. Instrumentation is to measure and to control.",
          cue: "write:1",
        },
        {
          say: "Then draw the six elements, and give one example through all of them.",
          cue: "write:2",
        },
        {
          say: "For a difference, name what each one does, and add an example for each.",
          cue: "write:3",
        },
        {
          say: "For a choice, go through the five points, and say why your sensor fits.",
          cue: "write:4",
        },
        {
          say: "For a whole system, draw the closed loop, and name what you do against noise.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const sensitivity = rand.of([4, 5, 8, 10]);
    const degrees = rand.of([50, 80, 120, 150]);
    const accuracy = rand.of([1, 2]);
    const middle = sensitivity * degrees;
    const most = middle * (1 + accuracy / 100);
    return [
      order(
        rand,
        "A digital kitchen scale is loaded. Put its parts in the order of the signal.",
        [
          "Metal bar with a strain gauge",
          "Bridge",
          "Amplifier",
          "Filter against noise",
          "Display",
        ],
        "Sensing, conversion, manipulation, conditioning, presentation. The cable between them would be the transmission element.",
      ),
      sort(
        rand,
        "Active or passive transducer?",
        {
          Active: ["Thermocouple", "Piezo crystal", "Solar cell"],
          Passive: ["Strain gauge", "Thermistor"],
        },
        "The active ones make their own voltage. The others only change their resistance, so they need a supply to show it.",
      ),
      number(
        `A sensor gives ${sensitivity} mV for each °C, with an accuracy of ±${accuracy}% of the reading. What is the highest output it can give at ${degrees} °C?`,
        most,
        "mV",
        `The middle value is $${sensitivity} \\times ${degrees} = ${middle}$ mV. ${accuracy}% of it is ${Number(((middle * accuracy) / 100).toFixed(2))} mV, so the output lies between ${Number((2 * middle - most).toFixed(2))} and ${Number(most.toFixed(2))} mV.`,
        0.3,
      ),
      sort(
        rand,
        "What kind of instrument is each one?",
        {
          Indicating: ["Speedometer of a car", "Voltmeter with a pointer"],
          Recording: ["Data logger in a cold store", "ECG on a paper strip"],
          Integrating: ["Energy meter of a house", "Water meter of a house"],
        },
        "Indicating shows only this moment, recording keeps every moment, and integrating adds all of them up.",
      ),
      choice(
        rand,
        "Which of these is an indirect measurement?",
        [
          "Power, worked out from a voltage and a current",
          "A length, read from a steel ruler",
          "A mass, on a balance with standard weights",
          "A volume, read from a marked glass",
        ],
        "The power itself was never compared with a standard. It was calculated from two other measurements.",
      ),
      choice(
        rand,
        "A press shakes, is full of dust and moves 200 times in a minute. Which sensor fits its position best?",
        [
          "One without contact, closed against dust and fast enough",
          "The one with the best resolution in a clean laboratory",
          "A cheap one with a slider that touches a wire",
          "One with a range ten times bigger than the stroke",
        ],
        "The place and the speed decide first. A sliding contact wears out, and a range that is far too big wastes resolution.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Rice lies on a digital kitchen scale, and a number appears. Follow the signal between them: draw the six blocks, and say what does the job of each block in the scale.",
      guide: [
        [
          1,
          "The six blocks in order, with arrows, from the quantity to the reading",
        ],
        [
          1,
          "Sensing: the bar bends and the strain gauge changes its resistance",
        ],
        [
          1,
          "Conversion and manipulation: a bridge makes a voltage of it, an amplifier makes it bigger",
        ],
        [1, "Conditioning, transmission, presentation: filter, cable, display"],
      ],
      figure: {
        label: "The six elements of a measurement system.",
        draw: system,
      },
    }),
    (rand) => {
      const heat = rand.of([650, 800, 1000]);
      return {
        ask: `A potter bakes clay in a kiln, and it has to stay at ${heat} °C for two hours without anybody watching. Which instruments does she need? Draw how they work together, choose the sensor, and name three points to check before buying it.`,
        guide: [
          [
            1,
            "A closed loop: set value, controller, heater, kiln, sensor, amplifier, back to the controller",
          ],
          [
            1,
            `The sensor: a thermocouple, because its range covers ${heat} °C and it can stand the heat`,
          ],
          [
            1,
            "Working: the controller takes the measured value from the set value and gives more or less heat until the difference is zero",
          ],
          [
            1,
            "Three points, such as range, accuracy, speed, heat and dust, cost",
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "30d9d66b-f5df-424f-bfcd-f2031e1f1c51",
      "1fc64c5c-b9ca-47ca-9392-a4488f16538e",
      "17a38cc0-050b-4f92-a0f5-7f5c476bf5b7",
    ],
    final: [
      "232f9be6-5f68-4c5e-9a64-c3b7ee3f27f7",
      "81382b18-37db-48ba-ae19-f9b83a87c6e3",
      "34ac8c26-7f9e-4032-8262-038eb0dbeeef",
      "3a4069f3-3bdb-4285-be77-12e221b39066",
      "7c9cceff-ff3f-4e5f-8150-ff5aa4d000a2",
      "4c9ce7dc-f97d-47b1-99d3-5a271f575452",
    ],
  },
};
export default lesson;
