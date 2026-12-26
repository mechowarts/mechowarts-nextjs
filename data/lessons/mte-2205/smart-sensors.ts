import { arrow, box, chain, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

/** Everything inside one package, with the quantity at the left. */
const smart: Draw = [
  path("M160 20H670V300H160Z", { part: "all", dashed: true }),
  arrow(20, 85, 176, 85, { part: "sensor" }),
  text(76, 55, "quantity", { part: "sensor" }),
  box(180, 50, 130, 70, "sensor", { part: "sensor", tone: "action" }),
  arrow(313, 85, 341, 85, { part: "amp" }),
  box(345, 50, 150, 70, "amplifier", { part: "amp" }),
  arrow(498, 85, 536, 85, { part: "adc" }),
  box(540, 50, 110, 70, "ADC", { part: "adc" }),
  path("M595 123V160H420V190", { part: "cpu" }),
  arrow(420, 160, 420, 196, { part: "cpu" }),
  box(345, 200, 150, 70, "processor", { part: "cpu", tone: "action" }),
  box(180, 200, 130, 70, "memory", { part: "memory" }),
  arrow(328, 235, 314, 235, { part: "memory" }),
  arrow(328, 235, 341, 235, { part: "memory" }),
  box(540, 200, 110, 70, "link", { part: "link" }),
  arrow(518, 235, 536, 235, { part: "link" }),
  arrow(518, 235, 499, 235, { part: "link" }),
  arrow(595, 310, 595, 274, { part: "link" }),
  arrow(595, 310, 595, 346, { part: "link" }),
  text(595, 372, "network", { part: "link" }),
  box(180, 335, 260, 56, "power supply", { part: "power" }),
  arrow(310, 332, 310, 304, { part: "power" }),
];

const four: Draw = [
  path("M20 20H660V390H20Z", { part: "chip", dashed: true }),
  ...[
    ["structure", "beam, spring", 45, 50],
    ["sensor", "feels", 355, 50],
    ["actuator", "moves", 45, 225],
    ["electronics", "decides", 355, 225],
  ].map(([name, job, x, y], i) => [
    box(Number(x), Number(y), 280, 140, [], { part: String(i + 1) }),
    text(Number(x) + 140, Number(y) + 50, String(name), {
      part: String(i + 1),
    }),
    text(Number(x) + 140, Number(y) + 94, String(job), {
      part: String(i + 1),
      tone: "action",
    }),
  ]),
];

const lesson: Lesson = {
  id: "smart-sensors",
  course: "MTE 2205",
  title: "Smart sensors and MEMS",
  topics: [
    "smart sensors and MEMS",
    "Automotive sensors",
    "Environmental sensors",
    "sensors for medical diagnosis and patient monitoring",
  ],
  asked:
    "Every final has it, often in two parts of 2 to 5 marks: the smart sensor, MEMS, and where they are used. From class tests we only know one question about an air conditioning system.",
  recap: "write",
  stages: {
    smart: {
      label:
        "A smart sensor. In one package are the sensor, an amplifier, an ADC, a processor, a memory and a link to a network. A power supply feeds it.",
      draw: smart,
    },
    compare: {
      head: ["", "Conventional", "Smart"],
      rows: [
        ["Output", "raw signal", "corrected number"],
        ["Calibration", "by hand", "by itself"],
        ["A fault", "stays hidden", "is reported"],
        ["Wires", "one pair each", "one network"],
      ],
    },
    four: {
      label:
        "A MEMS chip holds four things: a structure that can bend, a sensor that feels, an actuator that moves, and electronics that decide.",
      draw: four,
    },
    chip: {
      label:
        "A MEMS accelerometer from above. A mass hangs on two springs. Its fingers stand between fixed fingers. A circuit beside it reads the gaps.",
      draw: [
        path("M20 40H660V380H20Z", { tone: "soft" }),
        box(130, 210, 240, 90, "mass", { part: "mass", tone: "action" }),
        path("M130 255H112l-8 -18 -14 36 -14 -36 -14 36 -8 -18H40", {
          part: "spring",
        }),
        path("M370 255H388l8 -18 14 36 14 -36 14 36 8 -18H466", {
          part: "spring",
        }),
        path("M40 225v60M466 225v60", { part: "spring" }),
        text(250, 345, "springs", { part: "spring" }),
        path("M170 210V130M220 210V130M270 210V130M320 210V130", {
          part: "mass gap",
          tone: "action",
        }),
        path(
          "M130 90H370M145 90V180M195 90V180M245 90V180M295 90V180M345 90V180",
          {
            part: "gap",
          },
        ),
        text(250, 64, "fixed fingers", { part: "gap" }),
        box(510, 130, 120, 170, "circuit", { part: "circuit" }),
        path("M370 90H570V130", { part: "circuit" }),
      ],
    },
    make: {
      label:
        "Two ways to make MEMS. On the left a deep hole is cut into the silicon. On the right a thin bridge stands on the silicon, with an empty space below it.",
      draw: [
        path("M20 120H90L130 250H190L230 120H300V300H20Z", { part: "bulk" }),
        text(160, 275, "silicon", { part: "bulk" }),
        arrow(160, 90, 160, 190, { part: "bulk", tone: "action" }),
        text(160, 60, "cut in", { part: "bulk", tone: "action" }),
        text(160, 345, "bulk", { part: "bulk" }),
        box(380, 240, 280, 60, "silicon", { part: "surface" }),
        path("M410 240V160H630V240H600V190H440V240Z", {
          part: "surface",
          tone: "action",
        }),
        path("M446 196H594V236H446Z", { part: "helper", dashed: true }),
        text(520, 216, "helper", { part: "helper" }),
        text(520, 125, "build on top", { part: "surface", tone: "action" }),
        text(520, 345, "surface", { part: "surface" }),
      ],
    },
    where: {
      head: ["Where", "What it does there"],
      rows: [
        ["Car", "airbag, tyre pressure"],
        ["Medicine", "blood pressure, blood sugar"],
        ["Aircraft", "speed, position, tilt"],
        ["Rooms, air", "heat, humidity, gas"],
      ],
    },
    bio: {
      label:
        "A biosensor. Blood meets a receptor, which is an enzyme. A transducer, which is an electrode, turns the reaction into a current.",
      draw: [
        chain(["sample", "receptor", "transducer"], { y: 170 }),
        ["blood", "enzyme", "electrode"].map((name, i) =>
          text(107 + i * 233, 255, name, {
            part: String(i + 1),
            tone: "action",
          }),
        ),
        arrow(573, 285, 573, 345, { part: "3" }),
        text(573, 375, "current", { part: "3" }),
      ],
    },
    hvac: {
      label:
        "Air conditioning. A sensor in the room reports temperature and humidity to a controller. The controller runs a heater, a cooler and a humidifier, and their air goes into the room.",
      draw: [
        path("M460 20H660V370H460Z", { part: "room" }),
        text(560, 60, "room", { part: "room" }),
        box(470, 280, 180, 64, "T, humidity", {
          part: "sense",
          tone: "action",
        }),
        arrow(467, 312, 184, 312, { part: "sense" }),
        box(20, 280, 160, 64, "controller", { part: "control" }),
        path("M60 280V50H156M60 130H156M60 210H156", { part: "control" }),
        ["heater", "cooler", "humidifier"].map((name, i) => [
          arrow(140, 50 + i * 80, 176, 50 + i * 80, { part: "control" }),
          box(180, 22 + i * 80, 170, 56, name, { part: "act" }),
          arrow(353, 50 + i * 80, 456, 50 + i * 80, { part: "act" }),
        ]),
      ],
    },
    write: {
      steps: [
        "Smart: sensor, amplifier, ADC, processor, memory, link",
        "It corrects, checks and reports itself",
        "MEMS: structure, sensor, actuator, electronics on one chip",
        "Bulk cuts in, surface builds on top",
        "One use each: car, medicine, aircraft",
      ],
    },
  },
  scenes: [
    {
      id: "smart",
      title: "A sensor that thinks",
      lines: [
        {
          say: "A conventional sensor gives a raw signal. Somebody else has to correct it and check it.",
          cue: "smart:sensor",
        },
        {
          say: "A smart sensor does this itself, in one package. The signal is amplified, and an ADC turns it into numbers.",
          cue: "smart:all,sensor,amp,adc",
        },
        {
          say: "A small processor works on these numbers. Its memory keeps the calibration and the last values.",
          cue: "smart:cpu,memory",
        },
        {
          say: "The link sends the result to a network, and it also takes orders.",
          cue: "smart:link",
        },
      ],
    },
    {
      id: "why",
      title: "What it is good for",
      lines: [
        {
          say: "Think of a pressure sensor on a hot boiler. The heat shifts its reading, and nobody notices.",
          cue: "compare:1",
        },
        {
          say: "A smart one also measures its own temperature. It corrects the reading, and it calls for help when it is broken.",
          cue: "compare:3",
        },
        {
          say: "Many of them share one network, so there are fewer wires. The price is a more complex part.",
          cue: "compare:4",
        },
      ],
      stop: {
        question:
          "A smart sensor corrects its reading for heat. Which two parts does it need for that?",
        choices: [
          "Processor and memory",
          "Link and power supply",
          "Amplifier and link",
          "Only a better base sensor",
        ],
        answer: 0,
        because:
          "The memory holds the correction for each temperature, and the processor works it into every reading.",
      },
    },
    {
      id: "mems",
      title: "Machines on a chip",
      lines: [
        {
          say: "Such sensors became small and cheap through MEMS. The word means micro electro mechanical system.",
          text: "Such sensors became small and cheap through MEMS: micro-electro-mechanical systems.",
          cue: "four",
        },
        {
          say: "Four things sit on one chip: a structure that can bend, a sensor, an actuator, and electronics.",
          cue: "four:1,2,3,4",
        },
        {
          say: "In this accelerometer a tiny mass hangs on springs. When it moves, the gaps between the fingers change, and with them the capacitance.",
          cue: "chip:mass,spring,gap",
        },
        {
          say: "The circuit beside it reads the change. They are made like computer chips, thousands at a time. So they are cheap, small and fast.",
          cue: "chip:circuit,gap",
        },
      ],
    },
    {
      id: "make",
      title: "Two ways to make them",
      lines: [
        {
          say: "Bulk micromachining cuts deep into the silicon itself. What is left is a thin plate or a beam.",
          cue: "make:bulk",
        },
        {
          say: "Surface micromachining builds thin layers on top. One layer is only a helper. It is etched away at the end, and the part above can move.",
          cue: "make:surface,helper",
        },
      ],
      stop: {
        question: "What makes a beam free to move in surface micromachining?",
        choices: [
          "A deep cut through the silicon",
          "A helper layer below it is etched away",
          "It is lifted off with tweezers",
          "Heat bends it upwards",
        ],
        answer: 1,
        because:
          "The helper is called the sacrificial layer. The beam is built on it, and hangs free when it is gone.",
      },
    },
    {
      id: "where",
      title: "Where they work",
      lines: [
        {
          say: "In a car they fire the airbag and watch the tyres. In medicine a tiny pressure chip fits into a blood vessel.",
          cue: "where:2",
        },
        {
          say: "A biosensor for sugar joins a receptor, here an enzyme, to a transducer that gives a current.",
          cue: "bio:2,3",
        },
        {
          say: "An aircraft adds up its acceleration over time. That gives its speed and its place, without any signal from outside.",
          cue: "where:3",
        },
        {
          say: "In a building, sensors for temperature and humidity report to a controller. It runs heater, cooler and humidifier until the room is right.",
          cue: "hvac:sense,control,act",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the smart sensor as blocks, and follow the signal through them.",
          cue: "write:1",
        },
        {
          say: "Then take one example, and tell what a conventional sensor would miss.",
          cue: "write:2",
        },
        {
          say: "For MEMS, give the full name, the four parts, and the two ways to make them.",
          cue: "write:4",
        },
        {
          say: "Finish with one use from each field.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const shift = rand.of([0.2, 0.3, 0.5]);
    const temp = rand.of([45, 55, 65, 75]);
    const raw = rand.of([240, 310, 420]);
    const right = raw - shift * (temp - 25);
    return [
      order(
        rand,
        "Put the way of the signal through a smart sensor in order.",
        [
          "The base sensor feels the quantity",
          "The amplifier makes the signal bigger",
          "The ADC turns it into a number",
          "The processor corrects the number",
          "The link sends it to the network",
        ],
        "The correction comes after the ADC, because a processor can only work on numbers.",
      ),
      number(
        `A smart pressure sensor is right at 25 °C. For each °C above that it reads ${shift} kPa too much. Its raw reading is ${raw} kPa at ${temp} °C. Which value does it report, in kPa?`,
        right,
        "kPa",
        `The heat adds $${shift} \\times (${temp} - 25) = ${Number((shift * (temp - 25)).toFixed(1))}$ kPa. The processor takes it away: ${Number(right.toFixed(1))} kPa.`,
        0.2,
      ),
      sort(
        rand,
        "Conventional or smart sensor?",
        {
          Conventional: [
            "It gives only a raw analog signal",
            "It has to be calibrated by hand",
          ],
          Smart: [
            "It reports its own faults",
            "It takes orders from a network",
            "It holds its calibration in a memory",
          ],
        },
        "The base sensor can be the same in both. The processor, the memory and the link make the difference.",
      ),
      sort(
        rand,
        "Bulk or surface micromachining?",
        {
          Bulk: [
            "It cuts deep into the silicon",
            "The part is made of the wafer itself",
          ],
          Surface: [
            "It builds thin layers on top",
            "A helper layer is etched away",
          ],
        },
        "Bulk takes material away from the wafer. Surface adds layers, and the wafer only carries them.",
      ),
      choice(
        rand,
        "A MEMS chip in a printer pushes out a drop of ink. Which of its four components does this work?",
        [
          "The micro actuator",
          "The micro sensor",
          "The electronics",
          "The link to the network",
        ],
        "An actuator turns a signal into motion. The electronics only decide when.",
      ),
      sort(
        rand,
        "Where is it used?",
        {
          Car: ["Firing the airbag", "Pressure in the tyres"],
          Medicine: [
            "Pressure inside a blood vessel",
            "Sugar in a drop of blood",
          ],
          Aircraft: ["Finding the position without satellites"],
        },
        "The same accelerometer chip can fire an airbag or help to navigate. Only the use is different.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "A pressure sensor sits on a hot boiler, and its reading drifts with the heat. Which parts must be added in its package to make it smart? Draw them, and say what the boiler gains.",
      guide: [
        [
          1,
          "A sensor with its own electronics that corrects, checks and sends its reading",
        ],
        [
          2,
          "The diagram: base sensor, amplifier, ADC, processor with memory, link, power supply",
        ],
        [
          1,
          "Example: a pressure sensor on a hot boiler. Heat shifts a conventional one, and nobody sees it",
        ],
        [
          1,
          "The smart one measures its own temperature, corrects the value, reports faults, and shares one network",
        ],
      ],
      figure: { label: "The blocks of a smart sensor.", draw: smart },
    }),
    () => ({
      ask: "An accelerometer with its electronics fits on one chip of a few millimetres. Name this technology and the four kinds of parts on the chip. A beam can be cut out of the silicon or built on top of it: describe both ways.",
      guide: [
        [
          1,
          "Micro-electro-mechanical systems: tiny mechanical and electrical parts made together on one chip",
        ],
        [1, "The schematic: structure, sensor, actuator, electronics"],
        [
          1,
          "Bulk: cuts deep into the wafer, for thick parts such as pressure plates",
        ],
        [
          1,
          "Surface: grows thin layers on top. The sacrificial layer goes at the end, and sets the part free",
        ],
      ],
      figure: { label: "The four components of a MEMS device.", draw: four },
    }),
  ],
  past: {
    test: ["1fc64c5c-b9ca-47ca-9392-a4488f16538e"],
    final: [
      "afe9d308-80f1-4e14-b49c-0467a77ff1d9",
      "a9111ed3-3511-4a1d-9e12-9907a79b56da",
      "9cab907a-72a4-4b4d-ba10-b7f9e92e8798",
      "731eb723-a0aa-4ad3-9312-6422f6574371",
      "952a17cd-b99a-49ea-af9d-87fc08c47c5c",
      "7ceb14ac-748f-47f5-aca1-6b708e9ec792",
    ],
  },
};
export default lesson;
