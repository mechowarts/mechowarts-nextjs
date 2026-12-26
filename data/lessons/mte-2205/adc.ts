import {
  arrow,
  box,
  capacitor,
  dot,
  ground,
  line,
  path,
  resistor,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { amp } from "./parts";

/** Seven comparators, from 7 V at the top to 1 V, and the input 5.4 V. */
const flash: Draw = [
  text(114, 4, "V_{ref} = 8 V", { part: "ladder", small: true, at: "start" }),
  path("M90 3V13", { part: "ladder" }),
  Array.from({ length: 8 }, (_, i) => {
    const top = 3 + i * 48;
    return [
      path(`M90 ${top}v11M90 ${top + 37}v11M82 ${top + 11}h16v26h-16z`, {
        part: "ladder",
      }),
    ];
  }),
  ground(90, 387, { part: "ladder" }),
  path("M160 398V69", { part: "in" }),
  text(196, 398, "5.4 V", { part: "in", tone: "action", at: "start" }),
  line(160, 398, 190, 398, { part: "in" }),
  Array.from({ length: 7 }, (_, i) => {
    const y = 60 + i * 48;
    const on = 7 - i <= 5;
    const part = on ? "on" : "off";
    return [
      dot(90, y - 9, { part: "ladder" }),
      text(72, y - 9, `${7 - i}`, { part: "ladder", small: true, at: "end" }),
      line(90, y - 9, 214, y - 9, { part: "ladder" }),
      dot(160, y + 9, { part: "in" }),
      line(160, y + 9, 214, y + 9, { part: "in" }),
      path(`M214 ${y - 20}V${y + 20}L256 ${y}Z`, { part: `compare ${part}` }),
      path(`M256 ${y}H300M346 ${y}H396`, { part }),
      text(323, y, on ? "1" : "0", {
        part,
        tone: on ? "action" : undefined,
      }),
    ];
  }),
  box(400, 40, 150, 328, ["priority", "encoder"], { part: "code" }),
  arrow(550, 204, 592, 204, { part: "code" }),
  text(630, 204, "101", { part: "code", tone: "action" }),
];

/** The loop of comparator, register and DAC. */
const loop: Draw = [
  text(66, 85, "v_i", { part: "in", tone: "action" }),
  line(92, 85, 140, 85, { part: "in" }),
  amp(230, 110, { plusUp: true, part: "compare" }),
  arrow(230, 110, 286, 110, { part: "compare" }),
  box(290, 60, 170, 100, ["register", "(SAR)"], { part: "sar" }),
  arrow(460, 110, 560, 110, { part: "sar" }),
  text(608, 110, "code", { part: "sar", tone: "action" }),
  arrow(375, 160, 375, 246, { part: "dac" }),
  box(290, 250, 170, 90, "DAC", { part: "dac" }),
  path("M290 295H90V135H136", { part: "dac" }),
  text(186, 326, "trial", { part: "dac", tone: "action" }),
  text(510, 295, "V_{ref}", { part: "dac" }),
  arrow(480, 295, 464, 295, { part: "dac" }),
];

/** The dual ramp converter: switch, integrator, comparator and counter. */
const dual: Draw = [
  text(48, 120, "V_{in}", { part: "switch", tone: "action" }),
  line(78, 120, 112, 120, { part: "switch" }),
  dot(112, 120, { part: "switch" }),
  text(42, 220, "\u2212V_{ref}", { part: "switch", tone: "action" }),
  line(86, 220, 112, 220, { part: "switch" }),
  dot(112, 220, { part: "switch" }),
  path("M165 170L118 125", { part: "switch", tone: "action" }),
  dot(165, 170, { part: "switch" }),
  resistor(165, 170, 110, "R", { part: "integrator" }),
  line(275, 170, 300, 170, { part: "integrator" }),
  amp(390, 195, { part: "integrator" }),
  dot(280, 170, { part: "integrator" }),
  path("M280 170V80", { part: "integrator" }),
  capacitor(280, 80, 140, "C", { part: "integrator", tone: "action" }),
  path("M420 80V195", { part: "integrator" }),
  dot(420, 195, { part: "integrator" }),
  path("M300 220H280V236", { part: "integrator" }),
  ground(280, 236, { part: "integrator" }),
  line(390, 195, 460, 195, { part: "integrator" }),
  amp(550, 220, { part: "stop" }),
  path("M460 245H440V260", { part: "stop" }),
  ground(440, 260, { part: "stop" }),
  path("M550 220H600V306", { part: "stop" }),
  arrow(600, 280, 600, 306, { part: "stop" }),
  box(520, 310, 150, 62, "counter", { part: "stop" }),
  arrow(516, 341, 434, 341, { part: "stop" }),
  text(385, 341, "code", { part: "stop", tone: "action" }),
];

const trials = [16, 24, 20, 22, 21];
const kept = [1, 0, 1, 0, 1];

/** The capacitor of the dual ramp converter, for a big and a small input. */
const ramp: Draw = [
  arrow(80, 320, 640, 320, { part: "axis" }),
  arrow(80, 320, 80, 30, { part: "axis" }),
  text(96, 24, "voltage of C", { part: "axis", at: "start" }),
  path("M80 320L280 90", { part: "up" }),
  path("M280 90L560 320", { part: "down", tone: "action" }),
  path("M80 320L280 214", { part: "small up", dashed: true }),
  path("M280 214L409 320", { part: "small down", dashed: true }),
  path("M280 70V332", { part: "up", dashed: true, tone: "soft" }),
  text(180, 356, "T_1 fixed", { part: "up" }),
  text(420, 356, "T_2 counted", { part: "down", tone: "action" }),
  text(160, 130, "big v_i", { part: "up" }),
  text(452, 296, "small", { part: "small", small: true }),
];

const lesson: Lesson = {
  id: "adc",
  course: "MTE 2205",
  title: "From voltage to number: the ADC",
  topics: ["A/D and D/A converters", "Analog to digital signal conversion"],
  asked:
    "Class tests of 2021, 2022, 2023 and 2025 had it, mostly the whole conversion by successive approximation, for 7 to 10 marks. Finals ask flash or dual ramp for 3 or 4 marks.",
  recap: "write",
  stages: {
    ruler: {
      label:
        "A voltage of 5.4 volts beside a scale with steps of one volt. It reaches step five, and the number is 101.",
      draw: [
        path("M200 380V40", { part: "scale" }),
        Array.from({ length: 8 }, (_, i) => [
          path(`M188 ${380 - i * 44}h24`, { part: "scale" }),
          text(170, 380 - i * 44, String(i), {
            part: "scale",
            small: true,
            at: "end",
          }),
        ]),
        path("M260 380V142H320V380Z", { part: "volt", tone: "action" }),
        text(290, 112, "5.4 V", { part: "volt", tone: "action" }),
        path("M212 160H330", { part: "code", dashed: true }),
        arrow(330, 160, 440, 160, { part: "code" }),
        text(500, 160, "101", { part: "code" }),
        text(370, 270, "0.4 V is lost", { part: "rest", at: "start" }),
      ],
    },
    flash: {
      label:
        "A flash ADC with 3 bits. Eight equal resistors make seven marks from 1 to 7 volts. Seven comparators compare the input 5.4 volts with them. The lower five give 1, and the encoder gives 101.",
      draw: flash,
    },
    loop: {
      label:
        "A comparator compares the input with a trial voltage. The register sets the bits, and a DAC turns them into the trial voltage.",
      draw: loop,
    },
    search: {
      label:
        "The trial voltage in five steps: 16, 24, 20, 22 and 21 volts. It closes in on the input of 21 volts. The bits are 1, 0, 1, 0, 1.",
      draw: [
        path("M100 20V340H610", { part: "axis" }),
        path("M100 130H610", { part: "input", dashed: true }),
        text(84, 130, "21 V", { part: "input", at: "end" }),
        trials.map((v, i) => {
          const y = 340 - v * 10;
          const last = i ? 340 - trials[i - 1] * 10 : 340;
          return [
            path(`M${100 + i * 100} ${last}V${y}h100`, {
              part: `t${i + 1}`,
              tone: "action",
            }),
            text(150 + i * 100, y + (v > 21 ? -22 : 26), String(v), {
              part: `t${i + 1}`,
              tone: "action",
            }),
            text(150 + i * 100, 374, String(kept[i]), { part: `t${i + 1}` }),
          ];
        }),
      ],
    },
    steps: {
      head: ["Bit", "Trial", "Trial $\\le$ 21?", "Keep"],
      rows: [
        ["16", "16", "yes", "1"],
        ["8", "24", "no", "0"],
        ["4", "20", "yes", "1"],
        ["2", "22", "no", "0"],
        ["1", "21", "yes", "1"],
      ],
    },
    dual: {
      label:
        "A dual ramp converter. A switch puts the input or the negative reference on an integrator, an op-amp with the resistor R and the capacitor C in its feedback. A comparator stops a counter, which gives the code.",
      draw: dual,
    },
    ramp: {
      label:
        "The voltage of an integrator over time. It climbs for a fixed time T 1, steeper for a bigger input. Then it falls with a fixed slope, and the time T 2 until zero is counted.",
      draw: ramp,
    },
    compare: {
      head: ["Type", "Needs", "Best at"],
      rows: [
        ["Flash", "$2^n - 1$ comparators", "speed"],
        ["SAR", "$n$ trials", "sensors"],
        ["Dual ramp", "much time", "low noise"],
      ],
    },
    write: {
      steps: [
        "Resolution: smallest change it sees",
        "Flash: $2^n - 1$ comparators at once",
        "SAR: choose $n$ so that $2^n - 1 \\ge V_{in}$",
        "SAR: keep a bit if it is not too much",
        "Dual ramp: $V_{in} = V_{ref}\\,T_2/T_1$",
      ],
    },
  },
  scenes: [
    {
      id: "ruler",
      title: "Reading a scale",
      lines: [
        {
          say: "You read a voltage on a scale with whole steps. It lies a little above five, so you write five.",
          cue: "ruler:scale,volt",
        },
        {
          say: "An analog to digital converter does the same, and writes the number in bits. What lies between two steps is lost.",
          cue: "ruler:code,rest,volt",
        },
        {
          say: "One step is the resolution. More bits make it finer.",
          cue: "ruler:scale,rest",
          formula: "\\text{step} = \\dfrac{V_{ref}}{2^n}",
        },
      ],
    },
    {
      id: "flash",
      title: "Flash: ask everybody at once",
      lines: [
        {
          say: "The fastest way has one comparator for every mark on the scale. Equal resistors make the marks.",
          cue: "flash:ladder,compare",
        },
        {
          say: "The input goes to the plus side of all of them, and each mark to a minus side. Those whose mark lies below it say one, and the others say zero.",
          cue: "flash:in,on,off",
        },
        {
          say: "An encoder takes the highest one, and writes its number in bits. Here it is five.",
          cue: "flash:code,on",
        },
        {
          say: "It is done in one step. But each bit more doubles the comparators. And an input above the top mark still gives only ones.",
          cue: "flash:compare,code",
          formula: "2^n - 1\\text{ comparators}",
        },
      ],
      stop: {
        question: "How many comparators does a flash ADC with 6 bits need?",
        choices: ["63", "64", "6", "31"],
        answer: 0,
        because:
          "$2^6 - 1 = 63$. There are 64 codes, but the code zero needs no comparator.",
      },
    },
    {
      id: "sar",
      title: "Guess, and halve the rest",
      lines: [
        {
          say: "Successive approximation needs only one comparator. It guesses, like you guess a number between zero and thirty one.",
          cue: "loop:in,compare",
        },
        {
          say: "The register sets one bit, and a DAC turns it into a trial voltage. The comparator says whether this is too much.",
          cue: "loop:sar,dac,compare",
        },
        {
          say: "First choose the bits. For twenty one volts in steps of one volt, five bits are enough, because they reach thirty one.",
          text: "First choose the bits. For 21 V in steps of 1 V, five bits are enough, because they reach 31.",
          cue: "search:input,axis",
          formula: "2^n - 1 \\ge V_{in}",
        },
        {
          say: "Start with the biggest bit. Sixteen is not too much, so keep it. Add eight: twenty four is too much, so take it off again.",
          cue: "search:t1,t2,input",
        },
        {
          say: "Go on with four, two and one. Each trial halves the distance. After five trials you have the number.",
          cue: "steps",
        },
      ],
      stop: {
        question:
          "A 4 bit converter with steps of 1 V gets 6 V. What do its first two trials give?",
        choices: [
          "8 V: 0, then 4 V: 1",
          "8 V: 1, then 12 V: 0",
          "1 V: 1, then 2 V: 1",
          "8 V: 0, then 12 V: 0",
        ],
        answer: 0,
        because:
          "8 is more than 6, so this bit goes back to 0. Then 4 alone is tried, and it stays. The code will be 0110.",
      },
    },
    {
      id: "ramp",
      title: "Dual ramp: count the time",
      lines: [
        {
          say: "The dual ramp converter has an integrator, an op-amp with a capacitor in its feedback. A switch gives it first the input, and then the reference.",
          cue: "dual:switch,integrator",
        },
        {
          say: "The input charges the capacitor, always for the same time. A bigger input climbs higher.",
          cue: "ramp:up,small,axis",
        },
        {
          say: "Then the reference discharges it, always with the same slope. A counter measures how long that takes.",
          cue: "ramp:down,axis",
          formula: "V_{in} = V_{ref}\\,\\dfrac{T_2}{T_1}",
        },
        {
          say: "At zero the comparator switches, and stops the counter. Its count is the number.",
          cue: "dual:stop",
        },
        {
          say: "The noise averages out on the way up, and R and C cancel. So it is exact, but slow. Your multimeter works like this.",
          cue: "ramp:up,down",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Name the type and draw its blocks. Then follow one voltage through it.",
          cue: "compare",
        },
        {
          say: "For successive approximation, first show why this number of bits is enough. Then write one row for each trial.",
          cue: "write:4",
        },
        {
          say: "Add up the bits you kept. The sum must be the input again, and this is your check.",
          cue: "steps",
        },
        {
          say: "For dual ramp, draw both slopes, and mark which time is fixed.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [v, n] = rand.of([
      [40, 6],
      [100, 7],
      [18, 5],
      [9, 4],
      [150, 8],
    ]);
    const vref = rand.of([4, 8, 16]);
    const hit = rand.of([2, 3, 4, 5, 6]);
    const step = vref / 8;
    const vin = Number(((hit + 0.4) * step).toFixed(2));
    const x = rand.of([5, 9, 11, 13]);
    const code = (value: number) => value.toString(2).padStart(4, "0");
    const t1 = rand.of([10, 20, 40]);
    const part = rand.of([0.3, 0.6, 0.8]);
    const ref = rand.of([2, 5, 10]);
    const bits = rand.of([4, 7, 8]);
    const [y, third] = rand.of([
      [45, 40],
      [58, 56],
      [36, 40],
      [27, 24],
    ]);
    return [
      number(
        `A successive approximation converter with steps of 1 V has to read ${v} V. How many bits does it need?`,
        n,
        "",
        `$2^{${n}} - 1 = ${2 ** n - 1}$ is enough, and $2^{${n - 1}} - 1 = ${2 ** (n - 1) - 1}$ is not.`,
        0.1,
      ),
      number(
        `A 3 bit flash ADC has $V_{ref}$ = ${vref} V, and its input is ${vin} V. How many comparators give 1?`,
        hit,
        "",
        `One step is $\\frac{${vref}}{8} = ${step}$ V, and $\\frac{${vin}}{${step}} = ${hit + 0.4}$. So ${hit} marks lie below the input.`,
        0.1,
      ),
      number(
        `How many comparators does a flash ADC with ${bits} bits need?`,
        2 ** bits - 1,
        "",
        `$2^{${bits}} - 1 = ${2 ** bits - 1}$.`,
        0.1,
      ),
      choice(
        rand,
        `A 4 bit converter with steps of 1 V reads ${x} V. Which code does it give?`,
        [code(x), code(x + 1), code(x - 1), code(15 - x)],
        `Add the bits you keep: ${[8, 4, 2, 1].filter((bit) => x & bit).join(" + ")} = ${x}. The bits are worth 8, 4, 2 and 1.`,
      ),
      number(
        `A converter with 6 bits and steps of 1 V reads ${y} V. How big is its third trial, in volts?`,
        third,
        "V",
        `${[
          `32 is ${y >= 32 ? "kept" : "too much"}`,
          `${(y >= 32 ? 32 : 0) + 16} is ${y >= (y >= 32 ? 48 : 16) ? "kept" : "too much"}`,
        ].join(", then ")}. With the bit of 8, the third trial is ${third} V.`,
      ),
      number(
        `A dual ramp converter climbs for ${t1} ms. With $V_{ref}$ = ${ref} V it needs ${Number((t1 * part).toFixed(1))} ms to come down. How big was the input, in volts?`,
        ref * part,
        "V",
        `$V_{in} = V_{ref}\\frac{T_2}{T_1} = ${ref} \\times \\frac{${Number((t1 * part).toFixed(1))}}{${t1}} = ${Number((ref * part).toFixed(2))}$ V.`,
      ),
      sort(
        rand,
        "Which converter fits?",
        {
          Flash: [
            "Samples a radar signal of 500 MHz",
            "Has 255 comparators for 8 bits",
          ],
          SAR: ["Tries one bit after the other", "Needs a DAC inside"],
          "Dual ramp": [
            "Averages the noise of the mains",
            "Counts the time of a falling slope",
          ],
        },
        "Flash asks all at once, successive approximation halves the rest, and dual ramp turns a voltage into a time.",
      ),
      order(
        rand,
        "Put one trial of successive approximation in order.",
        [
          "The register sets the next bit to 1",
          "The DAC makes the trial voltage",
          "The comparator compares it with the input",
          "The bit stays 1, or goes back to 0",
        ],
        "This happens once for every bit, from the biggest one down.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [v, n] = rand.of([
        [43, 6],
        [27, 5],
        [90, 7],
        [37, 6],
      ]);
      let sum = 0;
      const rows = Array.from({ length: n }, (_, i) => {
        const bit = 2 ** (n - 1 - i);
        const keep = sum + bit <= v;
        const row = `${sum + bit}: ${keep ? 1 : 0}`;
        if (keep) sum += bit;
        return row;
      });
      return {
        ask: `A converter works by successive approximation in steps of 1 V. Its input is ${v} V. Find the number of bits, draw the blocks, and show every trial until the code is ready.`,
        guide: [
          [1, `$2^{${n}} - 1 = ${2 ** n - 1} \\ge ${v}$, so ${n} bits`],
          [
            2,
            "Comparator, register (SAR) and DAC in a loop, with clock, $V_{ref}$ and sample and hold at the input",
          ],
          [3, `Trials in volts, with the bit: ${rows.join(", ")}`],
          [
            1,
            `The code is ${v.toString(2)}. Check: ${Array.from(
              { length: n },
              (_, i) => 2 ** (n - 1 - i),
            )
              .filter((bit) => v & bit)
              .join(" + ")} = ${v}`,
          ],
        ],
        figure: { label: "The loop of the converter.", draw: loop },
      };
    },
    () => ({
      ask: "Explain how a dual ramp converter turns a voltage into a number, with a drawing of its integrator voltage. Compare it with a flash converter.",
      guide: [
        [
          1,
          "First ramp: the input charges the capacitor of an integrator for a fixed time $T_1$",
        ],
        [
          1,
          "Second ramp: the reference with the opposite sign discharges it with a fixed slope, and a counter runs until zero",
        ],
        [1, "$V_{in} = V_{ref}\\frac{T_2}{T_1}$, so the count is the voltage"],
        [
          1,
          "Dual ramp: exact, cheap, little noise, but slow. Flash: one step, but $2^n - 1$ comparators",
        ],
      ],
      figure: { label: "The voltage of the integrator.", draw: ramp },
    }),
  ],
  past: {
    test: [
      "051f02c2-3ce3-44ec-ac64-378d6af46a92",
      "49d250c7-bc69-48a3-b03c-c44410dab403",
      "26433414-d26e-4a4b-bd6e-6e0b46895ba4",
      "7bf34b4c-8f98-4b07-a2d2-c60e4e9e2503",
    ],
    final: [
      "fadc936b-f4b7-4d51-96fe-ff647dc29fda",
      "bcc24f8d-6cf4-4a4f-96fa-b36b88cb629f",
      "2337950b-011d-4445-8db4-b9c8870be345",
      "6cde4470-3baf-4c0d-a24c-aaf8169369d5",
      "a0cde99c-0ddf-433f-9b31-f2d1e6944b91",
    ],
  },
};
export default lesson;
