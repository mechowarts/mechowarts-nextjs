import {
  arrow,
  box,
  circle,
  graph,
  line,
  path,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy, transformer, winding, wire } from "./parts";

const lesson: Lesson = {
  id: "electromagnetic-principle",
  course: "EEE 2287",
  title: "Induction and how a transformer works",
  topics: ["Electro-magnetic principle and Transformers"],
  asked:
    "Every final in the bank asks about transformers. The laws of induction and the working principle come for 3 or 4 marks, in a class test for up to 10.",
  recap: "write",
  stages: {
    coil: {
      label:
        "A magnet is pushed into a coil, and a meter on the coil moves. The coil turns its own north pole towards the magnet, to push it back.",
      draw: [
        box(30, 150, 200, 70, [], { part: "magnet" }),
        line(130, 150, 130, 220, { part: "magnet" }),
        text(80, 185, "S", { part: "magnet" }),
        text(180, 185, "N", { part: "magnet" }),
        arrow(80, 110, 190, 110, { part: "magnet", tone: "action" }),
        winding(120, 250, 330, 570, 7, { flat: true, part: "coil" }),
        path("M342 262V350H424M558 262V350H476", { part: "coil meter" }),
        circle(450, 350, 26, "V", { part: "meter" }),
        text(296, 185, "N", { part: "against", tone: "action" }),
        text(610, 185, "S", { part: "against", tone: "action" }),
        arrow(314, 60, 240, 60, { part: "against", tone: "action" }),
        text(420, 60, "pushes back", { part: "against", tone: "action" }),
      ],
    },
    wire: {
      label:
        "A wire between a north pole on the left and a south pole on the right. It moves up, and its current goes into the sheet.",
      draw: [
        box(20, 90, 130, 240, "N", { part: "field" }),
        box(530, 90, 130, 240, "S", { part: "field" }),
        [130, 210, 290].map((y) =>
          y === 210
            ? [
                arrow(160, y, 290, y, { part: "field" }),
                arrow(390, y, 522, y, { part: "field" }),
              ]
            : arrow(160, y, 522, y, { part: "field" }),
        ),
        wire(340, 210, false, { part: "wire" }, 24),
        arrow(340, 178, 340, 52, { part: "motion", tone: "action" }),
        text(366, 76, "motion", {
          part: "motion",
          tone: "action",
          at: "start",
        }),
        text(440, 160, "field", { part: "field" }),
        text(340, 370, "current goes in", { part: "wire" }),
      ],
    },
    core: {
      label:
        "A transformer. The first coil sits on one side of an iron core, the second coil on the other side. The flux runs round through both.",
      draw: transformer(),
    },
    sine: {
      label:
        "The flux over one period. It climbs from zero to its highest value in a quarter of the period.",
      draw: [
        graph({
          at: [90, 50, 520, 300],
          x: [0, 1],
          y: [-1.15, 1.15],
          curves: [
            { f: (x) => Math.sin(2 * Math.PI * x), part: "flux" },
            {
              f: (x) => Math.sin(2 * Math.PI * x),
              to: 0.25,
              part: "quarter",
              tone: "action",
            },
          ],
          yMarks: [[1, "Φ_m"]],
        }),
        line(220, 70, 220, 200, { part: "quarter", dashed: true }),
        text(220, 232, "T/4", { part: "quarter", tone: "action" }),
        text(612, 172, "T", { part: "flux" }),
        text(340, 76, "flux", { part: "flux" }),
      ],
    },
    write: {
      steps: [
        "Faraday: a changing flux induces an EMF, $e = N\\,d\\Phi/dt$",
        "Lenz: its current works against the change",
        "Sketch: core, two coils, one flux $\\Phi$",
        "$E_1/E_2 = N_1/N_2$, with the same $f$",
        "$E = 4.44fN\\Phi_m$ and $\\Phi_m = B_mA$",
      ],
    },
  },
  scenes: [
    {
      id: "faraday",
      title: "A change makes a voltage",
      lines: [
        {
          say: "Push a magnet into a coil, and the meter moves. Hold the magnet still, and nothing happens. Only a change counts.",
          cue: "coil:magnet,coil,meter",
        },
        {
          say: "That is Faraday's first law. When the flux through a coil changes, a voltage is induced in the coil. We call it an EMF.",
          cue: "coil:coil,meter",
        },
        {
          say: "His second law says how big it is: the number of turns, times how fast the flux changes.",
          cue: "coil:coil,magnet",
          formula: "|e| = N\\,\\dfrac{d\\Phi}{dt}",
        },
        {
          say: "The minus sign is Lenz's law. The current in the coil works against the change that made it.",
          cue: "coil:against,coil",
          formula: "e = -N\\,\\dfrac{d\\Phi}{dt}",
        },
        {
          say: "You can also hold the field still, and move a wire through it. That is what a generator does.",
          cue: "wire:motion,wire",
          formula: "e = Blv",
        },
        {
          say: "Fleming's right hand gives the direction. Thumb for motion, first finger for field, and the middle finger shows the current.",
          cue: "wire",
        },
      ],
      stop: {
        question:
          "The flux in a coil of 200 turns falls from 5 mWb to 1 mWb in 0.02 s. How big is the mean EMF?",
        choices: ["50 V", "40 V", "0.2 V", "10 V"],
        answer: 1,
        because:
          "Only the change counts: 4 mWb. So $200 \\times 0.004/0.02 = 40$ V. With 5 mWb you would get 50 V.",
      },
    },
    {
      id: "transformer",
      title: "The transformer",
      lines: [
        {
          say: "A transformer uses this with no moving part. Two coils sit on one iron core, and no wire joins them.",
          cue: "core:first,second,core",
        },
        {
          say: "Alternating current in the first coil makes an alternating flux. The iron leads it through the second coil.",
          cue: "core:flux,first,core",
          formula: "\\Phi = \\Phi_m\\sin\\omega t",
        },
        {
          say: "Every turn gets the same EMF, in both coils. So the voltages go with the numbers of turns.",
          cue: "core:flux,first,second",
          formula: "\\dfrac{E_1}{E_2} = \\dfrac{N_1}{N_2}",
        },
        {
          say: "Nearly all the power that goes in comes out again. So the side with the lower voltage carries the higher current.",
          cue: "core:second,load",
          formula: "V_1I_1 \\approx V_2I_2",
        },
        {
          say: "With direct current the flux stands still, so there is no EMF. Only a small resistance is left, and the coil can burn.",
          cue: "core:first",
          formula: "I = \\dfrac{V_1}{R_1} \\;\\text{ (very high)}",
        },
      ],
      stop: {
        question:
          "A transformer with 800 and 100 turns is put on a 220 V battery. What is the steady voltage of its second coil?",
        choices: ["27.5 V", "1760 V", "0 V", "220 V"],
        answer: 2,
        because:
          "A battery gives a flux that stands still. Without a change there is no EMF, whatever the turns are.",
      },
    },
    {
      id: "emf",
      title: "The EMF equation",
      lines: [
        {
          say: "How big is that EMF? The flux follows a sine. It climbs from zero to its highest value in a quarter of a period.",
          cue: "sine:quarter",
        },
        {
          say: "So the mean EMF of one turn is the highest flux, divided by this quarter.",
          cue: "sine:quarter",
          formula: "\\dfrac{\\Phi_m}{T/4} = 4f\\Phi_m",
        },
        {
          say: "The RMS value of a sine is one point one one times its mean. Multiply by the turns, and you have the EMF equation.",
          text: "The RMS value of a sine is 1.11 times its mean. Multiply by the turns, and you have the EMF equation.",
          cue: "sine",
          formula: "E = 4.44fN\\Phi_m",
        },
        {
          say: "Read it the other way. For the same voltage, a lower frequency needs more flux. Then the iron saturates and gets hot.",
          cue: "core:flux,core",
          formula: "\\Phi_m = \\dfrac{V_1}{4.44fN_1}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For the principle, begin with Faraday's law and its formula.",
          cue: "write:1",
        },
        {
          say: "Add Lenz's law in one sentence.",
          cue: "write:2",
        },
        {
          say: "Then sketch the core with its two coils, and mark the flux that both of them share.",
          cue: "write:3",
        },
        {
          say: "Write the turns ratio. Say that the frequency stays the same, and that no wire joins the two sides.",
          cue: "write:4",
        },
        {
          say: "For numbers, use the EMF equation. The highest flux is the flux density times the area of the iron.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const turns = rand.of([150, 200, 250, 400]);
    const flux = rand.of([2, 3, 4, 6]);
    const time = rand.of([0.01, 0.02, 0.05]);
    const n1 = rand.of([600, 800, 1200]);
    const ratio = rand.of([4, 5, 8, 10]);
    const side = rand.of([10, 15, 20]);
    const area = (side * side * 0.9) / 10000;
    const volts = rand.of([3300, 6600, 11000]);
    const high = volts / (4.44 * 50 * 1.2 * area);
    return [
      number(
        `The flux through a coil of ${turns} turns grows by ${flux} mWb in ${time} s. How big is the mean EMF?`,
        (turns * flux) / 1000 / time,
        "V",
        `$${turns} \\times ${tidy(flux / 1000, 4)}/${time} = ${tidy((turns * flux) / 1000 / time)}$ V.`,
      ),
      number(
        `A transformer has ${n1} turns on its 240 V side. How many turns does the other side need for ${240 / ratio} V?`,
        n1 / ratio,
        "turns",
        `$N_2 = N_1 \\times E_2/E_1 = ${n1} \\times ${240 / ratio}/240 = ${n1 / ratio}$.`,
      ),
      sort(
        rand,
        "What does an ideal transformer change?",
        {
          Changes: ["The voltage", "The current"],
          "Stays the same": ["The frequency", "The power"],
        },
        "The flux of both coils is the same one, so its frequency is too. Voltage goes up as current goes down, so the power stays.",
      ),
      number(
        `A ${volts} V, 50 Hz coil sits on a core of ${side} cm by ${side} cm. The sheets fill 0.9 of this area, and the flux density may reach 1.2 T. How many turns does it need?`,
        high,
        "turns",
        `The iron has $${tidy(area, 5)}$ m², so $\\Phi_m = 1.2 \\times ${tidy(area, 5)} = ${tidy(1.2 * area, 5)}$ Wb. $N = ${volts}/(4.44 \\times 50 \\times ${tidy(1.2 * area, 5)}) = ${tidy(high, 0)}$.`,
      ),
      choice(
        rand,
        "A transformer for 60 Hz runs on 50 Hz at the same voltage. What happens?",
        [
          "The flux grows by a fifth, so the iron gets hotter",
          "The flux falls by a fifth, so it gives less voltage",
          "The turns ratio changes, so the output voltage falls",
          "Nothing, because the voltage is the same",
        ],
        "$\\Phi_m = V/(4.44fN)$. With $f$ at 50/60, the flux becomes 1.2 times as big, and the iron may saturate.",
      ),
      choice(
        rand,
        "Why do the coils of a big transformer stand in oil?",
        [
          "It carries the heat away and insulates the coils",
          "It leads the flux better than air does",
          "It lowers the resistance of the copper",
          "It stops the eddy currents in the core",
        ],
        "Copper loss and iron loss are heat. Oil brings it to the outside, and it insulates better than air.",
      ),
      order(
        rand,
        "How does power cross a transformer? Put it in order.",
        [
          "Alternating current flows in the first coil",
          "It makes an alternating flux in the core",
          "The flux passes through the second coil",
          "An EMF is induced in the second coil",
          "Current flows through the load",
        ],
        "The two sides are joined only by the flux. If it does not change, the chain breaks at the fourth step.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Explain with a sketch how a single phase transformer works, and derive its EMF equation. Why does it not work on DC?",
      guide: [
        [1, "Sketch: iron core, two coils, supply, load, and the shared flux"],
        [
          1,
          "AC makes an alternating flux. It passes through both coils and induces EMFs in the ratio $E_1/E_2 = N_1/N_2$",
        ],
        [
          1.5,
          "The flux goes from 0 to $\\Phi_m$ in $T/4$, so the mean EMF of a turn is $4f\\Phi_m$. Times 1.11 and $N$: $E = 4.44fN\\Phi_m$",
        ],
        [
          0.5,
          "DC gives a flux that stands still. There is no EMF against the supply, so the current $V_1/R_1$ is very high and the coil burns",
        ],
      ],
      figure: { label: "A transformer with its load.", draw: transformer() },
    }),
    (rand) => {
      const kva = rand.of([50, 100, 200]);
      const low = rand.of([220, 440]);
      const b = rand.of([1.1, 1.2, 1.3]);
      const area = 0.18 * 0.18 * 0.9;
      const perTurn = 4.44 * 50 * b * area;
      // The low side first: rounded up, and then the exact ratio.
      const turns = Math.ceil(low / perTurn);
      return {
        ask: `The core of a ${kva} kVA, 6600/${low} V, 50 Hz transformer is a square of 18 cm by 18 cm. The stacking factor is 0.9, and the flux density must stay below ${b} T. Find the EMF per turn and the turns of both coils.`,
        guide: [
          [
            1,
            `Area of iron: $0.18^2 \\times 0.9 = ${tidy(area, 5)}$ m², so $\\Phi_m = ${tidy(b * area, 5)}$ Wb`,
          ],
          [
            1,
            `EMF per turn: $4.44 \\times 50 \\times ${tidy(b * area, 5)} = ${tidy(perTurn, 2)}$ V`,
          ],
          [
            1,
            `Low voltage side: $${low}/${tidy(perTurn, 2)} = ${tidy(low / perTurn)}$. Take ${turns} turns. Always round up, or the flux density gets too high`,
          ],
          [
            1,
            `High voltage side: $${turns} \\times 6600/${low} = ${(turns * 6600) / low}$ turns, so that the ratio is exact`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "8004f236-b507-4f05-af09-0c79f02aee80",
      "732fd087-298f-433b-b5ac-572f1b4dbc53",
    ],
    final: [
      "93cf697a-7549-42fa-8e24-c21cb9ffec87",
      "6361a607-8a1b-48be-b9ff-67ca5dda5623",
      "67301bef-d0b0-494f-9986-4021429c4646",
      "f4018e24-da88-4298-857f-5f18d6c818be",
      "4961d679-5f3e-4948-aab3-1628c837a2ee",
    ],
  },
};
export default lesson;
