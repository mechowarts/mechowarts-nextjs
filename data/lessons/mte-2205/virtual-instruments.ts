import {
  arrow,
  box,
  chain,
  circle,
  line,
  path,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { trace } from "./parts";

/** The way of a signal into the computer. */
const way: Draw = [
  chain([["sensor"], ["amplifier,", "filter"], ["DAQ card"], ["computer"]], {
    y: 130,
    h: 100,
    gap: 26,
    from: 0,
    to: 680,
  }),
  text(250, 236, "ranges, bits, speed", { part: "limits" }),
  path("M20 202V212H480V202", { part: "limits" }),
  text(594, 236, "software", { part: "soft", tone: "action" }),
  path("M520 202V212H668V202", { part: "soft", tone: "action" }),
];

const lesson: Lesson = {
  id: "virtual-instruments",
  course: "MTE 2205",
  title: "Virtual and modular instruments",
  topics: ["Virtual instrumentation notions", "VXI", "PXI"],
  asked:
    "Every final since 2018 has it, and the one of 2016 too, for 3 or 4 marks: virtual against conventional, or VXI and PXI. No class test asked it.",
  recap: "write",
  stages: {
    bench: {
      label:
        "On the left three boxes, each with one job: a voltmeter, an oscilloscope and an analyser. On the right one card and a computer do all three jobs.",
      draw: [
        ["voltmeter", "oscilloscope", "analyser"].map((name, i) => [
          box(10, 40 + i * 110, 230, 80, name, { part: "boxes" }),
        ]),
        box(330, 160, 110, 100, ["card"], { part: "card" }),
        arrow(440, 210, 486, 210, { part: "card" }),
        box(490, 90, 170, 190, [], { part: "pc", tone: "action" }),
        trace((x) => [x, 175 - 45 * Math.sin((x - 510) / 21)], 510, 642, {
          part: "pc",
          tone: "action",
        }),
        line(508, 244, 642, 244, { part: "pc", tone: "action" }),
        text(575, 316, "computer", { part: "pc", tone: "action" }),
        text(125, 372, "one box, one job", { part: "boxes" }),
      ],
    },
    way: {
      label:
        "A signal goes from the sensor through a signal conditioner and a data acquisition card into the computer. The hardware sets the limits, the software does the rest.",
      draw: way,
    },
    panel: {
      label:
        "A front panel on the screen, with a knob, a button and a graph. Behind it, boxes joined by wires are the program.",
      draw: [
        box(10, 60, 300, 250, [], { part: "front" }),
        text(160, 28, "front panel", { part: "front" }),
        circle(80, 130, 36, [], { part: "front" }),
        line(80, 130, 104, 106, { part: "front" }),
        box(50, 220, 64, 44, [], { part: "front" }),
        box(150, 95, 140, 170, [], { part: "front", tone: "action" }),
        trace((x) => [x, 180 - 45 * Math.sin((x - 160) / 13)], 160, 280, {
          part: "front",
          tone: "action",
        }),
        box(350, 60, 324, 250, [], { part: "code" }),
        text(512, 28, "program", { part: "code" }),
        box(366, 150, 64, 64, "in", { part: "code" }),
        line(430, 182, 450, 182, { part: "code" }),
        box(450, 150, 104, 64, "filter", { part: "code" }),
        line(554, 182, 574, 182, { part: "code" }),
        box(574, 150, 84, 64, "plot", { part: "code" }),
      ],
    },
    table: {
      head: ["", "Conventional", "Virtual"],
      rows: [
        ["Job", "maker decides", "you decide"],
        ["Core", "hardware", "software"],
        ["Change", "new box", "new code"],
        ["Data", "read by eye", "saved, sent"],
      ],
    },
    frame: {
      label:
        "A frame with five slots. Its cards are a computer, a meter, a scope, a source and a switch. They all plug into one backplane.",
      draw: [
        ["PC", "meter", "scope", "source", "switch"].map((name, i) =>
          box(44 + i * 120, 90, 108, 170, name, {
            part: i ? "cards" : "cards boss",
            tone: i ? undefined : "action",
          }),
        ),
        path("M22 60H658V318H22Z", { part: "frame" }),
        path("M44 276H632V300H44Z", { part: "plane", tone: "action" }),
        text(340, 354, "backplane: power, data, clock", {
          part: "plane",
          tone: "action",
        }),
        text(340, 28, "one frame", { part: "frame" }),
      ],
    },
    versus: {
      head: ["", "VXI", "PXI"],
      rows: [
        ["Bus", "VME", "PCI"],
        ["Since", "1987", "1997"],
        ["Cards", "big", "small"],
        ["Shielding", "very good", "good"],
        ["Price", "high", "lower"],
      ],
    },
    write: {
      steps: [
        "Virtual: computer, software, hardware",
        "Hardware sets the limits",
        "Software sets the job",
        "Modular: cards in one frame",
        "VXI: VME bus. PXI: PCI bus",
      ],
    },
  },
  scenes: [
    {
      id: "bench",
      title: "One box, one job",
      lines: [
        {
          say: "On a laboratory bench each box has one job. The maker decided it, and you cannot change it.",
          cue: "bench:boxes",
        },
        {
          say: "But inside, all these boxes do the same: they take in a signal, work on it, and show it.",
          cue: "bench:boxes",
        },
        {
          say: "So let one card take in the signal, and let a computer do the rest. This is a virtual instrument.",
          cue: "bench:card,pc",
        },
      ],
    },
    {
      id: "software",
      title: "The software makes the instrument",
      lines: [
        {
          say: "The signal comes from a sensor. It is amplified and filtered, and a data acquisition card turns it into numbers.",
          cue: "way:1,2,3",
        },
        {
          say: "This hardware sets the limits: the range, the number of bits, and the samples per second. No program can go beyond them.",
          cue: "way:limits,1,2,3",
        },
        {
          say: "What happens to the numbers is decided by software. Today it is a voltmeter, tomorrow it finds the frequencies of a noisy bearing.",
          cue: "way:soft,4",
        },
        {
          say: "In Lab VIEW you draw it. Knobs and graphs lie on a front panel, and boxes joined by wires are the program.",
          text: "In LabVIEW you draw it. Knobs and graphs lie on a front panel, and boxes joined by wires are the program.",
          cue: "panel:front,code",
        },
      ],
      stop: {
        question:
          "A card takes 2000 samples per second. Can better software show a vibration of 5 kHz with it?",
        choices: [
          "No, the card sets this limit",
          "Yes, with a better filter",
          "Yes, if the computer is fast enough",
          "Only with more bits",
        ],
        answer: 0,
        because:
          "The samples are too far apart, so the information is never there. Software can only work on what the hardware brings in.",
      },
    },
    {
      id: "table",
      title: "Old and new",
      lines: [
        {
          say: "With a conventional instrument the maker sets the job, and the hardware is the main part. With a virtual one you do, in software.",
          cue: "table:2",
        },
        {
          say: "A new job needs a new box, or only a new program. And the computer saves the data, and sends it away.",
          cue: "table",
        },
      ],
    },
    {
      id: "frame",
      title: "Cards in a frame",
      lines: [
        {
          say: "A big test needs many instruments at the same time. As boxes, each one brings its own case, supply and screen.",
          cue: "bench:boxes",
        },
        {
          say: "In a modular system they are cards in one frame. They share the supply, the controller and the clock.",
          cue: "frame:frame,cards,plane",
        },
        {
          say: "The backplane carries the data fast, and one clock starts all cards together. For more channels, you add a card.",
          cue: "frame:plane,cards",
        },
      ],
      stop: {
        question:
          "Why do the cards of one frame measure at exactly the same moment?",
        choices: [
          "They share one clock on the backplane",
          "They have the same maker",
          "They have the same number of bits",
          "They share one screen",
        ],
        answer: 0,
        because:
          "The clock and trigger lines run along the backplane to every slot. Single boxes would each follow their own clock.",
      },
    },
    {
      id: "versus",
      title: "VXI or PXI",
      lines: [
        {
          say: "There are two standards for such frames. VXI is the older one. It grew from the VME bus.",
          cue: "versus:2",
        },
        {
          say: "Its cards are big, with much room for power and for shielding. So it is found in test systems for military aircraft.",
          cue: "versus:4",
        },
        {
          say: "PXI grew from the PCI bus of the personal computer. It is smaller, cheaper and faster, so new systems mostly use it.",
          cue: "versus",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Define it with its three parts: computer, software and measuring hardware. Then draw the chain from the sensor to the screen.",
          cue: "write:1",
        },
        {
          say: "Compare point by point: who sets the job, what a new job costs, and what happens to the data.",
          cue: "write:3",
        },
        {
          say: "For VXI and PXI give the bus, the size, the shielding and the price. Finish with a choice, and a reason for it.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const ch = rand.of([4, 8, 16]);
    const rate = rand.of([10, 25, 50]);
    const fs = rand.of([20, 50, 100, 250]);
    const [bits, range] = rand.of([
      [12, 10],
      [10, 5],
      [16, 10],
    ]);
    const step = (1000 * range) / 2 ** bits;
    return [
      sort(
        rand,
        "Is it set by the hardware or by the software?",
        {
          Hardware: [
            "The highest number of samples per second",
            "The number of bits of a value",
            "The number of channels",
          ],
          Software: [
            "The look of the front panel",
            "The alarm at 80 °C",
            "The list of the frequencies in the signal",
          ],
        },
        "The card fixes what can come in. Everything that happens to the numbers afterwards is software.",
      ),
      number(
        `A card reads ${ch} channels, each ${rate} 000 times in a second. Each value has 2 bytes. How many kilobytes per second go to the computer? (1 kilobyte = 1000 bytes)`,
        ch * rate * 2,
        "kB/s",
        `$${ch} \\times ${rate} \\times 2 = ${ch * rate * 2}$ kB/s.`,
      ),
      number(
        `A card takes ${fs} 000 samples per second from one channel. Below which frequency must the signal stay, in kHz?`,
        fs / 2,
        "kHz",
        `Half of the sampling frequency: $\\frac{${fs}}{2} = ${fs / 2}$ kHz. No software can move this limit.`,
      ),
      number(
        `A card with ${bits} bits measures from 0 to ${range} V. How big is its smallest step, in mV?`,
        step,
        "mV",
        `$\\frac{${range}\\text{ V}}{2^{${bits}}} = ${Number(step.toPrecision(3))}$ mV.`,
      ),
      sort(
        rand,
        "VXI or PXI?",
        {
          VXI: [
            "Comes from the VME bus",
            "Big cards with room for shielding",
            "The older standard",
          ],
          PXI: [
            "Comes from the PCI bus",
            "Smaller and cheaper",
            "More new products",
          ],
        },
        "V stands for VME, and P for PCI, the bus of the personal computer.",
      ),
      order(
        rand,
        "Put the way of a signal in a virtual instrument in order.",
        [
          "Sensor",
          "Signal conditioner",
          "Data acquisition card",
          "Program on the computer",
          "Graph on the front panel",
        ],
        "The signal is first cleaned, then turned into numbers. From there on, all is software.",
      ),
      choice(
        rand,
        "A factory gets a new product, and its test has to change. Where does a virtual instrument save the most?",
        [
          "Only the program changes, the hardware stays",
          "It needs no sensors any more",
          "It never has to be calibrated",
          "It measures faster than any other instrument",
        ],
        "The same sensors and cards are used again. A conventional system would need another instrument.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "What is a virtual instrument? Draw the way of a signal through it, and compare it with a conventional instrument in four points.",
      guide: [
        [
          1,
          "A computer with software that the user chooses, together with general measuring hardware, works as the instrument",
        ],
        [
          1,
          "Sensor, signal conditioner, DAQ card, computer with a front panel",
        ],
        [
          2,
          "Who sets the job: maker or user. Main part: hardware or software. New job: new box or new program. Data: read by eye, or saved and sent",
        ],
      ],
      figure: { label: "The way of the signal.", draw: way },
    }),
    () => ({
      ask: "A maker of car electronics needs one test system with a meter, a scope and 40 switches, all started together. Explain why cards in a frame fit better than single boxes, and choose between VXI and PXI.",
      guide: [
        [
          1,
          "One frame shares supply, controller and backplane. It is small, and a card can be added or changed",
        ],
        [
          1,
          "The clock and trigger lines of the backplane start all cards together",
        ],
        [
          1,
          "VXI: VME bus, big cards, very good shielding, high price. PXI: PCI bus, small, fast, cheaper, many new cards",
        ],
        [
          1,
          "PXI: the signals are normal, and price and speed count. VXI would pay for high power, strong shielding, or old VXI cards",
        ],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "208c570c-214a-40cc-8cec-9f4b73d35b17",
      "320d40b0-3f6b-4567-93d1-5565d3e0030a",
      "5bc8db89-3486-4ead-acfc-a37fb5644b54",
      "d587fa30-ac4f-4edd-b3c9-f9c468ae6493",
      "13ba9f04-df05-4712-8114-2766422f3121",
      "79a94716-bd44-4dab-a032-edfb59272eed",
    ],
  },
};
export default lesson;
