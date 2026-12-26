import {
  bead,
  beat,
  bridge,
  changes,
  lvdt,
  trace,
} from "@/data/lessons/mte-2205/parts";
import { line, path, text } from "../draw";
import type { Play } from "../types";

/** By the id of the lesson. */
export const plays: Record<string, Play> = {
  "measurement-errors": {
    knobs: [
      {
        id: "e",
        name: "Uncertainty of E",
        unit: "%",
        from: 0,
        to: 3,
        step: 0.1,
        start: 2,
      },
      {
        id: "r",
        name: "Uncertainty of R",
        unit: "%",
        from: 0,
        to: 6,
        step: 0.5,
        start: 2,
      },
    ],
    goals: [
      {
        ask: "$P = E^2/R$, and $R$ stays at 2%. Bring the power under 2.5%.",
        hint: "Only $E$ is left. It counts twice, so it has to be much better than 2%.",
        done: ({ e, r }) => r === 2 && Math.hypot(2 * e, r) < 2.5,
      },
      {
        ask: "Leave $E$ at 1%. How good must $R$ be, so that the power is under 2.1%?",
        hint: "The short side of the triangle hardly changes the long one. Make $R$ smaller than 1%.",
        done: ({ e, r }) =>
          Math.abs(e - 1) < 0.01 && Math.hypot(2 * e, r) < 2.1,
      },
      {
        ask: "Make $E$ and $R$ equally important, with a total near 4.2%.",
        hint: "Both short sides have the same length when $R$ has twice the percent of $E$.",
        done: ({ e, r }) =>
          Math.abs(2 * e - r) < 0.15 &&
          Math.abs(Math.hypot(2 * e, r) - 4.24) < 0.2,
      },
    ],
    show: ({ e, r }) => {
      const right = 110 + 2 * e * 50;
      const top = 340 - r * 50;
      const total = Math.hypot(2 * e, r);
      return {
        label: `A right triangle with a side of ${(2 * e).toFixed(1)}% from E and a side of ${r.toFixed(1)}% from R. The long side is ${total.toFixed(1)}%.`,
        draw: [
          path(`M110 340H${right}V${top}`),
          line(110, 340, right, top, { tone: "action" }),
          text((110 + right) / 2, 376, "from E"),
          text(right + 16, (340 + top) / 2, "from R", { at: "start" }),
          text((110 + right) / 2 - 20, (340 + top) / 2 - 30, "power", {
            tone: "action",
            at: "end",
          }),
        ],
        read: [
          ["From E", `${(2 * e).toFixed(1)}%`],
          ["From R", `${r.toFixed(1)}%`],
          ["Power", `${total.toFixed(2)}%`],
        ],
      };
    },
  },
  "strain-gauge": {
    knobs: [
      {
        id: "strain",
        name: "Load strain",
        unit: "µm/m",
        from: 0,
        to: 2000,
        step: 100,
        start: 800,
      },
      {
        id: "warm",
        name: "Warmer by",
        unit: "°C",
        from: 0,
        to: 40,
        step: 5,
        start: 0,
      },
      {
        id: "dummy",
        name: "Dummy gauge: 0 no, 1 yes",
        from: 0,
        to: 1,
        step: 1,
        start: 0,
      },
    ],
    goals: [
      {
        ask: "Take the load away. Make the bridge show a false strain of 200 µm/m.",
        hint: "Set the load strain to 0 and warm the beam up. There must be no dummy gauge.",
        done: ({ strain, warm, dummy }) =>
          strain === 0 && warm === 20 && dummy === 0,
      },
      {
        ask: "The beam is 30 °C warmer and strained by 1000 µm/m. Make the bridge tell the truth.",
        hint: "Heat must change both arms on the left side in the same way.",
        done: ({ strain, warm, dummy }) =>
          strain === 1000 && warm === 30 && dummy === 1,
      },
    ],
    show: ({ strain, warm, dummy }) => {
      const shown = strain + (dummy ? 0 : 10 * warm);
      return {
        label: `A bridge with one active gauge${dummy ? " and a dummy gauge above it" : ""}. It shows ${shown} micrometres per metre.`,
        draw: [
          bridge([dummy ? "dummy" : "R", "gauge", "R", "R"], {
            meter: `${(shown * 0.005).toFixed(1)}`,
          }),
          changes(240, 295),
          text(370, 275, "mV", { small: true }),
        ],
        read: [
          ["True strain", `${strain}`],
          ["Shown strain", `${shown}`],
          ["Output", `${(shown * 0.005).toFixed(1)} mV`],
        ],
      };
    },
  },
  "displacement-lvdt": {
    knobs: [
      {
        id: "x",
        name: "Core",
        unit: "mm",
        from: -5,
        to: 5,
        step: 0.1,
        start: 3,
      },
      {
        id: "vp",
        name: "Primary voltage",
        unit: "V",
        from: 1,
        to: 10,
        step: 1,
        start: 5,
      },
    ],
    goals: [
      {
        ask: "Find the null position.",
        hint: "Both coils have to give the same voltage. Bring the core to the middle.",
        done: ({ x }) => Math.abs(x) < 0.05,
      },
      {
        ask: "Make an output of 2 V in opposite phase.",
        hint: "The lower coil has to win, so move the core below the middle.",
        done: ({ x, vp }) => x < 0 && Math.abs(-0.1 * x * vp - 2) < 0.06,
      },
      {
        ask: "Move the core only 1 mm, and get 0.8 V in phase.",
        hint: "Each volt on the primary coil gives 0.1 V for each millimetre.",
        done: ({ x, vp }) => Math.abs(x - 1) < 0.05 && vp === 8,
      },
    ],
    show: ({ x, vp }) => {
      const out = 0.1 * x * vp;
      return {
        label: `The core is ${x.toFixed(1)} mm from the middle. The output is ${Math.abs(out).toFixed(2)} volts.`,
        draw: [
          lvdt(x * 12),
          trace(
            (t) => [t, 210 - out * 24 * Math.sin((t - 560) / 9)],
            560,
            673,
            {
              tone: "action",
            },
          ),
        ],
        read: [
          ["V₁", `${(0.05 * vp * (5 + x)).toFixed(2)} V`],
          ["V₂", `${(0.05 * vp * (5 - x)).toFixed(2)} V`],
          [
            "Output",
            `${Math.abs(out).toFixed(2)} V${Math.abs(out) < 0.005 ? "" : out > 0 ? ", in phase" : ", opposite"}`,
          ],
        ],
      };
    },
  },
  "timer-555": {
    knobs: [
      {
        id: "ra",
        name: "R_A",
        unit: "kΩ",
        from: 1,
        to: 100,
        step: 1,
        start: 60,
      },
      {
        id: "rb",
        name: "R_B",
        unit: "kΩ",
        from: 1,
        to: 100,
        step: 1,
        start: 30,
      },
      { id: "c", name: "C", unit: "µF", from: 1, to: 50, step: 1, start: 33 },
    ],
    goals: [
      {
        ask: "Make the lamp blink once in a second.",
        hint: "$(R_A + 2R_B)\\,C$ has to be 1.44 s. A smaller capacitor makes it faster.",
        done: ({ ra, rb, c }) =>
          Math.abs(1440 / ((ra + 2 * rb) * c) - 1) < 0.05,
      },
      {
        ask: "Make it on for as long as it is off, or as close as you can get: below 52%.",
        hint: "$R_A$ is the part that only counts while it is on. Make it tiny, and $R_B$ big.",
        done: ({ ra, rb }) => (ra + rb) / (ra + 2 * rb) < 0.52,
      },
      {
        ask: "Give a short dark flash: on for more than 90% of the time, twice in a second.",
        hint: "Now $R_B$ has to be small. Then use the capacitor to reach 2 Hz.",
        done: ({ ra, rb, c }) =>
          (ra + rb) / (ra + 2 * rb) > 0.9 &&
          Math.abs(1440 / ((ra + 2 * rb) * c) - 2) < 0.1,
      },
    ],
    show: ({ ra, rb, c }) => {
      const high = 0.000693 * (ra + rb) * c;
      const low = 0.000693 * rb * c;
      const period = high + low;
      // Three seconds on the sheet, but never more waves than one can see.
      const span = Math.min(3, 25 * period);
      const wide = 540 / span;
      const tau = [0.001 * (ra + rb) * c, 0.001 * rb * c];
      const cap: string[] = [];
      let out = "M100 370";
      for (let at = 0; at < span; at += period) {
        for (let i = 0; i <= 12; i++) {
          const t = (high * i) / 12;
          const v = 1 - (2 / 3) * Math.exp(-t / tau[0]);
          if (at + t <= span)
            cap.push(`${100 + (at + t) * wide} ${200 - 160 * v}`);
        }
        for (let i = 1; i <= 12; i++) {
          const t = (low * i) / 12;
          const v = (2 / 3) * Math.exp(-t / tau[1]);
          if (at + high + t <= span)
            cap.push(`${100 + (at + high + t) * wide} ${200 - 160 * v}`);
        }
        out += `H${100 + at * wide}V290H${100 + Math.min(span, at + high) * wide}`;
        if (at + high < span)
          out += `V370H${100 + Math.min(span, at + period) * wide}`;
      }
      return {
        label: `The output is high for ${high.toFixed(2)} seconds and low for ${low.toFixed(2)} seconds.`,
        draw: [
          path("M100 93H640M100 147H640", { tone: "soft", dashed: true }),
          text(88, 93, "2/3", { small: true, at: "end" }),
          text(88, 147, "1/3", { small: true, at: "end" }),
          path(`M${cap.join("L")}`),
          path(out, { tone: "action" }),
          text(88, 330, "out", { tone: "action", at: "end" }),
          text(640, 240, `${Number(span.toFixed(span < 1 ? 2 : 1))} s`, {
            small: true,
            at: "end",
          }),
          path("M100 215V225H640V215", { tone: "soft" }),
        ],
        read: [
          ["Blinks", `${(1 / period).toFixed(2)} Hz`],
          ["On", `${high.toFixed(2)} s`],
          ["Off", `${low.toFixed(2)} s`],
          ["Duty cycle", `${((100 * high) / period).toFixed(0)}%`],
        ],
      };
    },
  },
  "instrumentation-amplifier": {
    knobs: [
      {
        id: "r3",
        name: "R_3",
        unit: "kΩ",
        from: 1,
        to: 50,
        step: 1,
        start: 10,
      },
      {
        id: "r4",
        name: "R_4",
        unit: "kΩ",
        from: 0.5,
        to: 20,
        step: 0.5,
        start: 20,
      },
      {
        id: "hum",
        name: "Noise on both wires",
        unit: "V",
        from: 0,
        to: 2,
        step: 0.1,
        start: 1,
      },
    ],
    goals: [
      {
        ask: "Find the heart beat: make the signal 5 times bigger than the noise, with 1 V of noise or more.",
        hint: "The first stage enlarges only the signal. A small $R_4$ gives it a big gain.",
        done: ({ r3, r4, hum }) =>
          hum >= 1 && 1 + (2 * r3) / r4 >= 5 * hum * 10,
      },
      {
        ask: "Set the gain to exactly 41.",
        hint: "$\\frac{2R_3}{R_4}$ has to be 40.",
        done: ({ r3, r4 }) => Math.abs((2 * r3) / r4 - 40) < 0.01,
      },
      {
        ask: "Turn the noise up to 2 V, and still keep the signal 9 times bigger.",
        hint: "Take $R_3$ up and $R_4$ down until the gain is above 180.",
        done: ({ r3, r4, hum }) =>
          hum >= 2 && 1 + (2 * r3) / r4 >= 9 * hum * 10,
      },
    ],
    show: ({ r3, r4, hum }) => {
      // The signal is 1 mV. The last stage has a gain of 1 and lets 1% of
      // the common noise through.
      const gain = 1 + (2 * r3) / r4;
      const left = 10 * hum;
      const top = 110 / (gain + left);
      return {
        label: `The heart beat comes out with ${gain.toFixed(1)} millivolts, the noise with ${left.toFixed(0)} millivolts.`,
        draw: [
          text(40, 20, "on each wire", { at: "start" }),
          trace(
            (x) => [x, 95 - 22 * hum * Math.sin((x - 40) / 11)],
            40,
            640,
            { tone: "soft" },
            240,
          ),
          text(40, 180, "after the amplifier", { tone: "action", at: "start" }),
          trace(
            (x) => [
              x,
              330 -
                top *
                  (gain * beat((x - 40) / 200) +
                    left * Math.sin((x - 40) / 11)),
            ],
            40,
            640,
            { tone: "action" },
            400,
          ),
        ],
        read: [
          ["Gain", gain.toFixed(1)],
          ["Heart beat", `${gain.toFixed(1)} mV`],
          ["Noise left", `${left.toFixed(0)} mV`],
          ["Signal to noise", left ? (gain / left).toFixed(1) : "no noise"],
        ],
      };
    },
  },
  "active-filters": {
    knobs: [
      {
        id: "ri",
        name: "R_i",
        unit: "kΩ",
        from: 1,
        to: 20,
        step: 0.5,
        start: 10,
      },
      {
        id: "rf",
        name: "R_f",
        unit: "kΩ",
        from: 1,
        to: 100,
        step: 1,
        start: 20,
      },
      { id: "c", name: "C", unit: "nF", from: 1, to: 100, step: 1, start: 10 },
    ],
    goals: [
      {
        ask: "This is a high pass filter. Make its gain 5, whatever the cut-off is.",
        hint: "Far to the right only the two resistors count: $R_f/R_i$.",
        done: ({ ri, rf }) => Math.abs(rf / ri - 5) < 0.1,
      },
      {
        ask: "Move the cut-off to 1000 Hz, give or take 30 Hz.",
        hint: "$f_c = \\frac{1}{2\\pi R_iC}$. With 10 nF you need about 16 kΩ.",
        done: ({ ri, c }) => Math.abs(1e6 / (2 * Math.PI * ri * c) - 1000) < 30,
      },
      {
        ask: "Now both together: gain 4 and cut-off 2000 Hz, give or take 60 Hz.",
        hint: "Set $R_i$ and $C$ first. Then only $R_f$ is left, and it does not move the cut-off.",
        done: ({ ri, rf, c }) =>
          Math.abs(rf / ri - 4) < 0.1 &&
          Math.abs(1e6 / (2 * Math.PI * ri * c) - 2000) < 60,
      },
    ],
    show: ({ ri, rf, c }) => {
      const cut = 1e6 / (2 * Math.PI * ri * c);
      const gain = rf / ri;
      const at = Math.log10(cut);
      const most = Math.max(5, gain * 1.15);
      // Four decades, from 10 Hz to 100 kHz.
      const x = 90 + ((at - 1) / 4) * 540;
      const y = (value: number) => 340 - (value / most) * 290;
      return {
        label: `A high pass filter with the gain ${gain.toFixed(1)} and its cut-off at ${cut.toFixed(0)} hertz.`,
        draw: [
          path("M90 30V340H640"),
          ["10", "100", "1k", "10k", "100k"].map((name, i) => [
            path(`M${90 + i * 135} 334v12`),
            text(90 + i * 135, 372, name, { small: true }),
          ]),
          text(104, 28, "gain", { at: "start" }),
          path(`M${x} 340V${y(gain * 0.7071)}`, { dashed: true }),
          trace(
            (px) => [
              px,
              y(gain / Math.sqrt(1 + 100 ** (at - 1 - ((px - 90) / 540) * 4))),
            ],
            90,
            630,
            { tone: "action" },
            120,
          ),
          path(`M90 ${y(gain)}H630`, { tone: "soft", dashed: true }),
          text(76, y(gain), gain.toFixed(1), { small: true, at: "end" }),
        ],
        read: [
          ["Gain", gain.toFixed(2)],
          ["Cut-off", `${cut.toFixed(0)} Hz`],
        ],
      };
    },
  },
  "band-filters": {
    knobs: [
      {
        id: "k",
        name: "Gain K",
        unit: "",
        from: 1,
        to: 2.95,
        step: 0.05,
        start: 2.5,
      },
      { id: "r", name: "R", unit: "kΩ", from: 1, to: 50, step: 1, start: 30 },
      { id: "c", name: "C", unit: "nF", from: 1, to: 50, step: 1, start: 10 },
    ],
    goals: [
      {
        ask: "This is a second order low pass. Take away its hill, but keep it flat for as long as you can.",
        hint: "Below a gain of 1.59 there is no hill. Much lower, and the curve falls too early.",
        done: ({ k }) => k > 1.52 && k < 1.63,
      },
      {
        ask: "Set $Q$ = 5, and look at what it does near the cut-off.",
        hint: "$K = 3 - \\frac{1}{Q}$",
        done: ({ k }) => Math.abs(k - 2.8) < 0.01,
      },
      {
        ask: "Build the flat one with its cut-off at 2000 Hz, give or take 60 Hz.",
        hint: "$RC = \\frac{1}{2\\pi f_c}$. In kΩ and nF, $R$ times $C$ has to be about 80.",
        done: ({ k, r, c }) =>
          k > 1.52 &&
          k < 1.63 &&
          Math.abs(1e6 / (2 * Math.PI * r * c) - 2000) < 60,
      },
    ],
    show: ({ k, r, c }) => {
      const cut = 1e6 / (2 * Math.PI * r * c);
      const q = 1 / (3 - k);
      const at = Math.log10(cut);
      const most = Math.max(1.3, q * 1.12);
      // Four decades, from 10 Hz to 100 kHz. The gain is given as a part of K.
      const y = (value: number) => 340 - (value / most) * 290;
      return {
        label: `A second order low pass with its cut-off at ${cut.toFixed(0)} hertz and a Q of ${q.toFixed(2)}.`,
        draw: [
          path("M90 30V340H640"),
          ["10", "100", "1k", "10k", "100k"].map((name, i) => [
            path(`M${90 + i * 135} 334v12`),
            text(90 + i * 135, 372, name, { small: true }),
          ]),
          text(104, 28, "gain", { at: "start" }),
          path(`M90 ${y(1)}H630`, { tone: "soft", dashed: true }),
          text(76, y(1), "K", { at: "end" }),
          path(`M${90 + ((at - 1) / 4) * 540} 340V${y(q)}`, { dashed: true }),
          trace(
            (px) => {
              const w = 10 ** (1 + ((px - 90) / 540) * 4 - at);
              return [px, y(1 / Math.hypot(1 - w * w, w / q))];
            },
            90,
            630,
            { tone: "action" },
            400,
          ),
        ],
        read: [
          ["Q", q.toFixed(2)],
          ["Cut-off", `${cut.toFixed(0)} Hz`],
          ["Gain at the cut-off", `${q.toFixed(2)} K`],
        ],
      };
    },
  },
  dac: {
    knobs: [
      { id: "n", name: "Bits", unit: "", from: 2, to: 6, step: 1, start: 3 },
      { id: "d", name: "Code", unit: "", from: 0, to: 63, step: 1, start: 3 },
      {
        id: "v",
        name: "V_{ref}",
        unit: "V",
        from: 1,
        to: 16,
        step: 1,
        start: 8,
      },
    ],
    goals: [
      {
        ask: "Take 4 bits and a reference of 8 V, and make 5.5 V.",
        hint: "One step is half a volt. How many steps do you need?",
        done: ({ n, d, v }) => n === 4 && v === 8 && d === 11,
      },
      {
        ask: "Make the steps smaller than 0.2 V, with a reference of 10 V or more.",
        hint: "Every bit more halves the step. $\\frac{10}{2^5}$ is still too much.",
        done: ({ n, v }) => v >= 10 && v / 2 ** n < 0.2,
      },
      {
        ask: "With 5 bits, switch on only the biggest one.",
        hint: "It is worth half of the 32 codes.",
        done: ({ n, d }) => n === 5 && d === 16,
      },
    ],
    show: ({ n, d, v }) => {
      const codes = 2 ** n;
      const code = Math.min(d, codes - 1);
      const x = (at: number) => 90 + (at / codes) * 530;
      const y = (at: number) => 340 - (at / codes) * 280;
      let steps = `M${x(0)} ${y(0)}`;
      for (let i = 0; i < codes; i++) steps += `V${y(i)}H${x(i + 1)}`;
      const bits = code.toString(2).padStart(n, "0");
      const out = (code * v) / codes;
      return {
        label: `The code ${bits} gives ${out.toFixed(2)} volts.`,
        draw: [
          path("M90 40V340H640"),
          path("M90 60H620", { tone: "soft", dashed: true }),
          text(76, 60, `${v} V`, { small: true, at: "end" }),
          path(steps),
          path(
            `M90 ${y(code)}H${x(code)}M${x(code)} 340V${y(code)}H${x(code + 1)}V340`,
            { tone: "action" },
          ),
          text(x(code + 0.5), 370, bits, { tone: "action" }),
        ],
        read: [
          ["Output", `${out.toFixed(3)} V`],
          ["One step", `${((1000 * v) / codes).toFixed(0)} mV`],
          ["Biggest output", `${(v - v / codes).toFixed(3)} V`],
        ],
      };
    },
  },
  sampling: {
    knobs: [
      {
        id: "f",
        name: "Signal",
        unit: "Hz",
        from: 1,
        to: 20,
        step: 1,
        start: 5,
      },
      {
        id: "fs",
        name: "Samples per second",
        unit: "",
        from: 2,
        to: 60,
        step: 1,
        start: 30,
      },
    ],
    goals: [
      {
        ask: "Give the computer a signal of 12 Hz, and let it see 2 Hz.",
        hint: "The false frequency is the distance to the sampling frequency. So go 2 above 12, or 2 below.",
        done: ({ f, fs }) =>
          f === 12 && fs < 24 && Math.abs(f - fs * Math.round(f / fs)) === 2,
      },
      {
        ask: "Make a signal of 6 Hz or more stand still.",
        hint: "Take every sample at the same place of the wave.",
        done: ({ f, fs }) => f >= 6 && f % fs === 0,
      },
      {
        ask: "Now see 15 Hz as it is, with fewer than 35 samples per second.",
        hint: "More than two samples for each wave.",
        done: ({ f, fs }) => f === 15 && fs > 30 && fs < 35,
      },
    ],
    show: ({ f, fs }) => {
      const seen = Math.abs(f - fs * Math.round(f / fs));
      const right = seen === f;
      const wave = (hz: number) => (x: number) =>
        [x, 180 - 110 * Math.cos((2 * Math.PI * hz * (x - 60)) / 580)] as const;
      return {
        label: right
          ? `The samples show the signal of ${f} hertz.`
          : `The signal has ${f} hertz, but the samples show ${seen} hertz.`,
        draw: [
          trace((x) => [...wave(f)(x)], 60, 640, { tone: "soft" }, 400),
          trace(
            (x) => [...wave(right ? f : seen)(x)],
            60,
            640,
            { tone: "action" },
            400,
          ),
          Array.from({ length: fs + 1 }, (_, i) => {
            const x = 60 + (580 * i) / fs;
            return bead(x, wave(f)(x)[1]);
          }),
          text(350, 356, "1 second"),
          path("M60 320v14M640 320v14M60 327H640"),
        ],
        read: [
          ["Signal", `${f} Hz`],
          ["Needs more than", `${2 * f} per second`],
          ["The computer sees", `${right ? f : seen} Hz`],
        ],
      };
    },
  },
  adc: {
    knobs: [
      {
        id: "v",
        name: "Input",
        unit: "V",
        from: 0,
        to: 31.5,
        step: 0.5,
        start: 21,
      },
      { id: "n", name: "Trials", unit: "", from: 0, to: 5, step: 1, start: 1 },
    ],
    goals: [
      {
        ask: "Find an input for which every trial is kept, in all five trials.",
        hint: "All bits stay 1. Which voltage is that?",
        done: ({ v, n }) => n === 5 && v >= 31,
      },
      {
        ask: "Now an input for which only the first trial is kept.",
        hint: "The first trial is 16 V. One volt more would already keep the last one.",
        done: ({ v, n }) => n === 5 && v >= 16 && v < 17,
      },
      {
        ask: "Stop after three trials. The code shall begin with 011.",
        hint: "16 has to be too much. 8 and 12 have to stay.",
        done: ({ v, n }) => n === 3 && v >= 12 && v < 16,
      },
    ],
    show: ({ v, n }) => {
      const y = (volts: number) => 340 - volts * 9.5;
      let sum = 0;
      let last = 0;
      let bits = "";
      const draw = [];
      for (let i = 0; i < n; i++) {
        const trial = sum + 2 ** (4 - i);
        const keep = trial <= v;
        draw.push(
          path(`M${100 + i * 104} ${y(last)}V${y(trial)}h104`, {
            tone: "action",
          }),
          text(152 + i * 104, 372, `${trial}: ${keep ? 1 : 0}`),
        );
        if (keep) sum = trial;
        last = trial;
        bits += keep ? "1" : "0";
      }
      return {
        label: `After ${n} trials the bits are ${bits || "still open"}.`,
        draw: [
          path("M100 30V340H630"),
          path(`M100 ${y(v)}H630`, { dashed: true }),
          text(86, y(v), "v_i", { at: "end" }),
          ...draw,
        ],
        read: [
          ["Input", `${v} V`],
          ["Bits", bits.padEnd(5, "·")],
          ["Kept so far", `${sum} V`],
          ["Still missing", `${(v - sum).toFixed(1)} V`],
        ],
      };
    },
  },
  telemetry: {
    knobs: [
      {
        id: "len",
        name: "Distance",
        unit: "m",
        from: 50,
        to: 2000,
        step: 50,
        start: 1000,
      },
      {
        id: "ohm",
        name: "Each wire",
        unit: "Ω/m",
        from: 0.01,
        to: 0.1,
        step: 0.01,
        start: 0.05,
      },
      {
        id: "r",
        name: "Receiver for the voltage",
        unit: "kΩ",
        from: 1,
        to: 50,
        step: 1,
        start: 5,
      },
    ],
    goals: [
      {
        ask: "Keep the distance of 1000 m or more, and bring the voltage signal below 0.5%.",
        hint: "Thicker wires have less resistance. Or give the receiver more.",
        done: ({ len, ohm, r }) =>
          len >= 1000 && (2 * len * ohm) / (2 * len * ohm + r * 1000) < 0.005,
      },
      {
        ask: "Your receiver has only 2 kΩ. Find a line that still stays below 0.5%.",
        hint: "Both wires together may have 10 Ω.",
        done: ({ len, ohm, r }) =>
          r === 2 && (2 * len * ohm) / (2 * len * ohm + r * 1000) < 0.005,
      },
      {
        ask: "Go to 2000 m with the thinnest wire. How far apart are voltage and current now?",
        hint: "The thinnest wire has 0.1 Ω per metre. Compare both errors below.",
        done: ({ len, ohm }) => len >= 2000 && ohm > 0.095,
      },
    ],
    show: ({ len, ohm, r }) => {
      const volt = (at: number) => {
        const loop = 2 * at * ohm;
        return (100 * loop) / (loop + r * 1000);
      };
      // The current leaks through an insulation of 2 MΩ for each kilometre,
      // and is compared with the span of 16 mA.
      const amp = (at: number) =>
        (100 * ((0.02 * (250 + 2 * at * ohm) * at) / 2e9)) / 0.016;
      const most = Math.max(1, volt(2000) * 1.1);
      const x = (at: number) => 100 + (at / 2000) * 520;
      const y = (error: number) => 320 - (error / most) * 270;
      return {
        label: `Over ${len} metres the voltage signal loses ${volt(len).toFixed(2)} percent, the current ${amp(len).toFixed(3)} percent.`,
        draw: [
          path("M100 30V320H640"),
          text(114, 24, "error", { at: "start" }),
          path(`M100 ${y(0.5)}H620`, { dashed: true, tone: "soft" }),
          text(86, y(0.5), "0.5%", { small: true, at: "end" }),
          trace((px) => [px, y(volt(((px - 100) / 520) * 2000))], 100, 620, {
            tone: "action",
          }),
          trace((px) => [px, y(amp(((px - 100) / 520) * 2000))], 100, 620),
          path(`M${x(len)} 320V${y(volt(len))}`, { dashed: true }),
          bead(x(len), y(volt(len)), { tone: "action" }),
          bead(x(len), y(amp(len))),
          text(x(len), 354, `${len} m`),
        ],
        read: [
          ["Voltage loses", `${volt(len).toFixed(2)}%`],
          ["Current loses", `${amp(len).toFixed(3)}%`],
          ["Both wires", `${(2 * len * ohm).toFixed(0)} Ω`],
        ],
      };
    },
  },
};
