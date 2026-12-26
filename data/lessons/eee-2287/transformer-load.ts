import { arrow, box, path, text } from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { arc, phasor, tidy, transformer } from "./parts";

/** The no load current and its two parts. The voltage points up. */
const idle = [
  phasor(200, 350, 290, 90, "V_1", { part: "voltage" }),
  phasor(200, 350, 400, 0, "Φ", { part: "flux" }),
  phasor(200, 350, 110, 90, "", { part: "work", tone: "action" }),
  text(180, 270, "I_w", { part: "work", tone: "action", at: "end" }),
  arrow(200, 350, 460, 350, { part: "mag", tone: "action" }),
  text(400, 390, "I_μ", { part: "mag", tone: "action" }),
  path("M200 240H460V350", {
    part: "total work mag",
    dashed: true,
  }),
  arrow(200, 350, 460, 240, { part: "total" }),
  text(476, 212, "I_0", { part: "total" }),
  arc(200, 350, 74, 90, 23, { part: "total" }),
  text(276, 270, "φ_0", { part: "total" }),
];

/** The balancing current, the no load current and their sum, to scale. */
const both = () => {
  const [x, y] = [130, 370];
  // In step with the voltage is up, and lagging is to the right.
  const at = (step: number, lag: number): [number, number] => [
    x + lag * 30,
    y - step * 30,
  ];
  const [ax, ay] = at(8, 6);
  const [ox, oy] = at(1, 6);
  const [sx, sy] = at(9, 12);
  return [
    arrow(x, y, x, 30, { part: "voltage" }),
    text(104, 50, "V_1", { part: "voltage", at: "end" }),
    arrow(x, y, ax, ay, { part: "load" }),
    text(ax - 30, ay - 14, "I_2'", { part: "load", at: "end" }),
    arrow(x, y, ox, oy, { part: "idle", tone: "action" }),
    text(ox + 32, oy + 8, "I_0", { part: "idle", tone: "action" }),
    arrow(x, y, sx, sy, { part: "sum" }),
    text(sx + 30, sy, "I_1", { part: "sum" }),
    path(`M${ax} ${ay}L${sx} ${sy}L${ox} ${oy}`, {
      part: "sum",
      dashed: true,
    }),
  ];
};

