import {
  arrow,
  box,
  path,
  resistor,
  source,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { flow, trace } from "./parts";

/** From the sensor to the display, with the channel on the right. */
const system: Draw = [
  box(10, 50, 170, 80, "sensor", { part: "there" }),
  arrow(180, 90, 216, 90, { part: "there" }),
  box(220, 50, 170, 80, "amplifier", { part: "there" }),
  arrow(390, 90, 426, 90, { part: "there" }),
  box(430, 50, 180, 80, "transmitter", { part: "there" }),
  arrow(520, 130, 520, 256, {
    part: "channel",
    tone: "action",
  }),
  text(500, 193, "wire or radio", {
    part: "channel",
    tone: "action",
    at: "end",
  }),
  box(430, 260, 180, 80, "receiver", { part: "here" }),
  arrow(430, 300, 394, 300, { part: "here" }),
  box(220, 260, 170, 80, "amplifier", { part: "here" }),
  arrow(220, 300, 184, 300, { part: "here" }),
  box(10, 260, 170, 80, "display", { part: "here" }),
];

/** Two wires between a sender and a receiver, with what is sent on them. */
const lineOf = (sent: string, end: string): Draw => [
  source(90, 80, 220, sent, { down: true, part: "sender" }),
  resistor(90, 80, 390, "R_w", { part: "wires" }),
  resistor(90, 300, 390, "R_w", { other: true, part: "wires" }),
  resistor(480, 80, 220, end, { down: true, part: "receiver" }),
];

const carrier = 24;
const angle = (x: number) => ((x - 130) / 510) * 2 * Math.PI;

const lesson: Lesson = {
  id: "telemetry",
  course: "MTE 2205",
  title: "Telemetry: measuring from far away",
  topics: [
    "Methods of data transmission",
    "DC/AC telemetry system and digital data transmission",
  ],
  asked:
    "Every final since 2015 asks it, most with two or three parts of 3 to 5 marks: voltage against current, radio, satellite or digital. The class test of 2025 gave 12 marks for the errors of a line.",
  recap: "write",
  stages: {
    system: {
      label:
        "A telemetry system. Sensor, amplifier and transmitter stand at the far place. A wire or a radio path leads to receiver, amplifier and display.",
      draw: system,
    },
    voltage: {
      label:
        "A sender with the voltage v 1 and two wires with the resistance R w each lead to the receiver R r. The voltage v 2 arrives there.",
      draw: [
        lineOf("v_1", "R_r"),
        path("M566 90V290", { part: "receiver" }),
        path("M558 104L566 90L574 104M558 276L566 290L574 276", {
          part: "receiver",
        }),
        text(588, 190, "v_2", {
          part: "receiver",
          tone: "action",
          at: "start",
        }),
        text(285, 190, "lost on the wires", { part: "lost", tone: "action" }),
        arrow(285, 168, 285, 104, { part: "lost", tone: "action" }),
        arrow(285, 212, 285, 276, { part: "lost", tone: "action" }),
      ],
    },
    current: {
      label:
        "A sender with a current of 4 to 20 milliamperes in one loop with both wires and a receiver of 250 ohms.",
      draw: [
        lineOf("i", "250 Ω"),
        flow(130, 120, 440, 120, {
          part: "same",
          tone: "action",
        }),
        flow(440, 260, 130, 260, {
          part: "same",
          tone: "action",
        }),
        text(285, 190, "4 to 20 mA", { part: "same", tone: "action" }),
      ],
    },
    scale: {
      label:
        "A scale of the current. 4 milliamperes stand for zero, 20 for the full value. At 0 the wire is broken.",
      draw: [
        path("M80 200H620", { part: "scale" }),
        [
          [80, "0"],
          [188, "4"],
          [404, "12"],
          [620, "20"],
        ].map(([x, name]) => [
          path(`M${x} 188v24`, { part: "scale" }),
          text(Number(x), 162, `${name}`, { part: "scale" }),
        ]),
        text(80, 246, "broken", { part: "broken", tone: "action" }),
        text(188, 290, "0 %", { part: "value" }),
        text(404, 290, "50 %", { part: "value" }),
        text(620, 290, "100 %", { part: "value" }),
        text(560, 116, "mA", { part: "scale" }),
        path("M188 256H620", { part: "value" }),
      ],
    },
    waves: {
      label:
        "Three waves. The value moves slowly. In AM the height of a fast wave follows it. In FM the height stays, and the wave gets denser where the value is high.",
      draw: [
        text(8, 60, "value", { part: "value", at: "start" }),
        trace((x) => [x, 60 - 34 * Math.sin(angle(x))], 130, 640, {
          part: "value",
          tone: "action",
        }),
        text(8, 190, "AM", { part: "am", at: "start" }),
        trace(
          (x) => [
            x,
            190 -
              28 *
                (1 + 0.75 * Math.sin(angle(x))) *
                Math.sin(carrier * angle(x)),
          ],
          130,
          640,
          { part: "am" },
          700,
        ),
        text(8, 330, "FM", { part: "fm", at: "start" }),
        trace(
          (x) => [
            x,
            330 -
              40 * Math.sin(carrier * angle(x) + 14 * (1 - Math.cos(angle(x)))),
          ],
          130,
          640,
          { part: "fm" },
          700,
        ),
      ],
    },
    digital: {
      label:
        "A digital system: sample and hold with ADC, shift register and transmitter. Below, the pulses 1, 0, 1, 1, 0 with noise on them.",
      draw: [
        box(20, 40, 180, 80, "S/H, ADC", { part: "blocks" }),
        arrow(200, 80, 236, 80, { part: "blocks" }),
        box(240, 40, 180, 80, ["shift", "register"], { part: "blocks" }),
        arrow(420, 80, 456, 80, { part: "blocks" }),
        box(460, 40, 190, 80, "transmitter", { part: "blocks" }),
        trace(
          (x) => {
            const bit = [1, 0, 1, 1, 0][
              Math.min(4, Math.floor((x - 90) / 100))
            ];
            return [
              x,
              310 -
                100 * bit +
                9 * Math.sin(x * 0.7) +
                7 * Math.sin(x * 1.9 + 1),
            ];
          },
          90,
          590,
          { part: "bits", tone: "action" },
          500,
        ),
        path("M60 260H620", { part: "bits", dashed: true, tone: "soft" }),
        ["1", "0", "1", "1", "0"].map((bit, i) =>
          text(140 + i * 100, 366, bit, { part: "bits" }),
        ),
      ],
    },
    satellite: {
      label:
        "A far station sends up to a satellite on the frequency f 1. The satellite sends down to the ground station on another frequency f 2.",
      draw: [
        box(280, 30, 120, 60, [], { part: "sat", tone: "action" }),
        path("M280 60H190M400 60H490M190 40V80H250V40ZM490 40V80H430V40Z", {
          part: "sat",
          tone: "action",
        }),
        text(340, 122, "satellite", { part: "sat", tone: "action" }),
        path(
          "M72 290A44 44 0 0 1 134 228M103 259L116 246M103 259V310M80 310H126",
          {
            part: "far",
          },
        ),
        path(
          "M608 290A44 44 0 0 0 546 228M577 259L564 246M577 259V310M554 310H600",
          { part: "near" },
        ),
        arrow(134, 226, 262, 104, { part: "far" }),
        arrow(418, 104, 544, 224, { part: "near" }),
        text(170, 146, "f_1", { part: "far" }),
        text(512, 146, "f_2", { part: "near" }),
        text(110, 346, "far station", { part: "far" }),
        text(560, 346, "ground station", { part: "near" }),
      ],
    },
    choose: {
      head: ["Way", "Reaches", "Problem"],
      rows: [
        ["Voltage", "300 m", "line drop"],
        ["Current", "kilometres", "needs a wire"],
        ["Radio", "near, no wire", "noise"],
        ["Satellite", "everywhere", "price, delay"],
      ],
    },
    write: {
      steps: [
        "Sensor, transmitter, channel, receiver",
        "Voltage: loses $\\frac{R_{loop}}{R_{loop} + R_r}$",
        "Current: 4 to 20 mA, same everywhere",
        "AM: height. FM: frequency, less noise",
        "Digital: ADC, shift register, pulses",
        "Satellite: up on $f_1$, down on $f_2$",
        "Spoiled by noise, distance, leaks, bandwidth",
      ],
    },
  },
  scenes: [
    {
      id: "far",
      title: "The value is not here",
      lines: [
        {
          say: "A pump works in the desert, or a sensor turns with a shaft. Nobody can stand beside it and read the value.",
          cue: "system:there",
        },
        {
          say: "Telemetry measures there, and shows it here. The value goes over a wire or by radio, and a receiver brings it to a display.",
          cue: "system",
        },
      ],
    },
    {
      id: "voltage",
      title: "Sending a voltage",
      lines: [
        {
          say: "The simplest way is a voltage on two wires. But the wires have resistance too, and some of the voltage is lost on them.",
          cue: "voltage:wires,lost",
        },
        {
          say: "Wires and receiver share the voltage. So the error is the resistance of both wires, over the whole loop.",
          cue: "voltage:wires,receiver",
          formula: "\\text{error} = \\dfrac{R_{loop}}{R_{loop} + R_r}",
        },
        {
          say: "A receiver with a high resistance makes it small. Still, this works only up to about three hundred metres.",
          cue: "voltage:receiver",
        },
      ],
      stop: {
        question:
          "A line is 500 m long, and each wire has 0.02 Ω per metre. The receiver has 5 kΩ. How big is the error?",
        choices: ["0.4%", "0.2%", "4%", "0.002%"],
        answer: 0,
        because:
          "The current goes there and back: $2 \\times 500 \\times 0.02 = 20$ Ω. Then $\\frac{20}{5020} = 0.4$%. With only one wire you would get 0.2%.",
      },
    },
    {
      id: "current",
      title: "Sending a current",
      lines: [
        {
          say: "A current is the same everywhere in one loop. So send a current, and the resistance of the wires does no harm.",
          cue: "current:same,wires",
        },
        {
          say: "The common range is four to twenty milliamperes. A resistor of two hundred fifty ohms makes one to five volts of it.",
          text: "The common range is 4 to 20 mA. A resistor of 250 Ω makes 1 to 5 V of it.",
          cue: "current:same,receiver",
        },
        {
          say: "Why does it start at four? A value of zero still gives a current. If there is none at all, a wire is broken.",
          cue: "scale:broken,value,scale",
        },
        {
          say: "Only a tiny current leaks from wire to wire through the insulation. Its share is the loop resistance, over the resistance of the insulation.",
          cue: "current:wires,receiver",
          formula:
            "\\text{error} \\approx \\dfrac{R_{loop} + R_r}{R_{insulation}}",
        },
        {
          say: "But the supply must have enough voltage to drive twenty milliamperes through the whole loop.",
          text: "But the supply must have enough voltage to drive 20 mA through the whole loop.",
          cue: "current:sender,wires,receiver",
          formula: "V = 20\\text{ mA} \\times (R_{loop} + R_r)",
        },
      ],
      stop: {
        question:
          "A loop of 4 to 20 mA stands for 0 to 10 bar. It shows 8 mA. What is the pressure?",
        choices: ["2.5 bar", "4 bar", "5 bar", "3.2 bar"],
        answer: 0,
        because:
          "Take away the 4 mA first: $\\frac{8 - 4}{16} \\times 10 = 2.5$ bar. The span is 16 mA, not 20.",
      },
    },
    {
      id: "radio",
      title: "Without a wire",
      lines: [
        {
          say: "By radio, the value rides on a much faster wave, the carrier. In AM it changes the height. That is simple, but noise changes the height too.",
          cue: "waves:value,am",
        },
        {
          say: "In FM it changes the frequency, and the height stays. Noise does little harm, but the signal needs more bandwidth.",
          cue: "waves:value,fm",
        },
        {
          say: "A digital system takes samples, and an ADC turns each one into bits. A shift register sends them one after the other.",
          cue: "digital:blocks",
        },
        {
          say: "Noise has to be very strong to turn a one into a zero. So the number arrives exactly as it was sent.",
          cue: "digital:bits",
        },
        {
          say: "Very far away, a satellite helps. It takes the signal on one frequency, makes it strong, and sends it down on another one.",
          cue: "satellite:far,sat,near",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Start with the block diagram, from the sensor to the display. It fits every kind of telemetry.",
          cue: "write:1",
        },
        {
          say: "Then choose the way by three questions. How far is it, can a wire go there, and how strong is the noise?",
          cue: "choose",
        },
        {
          say: "For a line, count both wires, and work out the error of the voltage. Then compare it with the current loop.",
          cue: "write:3",
        },
        {
          say: "For radio, draw the wave, and give one good and one bad point.",
          cue: "write:6",
        },
        {
          say: "And what can spoil the value on its way? Noise, a long line, leaks, too little bandwidth, and for radio also hills and rain.",
          cue: "write:7",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [len, ohm] = rand.of([
      [200, 0.05],
      [300, 0.04],
      [600, 0.02],
      [250, 0.03],
    ]);
    const kilo = rand.of([2, 4, 8]);
    const loop = Number((2 * len * ohm).toFixed(3));
    const lost = (100 * loop) / (loop + kilo * 1000);
    const [top, unit, what] = rand.of([
      [200, "°C", "temperature"],
      [50, "bar", "pressure"],
      [8, "m", "level"],
    ] as [number, string, string][]);
    const ma = rand.of([6, 10, 14, 16]);
    const share = (ma - 4) / 16;
    const want = rand.of([0.25, 0.375, 0.75]);
    const out = rand.of([8, 12, 18]);
    const small = rand.of([10, 15, 30]);
    return [
      number(
        `A sensor is ${len} m away. Each of its two wires has ${ohm} Ω per metre. How big is the resistance of the whole line, in Ω?`,
        loop,
        "Ω",
        `The current goes there and back: $2 \\times ${len} \\times ${ohm} = ${loop}$ Ω.`,
      ),
      number(
        `A line with ${loop} Ω in all carries a voltage to a receiver of ${kilo} kΩ. How big is the error, in percent?`,
        lost,
        "%",
        `$\\frac{${loop}}{${loop} + ${kilo * 1000}} \\times 100 = ${Number(lost.toPrecision(3))}$%.`,
      ),
      number(
        `A loop of 4 to 20 mA stands for a ${what} from 0 to ${top} ${unit}. It shows ${ma} mA. What is the ${what}, in ${unit}?`,
        share * top,
        unit,
        `$\\frac{${ma} - 4}{16} \\times ${top} = ${Number((share * top).toFixed(3))}$ ${unit}.`,
      ),
      number(
        `A loop of 4 to 20 mA stands for a ${what} from 0 to ${top} ${unit}. It has to send ${want * top} ${unit}. Which current flows, in mA?`,
        4 + 16 * want,
        "mA",
        `$4 + 16 \\times \\frac{${want * top}}{${top}} = ${4 + 16 * want}$ mA.`,
      ),
      number(
        `A current of ${out} mA flows through the 250 Ω of a receiver. Which voltage does it show, in volts?`,
        out / 4,
        "V",
        `$${out} \\times 10^{-3} \\times 250 = ${out / 4}$ V.`,
      ),
      number(
        `Two wires together have ${small} Ω. A voltage signal may lose at most 0.5%. How many kΩ does the receiver need at least?`,
        (small * 199) / 1000,
        "kΩ",
        `$\\frac{${small}}{${small} + R_r} = 0.005$ gives $R_r = ${small} \\times 199 = ${small * 199}$ Ω, which is ${(small * 199) / 1000} kΩ.`,
      ),
      choice(
        rand,
        "The meter of a 4 to 20 mA loop falls to 0 mA. What does that tell you?",
        [
          "The wire is broken, or the sender has no supply",
          "The measured value is zero",
          "The line is too long",
          "The receiver has too much resistance",
        ],
        "A value of zero would give 4 mA. This is why the range does not start at 0.",
      ),
      sort(
        rand,
        "AM or FM?",
        {
          AM: [
            "The height of the carrier follows the value",
            "Noise goes straight into the value",
          ],
          FM: [
            "The height of the carrier stays the same",
            "Needs more bandwidth",
            "The waves get denser and wider apart",
          ],
        },
        "A stands for amplitude, the height, and F for frequency. Most noise changes the height.",
      ),
      order(
        rand,
        "A digital telemetry system sends one value. Put its parts in order.",
        [
          "Sensor and amplifier",
          "Sample and hold",
          "ADC",
          "Shift register that sends bit after bit",
          "Transmitter",
          "Receiver that builds the number again",
        ],
        "The ADC gives all bits at once. The shift register puts them in a row, because there is only one channel.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [len, ohm, kilo] = rand.of([
        [600, 0.015, 3],
        [400, 0.02, 8],
        [900, 0.01, 2],
      ]);
      const loop = Number((2 * len * ohm).toFixed(3));
      const lost = Number(((100 * loop) / (loop + kilo * 1000)).toPrecision(3));
      const good = lost < 0.5;
      return {
        ask: `The level of a water tank is read ${len} m away from it. Each wire of the line has ${ohm} Ω per metre. A voltage signal would end in a receiver of ${kilo} kΩ, and the reading may be wrong by 0.5%. Is the voltage signal good enough? Compare it with a loop of 4 to 20 mA, and choose.`,
        guide: [
          [
            1,
            `Both wires: $R_{loop} = 2 \\times ${len} \\times ${ohm} = ${loop}$ Ω`,
          ],
          [
            2,
            `Error $= \\frac{${loop}}{${loop} + ${kilo * 1000}} \\times 100 = ${lost}$%. This is ${good ? "below" : "above"} 0.5%, so it ${good ? "would do" : "is not good enough"}`,
          ],
          [
            1,
            "In the loop the current is the same everywhere. Only the leakage through the insulation is lost, far less than 0.1%",
          ],
          [
            1,
            "Choose the current loop: no error from the wires, little noise, and a broken wire shows as 0 mA",
          ],
        ],
      };
    },
    () => ({
      ask: "A sensor sits on a turning shaft, and a computer stands five metres away. Draw the blocks of a telemetry system for it, and explain why FM or digital pulses are better here than AM.",
      guide: [
        [
          1,
          "A wire is impossible and the way is short, so take short range radio",
        ],
        [
          1,
          "Shaft: sensor, amplifier, modulator, transmitter with a battery and an antenna",
        ],
        [1, "Computer: antenna, receiver, demodulator, display"],
        [
          1,
          "Noise changes the height of a wave. AM carries the value in the height, FM in the frequency, and pulses only have to be told apart as 1 and 0",
        ],
      ],
      figure: { label: "The blocks of a telemetry system.", draw: system },
    }),
  ],
  past: {
    test: ["0c9ce657-4fc1-43f5-8568-7c00972f89d9"],
    final: [
      "02455d3d-e301-4f0e-8b63-3e01717fe228",
      "672fc34b-b750-4541-8bc7-cba39421cdb4",
      "e4f15505-b299-45da-ae62-baa4bf660db3",
      "04695193-8887-4129-9e01-f0954f8d1afa",
      "289fed49-2c77-44a7-b97f-996a240fd387",
      "ea06430a-f462-413a-ac1b-c59ebc35b701",
    ],
  },
};
export default lesson;
