import {
  arrow,
  box,
  circle,
  graph,
  line,
  path,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { arc, around, phasor, tidy, wire } from "./parts";

const wave = (shift: number) => (x: number) =>
  Math.sin(2 * Math.PI * x - (shift * 2 * Math.PI) / 3);

/** The three fluxes when coil A is at its top, and their sum. */
const sum: Draw = [
  phasor(200, 330, 170, 90, "", { part: "a" }),
  text(178, 190, "Φ_a", { part: "a", at: "end" }),
  phasor(200, 330, 85, 30, "", { part: "b" }),
  text(306, 290, "Φ_b", { part: "b" }),
  phasor(200, 330, 85, 150, "", { part: "c" }),
  text(94, 290, "Φ_c", { part: "c" }),
  arrow(450, 330, 450, 75, { part: "total", tone: "action" }),
  text(480, 200, "1.5 Φ_m", { part: "total", tone: "action", at: "start" }),
  path("M430 160H470", { part: "total" }),
  text(412, 160, "Φ_m", { part: "total", at: "end" }),
  text(200, 385, "three fluxes", { part: "a b c" }),
  text(450, 385, "their sum", { part: "total", tone: "action" }),
];

const lesson: Lesson = {
  id: "induction-motor",
  course: "EEE 2287",
  title: "Induction motor: rotating field and slip",
  topics: ["Equivalent circuit"],
  asked:
    "Every final in the bank asked the induction motor. The rotating field, why the rotor turns, and slip with numbers come back most, for 2 to 5 marks, in class tests for up to 10.",
  recap: "write",
  stages: {
    cut: {
      label:
        "A cut through an induction motor. Three coils a, b and c lie in the stator, a third of a turn apart. The rotor inside has bars all around. The field turns.",
      draw: [
        circle(250, 210, 200, [], { part: "coils" }),
        circle(250, 210, 140, [], { part: "coils" }),
        (
          [
            [180, true, "a"],
            [0, false, "a'"],
            [300, true, "b"],
            [120, false, "b'"],
            [60, true, "c"],
            [240, false, "c'"],
          ] as [number, boolean, string][]
        ).map(([turn, out, name]) => [
          wire(...around(250, 210, 158, turn + 8), out, { part: "coils" }, 13),
          text(...around(250, 210, 168, turn - 9), name, { part: "coils" }),
        ]),
        circle(250, 210, 122, [], { part: "rotor" }),
        Array.from({ length: 12 }, (_, i) =>
          circle(...around(250, 210, 106, i * 30 + 15), 9, [], {
            part: "rotor",
          }),
        ),
        arrow(250, 290, 250, 132, { part: "field", tone: "action" }),
        text(268, 190, "Φ", { part: "field", tone: "action", at: "start" }),
        arc(250, 210, 78, 110, 175, {
          part: "field",
          tone: "action",
          tip: true,
        }),
        text(490, 80, "stator", { part: "coils", at: "start" }),
        line(480, 82, 404, 104, { part: "coils" }),
        text(490, 330, "rotor", { part: "rotor", at: "start" }),
        line(480, 326, 352, 272, { part: "rotor" }),
      ],
    },
    waves: {
      label:
        "Three sine currents. Each one reaches its top a third of a period after the one before.",
      draw: [
        graph({
          at: [70, 60, 560, 280],
          x: [0, 1.25],
          y: [-1.15, 1.15],
          curves: [
            { f: wave(0), part: "a", tone: "action" },
            { f: wave(1), part: "b" },
            { f: wave(2), part: "c", dashed: true },
          ],
        }),
        text(600, 376, "time"),
        text(182, 48, "a", { part: "a", tone: "action" }),
        text(331, 48, "b", { part: "b" }),
        text(480, 48, "c", { part: "c" }),
      ],
    },
    sum: {
      label:
        "When coil a is at its top, the fluxes of b and c have half the size and point to both sides. Together they are one and a half times as big as one.",
      draw: sum,
    },
    chase: {
      label:
        "A north pole of the field moves to the right over the bars of the rotor. Current flows in the bars, and a force pulls them to the right as well.",
      draw: [
        box(180, 30, 260, 90, "N", { part: "pole", tone: "action" }),
        arrow(456, 75, 600, 75, { part: "pole", tone: "action" }),
        text(530, 42, "field", { part: "pole", tone: "action" }),
        [220, 310, 400].map((x) =>
          arrow(x, 130, x, 208, { part: "pole", tone: "soft" }),
        ),
        path("M40 215H640M40 285H640", { part: "bars" }),
        [70, 145, 220, 310, 400, 475, 550, 610].map((x, i) =>
          i > 1 && i < 5
            ? wire(x, 250, true, { part: "bars current" }, 20)
            : circle(x, 250, 20, [], { part: "bars" }),
        ),
        arrow(230, 340, 390, 340, { part: "force" }),
        text(310, 378, "force on the bars", { part: "force" }),
      ],
    },
    slip: {
      label:
        "Two bars for two speeds. The field turns at 1500 rpm, the rotor at 1440 rpm. The gap between them is the slip.",
      draw: [
        text(60, 50, "field", { part: "field", at: "start", tone: "action" }),
        path("M60 80H620V140H60z", { part: "field", tone: "action" }),
        text(340, 110, "N_s = 1500 rpm", { part: "field", tone: "action" }),
        text(60, 210, "rotor", { part: "rotor", at: "start" }),
        path("M60 240H560V300H60z", { part: "rotor" }),
        text(310, 270, "N = 1440 rpm", { part: "rotor" }),
        line(560, 150, 560, 340, { part: "gap", dashed: true }),
        line(620, 150, 620, 340, { part: "gap", dashed: true }),
        text(590, 372, "slip", { part: "gap", tone: "action" }),
      ],
    },
    freq: {
      label:
        "Two sines. The current of the stator is fast, the current of the rotor is slow.",
      draw: [
        path(
          "M60 110" +
            Array.from({ length: 141 }, (_, i) => {
              const x = 60 + i * 4;
              return `L${x} ${(110 - 60 * Math.sin((i / 140) * 2 * Math.PI * 10)).toFixed(1)}`;
            }).join(""),
          { part: "stator" },
        ),
        path(
          "M60 300" +
            Array.from({ length: 141 }, (_, i) => {
              const x = 60 + i * 4;
              return `L${x} ${(300 - 60 * Math.sin((i / 140) * 2 * Math.PI)).toFixed(1)}`;
            }).join(""),
          { part: "rotor", tone: "action" },
        ),
        line(60, 110, 620, 110, { part: "stator", tone: "soft" }),
        line(60, 300, 620, 300, { part: "rotor", tone: "soft" }),
        text(60, 22, "stator, f", { part: "stator", at: "start" }),
        text(60, 214, "rotor, s f", {
          part: "rotor",
          tone: "action",
          at: "start",
        }),
      ],
    },
    signs: {
      head: ["Slip", "What the machine does"],
      rows: [
        ["1", "Stands still, $f_r = f$"],
        ["0 to 1", "Motor"],
        ["0", "At $N_s$, no torque"],
        ["below 0", "Generator, faster than $N_s$"],
        ["above 1", "Brake, turns backwards"],
      ],
    },
    write: {
      steps: [
        "Three currents, one flux: $1.5\\Phi_m$",
        "$N_s = 120f/P$",
        "Field cuts bars, then current, then force",
        "$s = (N_s - N)/N_s$",
        "$N = N_s(1 - s)$ and $f_r = sf$",
        "At $N_s$ nothing is cut, so no torque",
      ],
    },
  },
  scenes: [
    {
      id: "field",
      title: "A field that turns",
      lines: [
        {
          say: "Lay three coils around a ring, a third of a turn apart. Feed each one with one phase of the supply.",
          cue: "cut:coils",
        },
        {
          say: "Their currents reach the top one after the other. So first coil A is the strongest, then B, then C.",
          text: "Their currents reach the top one after the other. So first coil a is the strongest, then b, then c.",
          cue: "waves",
        },
        {
          say: "Now add the three fluxes as arrows. When A is at its top, the other two are at minus one half.",
          text: "Now add the three fluxes as arrows. When $a$ is at its top, the other two are at minus one half.",
          cue: "sum:a,b,c",
          formula:
            "\\Phi_a = \\Phi_m, \\quad \\Phi_b = \\Phi_c = -\\tfrac12\\Phi_m",
        },
        {
          say: "The sum is one and a half times the highest flux of one coil. It keeps this size at every moment. Only its direction turns.",
          cue: "sum:total",
          formula: "\\Phi_m + 2 \\times \\tfrac12\\Phi_m\\cos 60° = 1.5\\Phi_m",
        },
        {
          say: "Its speed is called the synchronous speed. Only the frequency and the number of poles decide it.",
          cue: "cut:field",
          formula: "N_s = \\dfrac{120f}{P}",
        },
      ],
      stop: {
        question: "A 6 pole motor runs on 50 Hz. How fast does its field turn?",
        choices: ["500 rpm", "1000 rpm", "2000 rpm", "3000 rpm"],
        answer: 1,
        because:
          "$120 \\times 50/6 = 1000$ rpm. Count poles, not pairs. With 3 pairs in the formula you would get 2000.",
      },
    },
    {
      id: "rotor",
      title: "Why the rotor follows",
      lines: [
        {
          say: "Inside sits the rotor. In the usual type, its bars are joined by a ring at each end, like a cage. No wire leads to it.",
          cue: "cut:rotor",
        },
        {
          say: "The turning field sweeps over the bars, and induces a current in them, just as in the second coil of a transformer.",
          cue: "chase:pole,bars,current",
        },
        {
          say: "That is why it is called a rotating transformer. A DC motor gets its rotor current through brushes, so it is a conduction motor.",
          cue: "cut:rotor,field",
        },
        {
          say: "By Lenz's law, the bars work against their cause. The cause is the field that runs past them. So they run after it.",
          cue: "chase:force,bars,current,pole",
        },
        {
          say: "They can never catch it. At the same speed, nothing would cut the bars: no current, and no torque.",
          cue: "slip:field,rotor",
        },
      ],
    },
    {
      id: "slip",
      title: "Slip",
      lines: [
        {
          say: "The gap between the two speeds is the slip speed. As a share of the synchronous speed, it is the slip.",
          cue: "slip:gap,field,rotor",
          formula: "s = \\dfrac{N_s - N}{N_s}",
        },
        {
          say: "Here sixty rpm are missing out of fifteen hundred. That is a slip of four percent, a normal value at full load.",
          text: "Here 60 rpm are missing out of 1500. That is a slip of 4%, a normal value at full load.",
          cue: "slip:gap",
          formula: "\\dfrac{1500 - 1440}{1500} = 0.04",
        },
        {
          say: "The rotor feels only this difference. So the frequency in its bars is the slip times the supply frequency.",
          cue: "freq",
          formula: "f_r = sf",
        },
        {
          say: "At standstill the rotor has the full fifty hertz. At full speed, only about two.",
          cue: "freq:rotor",
          formula: "f_r = 0.04 \\times 50 = 2\\text{ Hz}",
        },
        {
          say: "The slip also tells what the machine is doing. Below zero it is a generator, and above one it is a brake.",
          cue: "signs:5",
          formula: "",
        },
      ],
      stop: {
        question:
          "A 4 pole, 50 Hz motor has a slip of 0.03. What are its speed and its rotor frequency?",
        choices: [
          "1455 rpm and 1.5 Hz",
          "1455 rpm and 48.5 Hz",
          "1545 rpm and 1.5 Hz",
          "1500 rpm and 50 Hz",
        ],
        answer: 0,
        because:
          "$N = 1500 \\times (1 - 0.03) = 1455$ rpm, and $f_r = 0.03 \\times 50 = 1.5$ Hz.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For the rotating field, sketch the three currents, and add the three fluxes at one moment. Show the one and a half.",
          cue: "write:1",
        },
        {
          say: "Write the synchronous speed. It is the first line of every problem.",
          cue: "write:2",
        },
        {
          say: "Why does the rotor turn? Say it as a chain: the field cuts the bars, current flows, and a force drives them after the field.",
          cue: "write:3",
        },
        {
          say: "Then the slip, and from it the speed and the rotor frequency.",
          cue: "write:5",
        },
        {
          say: "If they ask why it can't reach the synchronous speed, the last line is your answer.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const p = rand.of([4, 6, 8]);
    const ns = 6000 / p;
    const s = rand.of([0.02, 0.03, 0.04, 0.05]);
    const p2 = rand.of([4, 6]);
    const slip2 = rand.of([0.02, 0.04, 0.06]);
    const n2 = tidy((6000 / p2) * (1 - slip2), 0);
    const true2 = (6000 / p2 - n2) / (6000 / p2);
    const per = rand.of([2, 3, 4]);
    return [
      number(
        `A motor with ${p} poles runs on 50 Hz with a slip of ${s}. How fast does its rotor turn?`,
        ns * (1 - s),
        "rpm",
        `$N_s = 120 \\times 50/${p} = ${ns}$ rpm, and $N = ${ns} \\times (1 - ${s}) = ${tidy(ns * (1 - s))}$ rpm.`,
        0.3,
      ),
      number(
        `Another motor with ${p2} poles turns at ${n2} rpm on 50 Hz. What is the frequency of its rotor current?`,
        true2 * 50,
        "Hz",
        `$N_s = ${6000 / p2}$ rpm, so $s = ${6000 / p2 - n2}/${6000 / p2} = ${tidy(true2, 3)}$ and $f_r = ${tidy(true2, 3)} \\times 50 = ${tidy(true2 * 50, 2)}$ Hz.`,
      ),
      order(
        rand,
        "Why does the rotor turn? Put the chain in order.",
        [
          "Three phase currents flow in the stator",
          "A field turns around the rotor",
          "It cuts the bars and induces an EMF",
          "Current flows in the shorted bars",
          "A force pulls the bars after the field",
        ],
        "The rotor current is induced. So the rotor only gets a torque while the field moves past it.",
      ),
      sort(
        rand,
        "The load on the shaft grows. What happens to each of these?",
        {
          Grows: ["Slip", "Rotor current", "Rotor frequency"],
          Falls: ["Speed"],
          "Stays the same": ["Synchronous speed"],
        },
        "The rotor slows down a little. The field cuts its bars faster, so EMF, current and frequency in the rotor all rise. The field only follows the supply.",
      ),
      number(
        `A three phase stator has ${p} poles and ${per} slots for each pole and phase. How many slots does it have?`,
        per * 3 * p,
        "slots",
        `$${per} \\times 3 \\times ${p} = ${per * 3 * p}$ slots. If a problem gives only the slots per pole and phase, $n$, many books take $P = 2n$ poles.`,
      ),
      choice(
        rand,
        "The shaft of an induction motor is driven at a speed above $N_s$. What is the machine now?",
        [
          "A generator, because the slip is negative",
          "A brake, because the slip is above one",
          "A faster motor, because the slip is negative",
          "A transformer, because the slip is zero",
        ],
        "The bars now move past the field in the other direction. EMF, current and torque turn round, and power goes to the line.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Show that three phase currents in the stator of an induction motor make a flux that turns with the constant size $1.5\\Phi_m$. Why does the rotor follow this flux, and why does it never reach its speed?",
      guide: [
        [
          1.5,
          "Three coils and three currents, both 120° apart: $\\Phi_m\\sin\\omega t$, and the same shifted by 120° and 240°",
        ],
        [
          1.5,
          "At one moment one flux is $\\Phi_m$ and the others are $-\\frac12\\Phi_m$. The sum is $\\Phi_m + 2 \\times \\frac12\\Phi_m\\cos 60° = 1.5\\Phi_m$. A moment later it has turned, with the same size",
        ],
        [
          1,
          "The flux cuts the shorted bars and induces current. By Lenz’s law the force on the bars drives them after the flux",
        ],
        [1, "At $N = N_s$ the bars are not cut: no EMF, no current, no torque"],
      ],
      figure: { label: "The three fluxes and their sum.", draw: sum },
    }),
    (rand) => {
      const p = rand.of([4, 6]);
      const s = rand.of([0.03, 0.04, 0.05]);
      const ns = 6000 / p;
      return {
        ask: `A three phase induction motor with ${p} poles runs on 50 Hz. Find its synchronous speed, its speed at a slip of ${s}, the frequency of the rotor current at this slip and at standstill, and the speed above which it becomes a generator.`,
        guide: [
          [1, `$N_s = 120 \\times 50/${p} = ${ns}$ rpm`],
          [1, `$N = ${ns} \\times (1 - ${s}) = ${tidy(ns * (1 - s))}$ rpm`],
          [
            1,
            `$f_r = ${s} \\times 50 = ${tidy(s * 50, 2)}$ Hz. At standstill $s = 1$, so 50 Hz`,
          ],
          [1, `Above ${ns} rpm, because then the slip is negative`],
        ],
      };
    },
  ],
  past: {
    test: [
      "9ca3e0c6-b410-43f9-9c79-4adb3cd61801",
      "72cfca58-66ac-4099-8501-2f51d1b8e24a",
    ],
    final: [
      "84e8e586-5a05-40f5-9d29-d5d1e7a266ff",
      "030eb889-67e0-4416-a8bd-015aa725d692",
      "869640fa-2329-4393-8508-ea1a2290fb14",
      "4f5a71e1-853c-4dbc-9031-56c721169148",
      "a3f99561-b368-4aca-905f-a44665f482df",
      "40acb21f-bc15-4499-9926-fc219e18a526",
    ],
  },
};
export default lesson;