const lesson: Lesson = {
  id: "transformer-load",
  course: "EEE 2287",
  title: "Transformer: no load current and load current",
  topics: ["Electro-magnetic principle and Transformers"],
  asked:
    "Every class test on transformers in the bank and most finals since 2020 ask for the no load current, by phasor diagram or by numbers, for 3 to 10 marks.",
  recap: "write",
  stages: {
    open: {
      label:
        "A transformer whose second coil is open. Only the first coil carries a small current.",
      draw: transformer({ open: true }),
    },
    idle: {
      label:
        "The no load current lags the voltage by nearly ninety degrees. Its small part along the voltage feeds the iron loss, its big part along the flux makes the flux.",
      draw: idle,
    },
    iron: {
      label:
        "In solid iron one big eddy current flows. In thin sheets it is cut into small ones.",
      draw: [
        box(50, 90, 230, 230, [], { part: "solid" }),
        [90, 60, 30].map((r) =>
          path(
            `M${165 - r} 205a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`,
            { part: "solid", moves: r === 90 },
          ),
        ),
        text(165, 360, "solid", { part: "solid" }),
        [0, 1, 2, 3, 4].map((i) => [
          box(400 + i * 48, 90, 38, 230, [], { part: "sheets" }),
          path(
            `M${419 + i * 48} 112c14 0 14 186 0 186c-14 0 -14 -186 0 -186z`,
            { part: "sheets", tone: "action" },
          ),
        ]),
        text(515, 360, "thin sheets", { part: "sheets" }),
      ],
    },
    loaded: {
      label:
        "A transformer with a load. The second coil works against the flux. The first coil takes more current to hold it.",
      draw: transformer(),
    },
    both: {
      label:
        "Phasors with the voltage pointing up. The balancing current and the no load current add up to the current of the first coil.",
      draw: both(),
    },
    parts: {
      head: ["Current", "In step", "Lagging"],
      rows: [
        [
          "$I_1$ = 15 A at 0.6",
          "$15 \\times 0.6 = 9$",
          "$15 \\times 0.8 = 12$",
        ],
        [
          "$I_2'$ = 10 A at 0.8",
          "$10 \\times 0.8 = 8$",
          "$10 \\times 0.6 = 6$",
        ],
        ["$I_0$", "$9 - 8 = 1$", "$12 - 6 = 6$"],
      ],
    },
    write: {
      steps: [
        "Draw $V_1$, $\\Phi$, and $I_0$ with its two parts",
        "$W_0 = V_1I_0\\cos\\varphi_0 \\approx$ iron loss",
        "$I_2' = I_2 \\times N_2/N_1$",
        "Split each current: $I\\cos\\varphi$ and $I\\sin\\varphi$",
        "$\\vec I_1 = \\vec I_0 + \\vec I_2'$: add or subtract the parts",
        "$I = \\sqrt{(\\ldots)^2 + (\\ldots)^2}$, and the angle",
      ],
    },
  },
  scenes: [
    {
      id: "idle",
      title: "No load, but a current",
      lines: [
        {
          say: "Leave the second coil open, and put the first one on the supply. A small current still flows. What is it for?",
          cue: "open:first",
        },
        {
          say: "Its main job is to make the flux. This part lags the voltage by ninety degrees, so it uses no power.",
          cue: "idle:mag,flux,voltage",
          formula: "I_\\mu = I_0\\sin\\varphi_0",
        },
        {
          say: "Its other job is to feed the heat in the iron. This part is in step with the voltage, so it is real power.",
          cue: "idle:work,voltage",
          formula: "I_w = I_0\\cos\\varphi_0",
        },
        {
          say: "Together they are the no load current. It is only a few percent of the full current, and it lags by almost ninety degrees.",
          cue: "idle:total,voltage",
          formula: "I_0 = \\sqrt{I_w^2 + I_\\mu^2}",
        },
      ],
    },
    {
      id: "iron",
      title: "The iron loss",
      lines: [
        {
          say: "Where does the heat in the iron come from? The flux also induces currents in the iron itself. We call them eddy currents.",
          cue: "iron:solid",
        },
        {
          say: "So the core is made of thin sheets with varnish between them. Then only small eddy currents can flow.",
          cue: "iron:sheets",
        },
        {
          say: "And the flux turns the magnetism of the iron round, a hundred times a second. This costs energy too. It is the hysteresis loss.",
          cue: "iron",
          formula: "P_i = P_h + P_e",
        },
        {
          say: "Without a load, almost nothing is lost in the copper, because the current is so small. So the power that goes in is the iron loss.",
          cue: "idle:work",
          formula: "V_1I_0\\cos\\varphi_0 \\approx P_i",
        },
        {
          say: "The flux is set by voltage and frequency alone. They do not change with the load. So the iron loss is the same at every load.",
          cue: "idle:flux,voltage",
          formula: "\\Phi_m = \\dfrac{V_1}{4.44fN_1}",
        },
      ],
      stop: {
        question:
          "The load on a transformer doubles. What happens to its iron loss?",
        choices: [
          "It doubles",
          "It becomes four times as big",
          "It stays almost the same",
          "It falls by half",
        ],
        answer: 2,
        because:
          "Voltage and frequency are the same, so the flux is too. It is the copper loss, $I^2R$, that becomes four times as big.",
      },
    },
    {
      id: "load",
      title: "Now add a load",
      lines: [
        {
          say: "Now the second coil feeds a load. Its current pushes against the flux, as Lenz's law says.",
          cue: "loaded:second,load",
        },
        {
          say: "But the supply holds the flux where it is. So the first coil takes extra current, just enough to cancel that push.",
          cue: "loaded:first,flux",
          formula: "N_1I_2' = N_2I_2",
        },
        {
          say: "This is the balancing current. In the first coil it flows together with the no load current, and they add as phasors.",
          cue: "both",
          formula: "\\vec I_1 = \\vec I_0 + \\vec I_2'",
        },
      ],
      stop: {
        question:
          "A transformer has 800 and 200 turns. Its load takes 60 A. How big is the balancing current in the first coil?",
        choices: ["240 A", "15 A", "60 A", "30 A"],
        answer: 1,
        because:
          "The ampere turns have to match: $800 \\times I_2' = 200 \\times 60$. The side with more turns needs less current.",
      },
    },
    {
      id: "find",
      title: "Find the no load current",
      lines: [
        {
          say: "Exams often give both load currents and ask for the no load current. Say the first coil takes fifteen amps, and the load fifty.",
          cue: "both:sum,load,voltage",
          formula: "N_1/N_2 = 500/100",
        },
        {
          say: "First bring the load current over. Fifty amps over five is ten amps, with the same power factor.",
          cue: "both:load,voltage",
          formula: "I_2' = 50 \\times \\dfrac{100}{500} = 10\\text{ A}",
        },
        {
          say: "Then split both currents. One part is in step with the voltage, the other lags by ninety degrees.",
          cue: "parts:2",
          formula: "I\\cos\\varphi \\qquad I\\sin\\varphi",
        },
        {
          say: "Subtract them part by part. One and six are left, and they are the parts of the no load current.",
          cue: "parts:3",
          formula: "I_0 = \\sqrt{1^2 + 6^2} = 6.1\\text{ A}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For no load, draw the voltage, the flux, and the no load current with its two parts.",
          cue: "write:1",
        },
        {
          say: "Then show that the input is almost only the iron loss.",
          cue: "write:2",
        },
        {
          say: "With a load, first find the balancing current from the turns.",
          cue: "write:3",
        },
        {
          say: "Split each current into its two parts. Add them for the whole current, or subtract them for the no load current.",
          cue: "write:5",
        },
        {
          say: "Put the parts together again, and give the angle to the voltage. It is easy to forget.",
          cue: "write:6",
          formula: "\\tan\\varphi_0 = \\dfrac{I_\\mu}{I_w}",
        },
      ],
    },
  ],
  practice: (rand) => {
    const k = rand.of([4, 5, 8]);
    const small = rand.of([5, 10, 20]);
    const more = rand.of([1, 1.5, 2]);
    const lag = rand.of([4, 5, 6]);
    const loss = rand.of([120, 180, 240]);
    const i0 = rand.of([2, 2.5, 4]);
    const iw = loss / 240;
    const step = small * 0.8 + more;
    const behind = small * 0.6 + lag;
    const total = Math.hypot(step, behind);
    return [
      number(
        `A transformer has ${k * 200} turns on the first side and 200 on the second. Its load takes ${k * small} A. How big is the balancing current?`,
        small,
        "A",
        `$I_2' = ${k * small} \\times 200/${k * 200} = ${small}$ A.`,
      ),
      number(
        `The load of a transformer has a power factor of 0.8 lagging, so $I_2'$ is ${small} A at 0.8. The no load current has ${more} A in step with the voltage and ${lag} A lagging by 90°. How big is $I_1$?`,
        total,
        "A",
        `In step: $${small} \\times 0.8 + ${more} = ${tidy(step)}$. Lagging: $${small} \\times 0.6 + ${lag} = ${tidy(behind)}$. $I_1 = \\sqrt{${tidy(step)}^2 + ${tidy(behind)}^2} = ${tidy(total, 2)}$ A.`,
      ),
      number(
        `Another transformer takes ${i0} A and ${loss} W from 240 V without a load. How big is the part of the current that makes the flux?`,
        Math.sqrt(i0 * i0 - iw * iw),
        "A",
        `$I_w = ${loss}/240 = ${tidy(iw, 2)}$ A. $I_\\mu = \\sqrt{${i0}^2 - ${tidy(iw, 2)}^2} = ${tidy(Math.sqrt(i0 * i0 - iw * iw), 2)}$ A.`,
      ),
      sort(
        rand,
        "To which part of the no load current does it belong?",
        {
          "$I_w$, in step": ["Eddy currents", "Hysteresis"],
          "$I_\\mu$, lagging": ["Making the flux", "No real power"],
        },
        "Only current in step with the voltage carries real power, and in the iron this power becomes heat.",
      ),
      choice(
        rand,
        "Why is the no load input almost equal to the iron loss?",
        [
          "The current is small, so $I_0^2R_1$ is almost nothing",
          "The current is small, so the flux is almost nothing",
          "The voltage is low, so the copper loss is very low",
          "The second coil is open, so $R_1$ is almost zero",
        ],
        "The full voltage gives the full flux, and with it the full iron loss. Only the copper loss is missing.",
      ),
      choice(
        rand,
        "The core is made of thin sheets instead of solid iron. What does this help against?",
        [
          "Eddy currents, because their paths get narrow",
          "Hysteresis, because the magnetism turns less often",
          "Copper loss, because the coils get shorter",
          "Leakage flux, because no air is left",
        ],
        "Varnish between the sheets breaks the big loops. Hysteresis needs a better kind of steel.",
      ),
    ];
  },
  written: [
    (rand) => {
      const k = rand.of([4, 5]);
      const small = rand.of([10, 15]);
      const pf = 0.8;
      const step = small * pf + rand.of([2, 3]);
      const behind = small * 0.6 + rand.of([5, 7]);
      const i1 = tidy(Math.hypot(step, behind));
      const cos = tidy(step / Math.hypot(step, behind), 2);
      const sin = Math.sqrt(1 - cos * cos);
      const a = i1 * cos - small * pf;
      const b = i1 * sin - small * 0.6;
      return {
        ask: `A transformer has ${k * 150} turns on the first side and 150 on the second. The load takes ${k * small} A at a power factor of 0.8 lagging. The first coil then takes ${i1} A at ${cos} lagging. Find the no load current and its angle to the voltage.`,
        guide: [
          [
            1,
            `$I_2' = ${k * small} \\times 150/${k * 150} = ${small}$ A at 0.8 lagging. A phasor sketch belongs here`,
          ],
          [
            1,
            `In step: $${i1} \\times ${cos} - ${small} \\times 0.8 = ${tidy(a, 2)}$ A`,
          ],
          [
            1,
            `Lagging: $${i1} \\times ${tidy(sin, 3)} - ${small} \\times 0.6 = ${tidy(b, 2)}$ A`,
          ],
          [
            1,
            `$I_0 = \\sqrt{${tidy(a, 2)}^2 + ${tidy(b, 2)}^2} = ${tidy(Math.hypot(a, b), 2)}$ A, lagging by $${tidy((Math.atan2(b, a) * 180) / Math.PI)}°$`,
          ],
        ],
      };
    },
    () => ({
      ask: "Draw the phasor diagram of a transformer without a load. Use it to show that the power it takes is almost equal to its iron loss, and explain why this loss stays the same when a load is connected.",
      guide: [
        [
          1.5,
          "The diagram: $V_1$ and $\\Phi$ 90° apart, $I_0$ near the flux, with $I_w$ and $I_\\mu$",
        ],
        [
          1.5,
          "Input $= V_1I_0\\cos\\varphi_0 = V_1I_w$. It is the iron loss plus $I_0^2R_1$, and $I_0$ is only a few percent of the full current",
        ],
        [
          1,
          "$V_1 \\approx 4.44fN_1\\Phi_m$. With the same $V_1$ and $f$ the flux is the same, and so are hysteresis and eddy loss",
        ],
      ],
      figure: {
        label: "The no load current with its two parts.",
        draw: idle,
      },
    }),
  ],
  past: {
    test: [
      "c704499f-d57e-4528-9a70-5ff7ba01d1b0",
      "8004f236-b507-4f05-af09-0c79f02aee80",
      "5e6e339a-a47e-447d-9a30-7a7293cc9a67",
      "0b5b3d00-79a5-4b19-afe1-6ad700e1e734",
    ],
    final: [
      "acecd61d-c508-44f3-b8c3-515ed0c9d196",
      "733fff50-3959-45af-b945-c772a87a76dc",
      "13db22e9-5212-4398-88c3-e525d7252398",
      "d2d1de40-7f66-4d9f-9b05-30117b5c8679",
      "214b9d9a-a51d-4706-99c7-5d4122c277ff",
    ],
  },
};
export default lesson;
