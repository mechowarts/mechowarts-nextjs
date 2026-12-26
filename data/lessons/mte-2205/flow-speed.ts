import { arrow, box, circle, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { trace } from "./parts";

/** A glass tube that gets wider to the top, with its float. */
const rotameter: Draw = [
  path("M285 370L215 40M395 370L465 40", { part: "tube" }),
  arrow(340, 412, 340, 352, { part: "flow", tone: "action" }),
  arrow(340, 82, 340, 22, { part: "flow", tone: "action" }),
  path("M288 190H392L364 250L340 268L316 250Z", {
    part: "float",
    fill: true,
  }),
  path("M262 238L262 170M418 238L418 170", {
    part: "ring",
    tone: "action",
    moves: true,
  }),
  path("M500 60h26M500 110h16M500 160h26M500 210h16M500 260h26M500 310h16", {
    part: "scale",
  }),
  path("M500 60V310", { part: "scale" }),
  arrow(600, 190, 534, 190, { part: "scale", tone: "action" }),
  text(590, 150, "flow", { part: "scale", tone: "action" }),
  text(190, 210, "ring", { part: "ring", tone: "action", at: "end" }),
  text(255, 350, "tube", { part: "tube", at: "end" }),
];

/** A pipe with an orifice plate and the two pressure tubes. */
const orifice: Draw = [
  path("M20 170H180M200 170H372M392 170H660M20 330H660", { part: "pipe" }),
  path("M300 170V222M300 278V330", { part: "plate" }),
  text(300, 366, "plate", { part: "plate" }),
  path("M30 200H240Q290 200 310 232Q370 238 430 226Q520 200 650 196", {
    part: "jet",
    tone: "action",
    moves: true,
  }),
  path("M30 300H240Q290 300 310 268Q370 262 430 274Q520 300 650 304", {
    part: "jet",
    tone: "action",
    moves: true,
  }),
  path("M180 170V10M200 170V10M372 170V10M392 170V10", { part: "head" }),
  path("M180 40H200M372 120H392", { part: "head", tone: "action" }),
  path("M206 40H290M290 120H366", { part: "head", dashed: true }),
  arrow(290, 80, 290, 44, { part: "head", tone: "action" }),
  arrow(290, 80, 290, 116, { part: "head", tone: "action" }),
  text(312, 80, "h", { part: "head", tone: "action", at: "start" }),
  text(90, 250, "A_1", { part: "pipe" }),
  text(338, 200, "A_2", { part: "jet head" }),
];

const teeth = Array.from({ length: 8 }, (_, i) => {
  const at = (r: number, turn: number) => {
    const angle = ((i + turn) * Math.PI) / 4;
    return `${(170 + r * Math.cos(angle)).toFixed(1)} ${(210 + r * Math.sin(angle)).toFixed(1)}`;
  };
  return `${at(86, -0.28)}L${at(116, -0.2)}L${at(116, 0.2)}L${at(86, 0.28)}`;
}).join("L");

const lesson: Lesson = {
  id: "flow-speed",
  course: "MTE 2205",
  title: "Flow, level and speed",
  topics: ["Rotameter", "Ultrasonic sensors", "speed sensor"],
  asked:
    "Seven of the nine finals ask it, for 2 to 6 marks: a rotameter or an orifice, the water level of a tank, or the speed of a shaft. No class test had it yet.",
  recap: "write",
  stages: {
    rota: {
      label:
        "A rotameter. A glass tube gets wider to the top. Flow from below lifts a float, passes around it, and leaves at the top. A scale stands beside the tube.",
      draw: rotameter,
    },
    forces: {
      label:
        "The float with its forces. The weight pulls down. Buoyancy and the pressure of the flow push up.",
      draw: [
        path("M240 170H440L385 270L340 305L295 270Z", { part: "float" }),
        text(340, 215, "float", { part: "float" }),
        arrow(340, 312, 340, 392, { part: "weight" }),
        text(362, 370, "weight", { part: "weight", at: "start" }),
        arrow(290, 162, 290, 82, { part: "buoy", tone: "action" }),
        text(272, 110, "buoyancy", { part: "buoy", tone: "action", at: "end" }),
        arrow(390, 162, 390, 82, { part: "drop", tone: "action" }),
        text(410, 110, "pressure drop", {
          part: "drop",
          tone: "action",
          at: "start",
        }),
      ],
    },
    orifice: {
      label:
        "A pipe with an orifice plate. The flow squeezes through the hole and is narrowest just behind it. Two tubes show that the pressure there is lower by the head h.",
      draw: orifice,
    },
    tank: {
      label:
        "A tank with an ultrasonic sensor above the water. A pump fills it on the left, a drain empties it on the right. Two marks show the high and the low level.",
      draw: [
        path("M190 90V370H490V90", { part: "tank" }),
        path(
          "M190 230Q215 220 240 230T290 230T340 230T390 230T440 230T490 230",
          {
            part: "tank",
            tone: "action",
          },
        ),
        box(280, 16, 120, 50, "sensor", { part: "sensor" }),
        arrow(320, 74, 320, 216, { part: "echo", tone: "action" }),
        arrow(360, 216, 360, 74, { part: "echo", tone: "action" }),
        text(384, 130, "echo", { part: "echo", tone: "action", at: "start" }),
        path("M440 170H490", { part: "high" }),
        text(504, 170, "high", { part: "high", at: "start" }),
        path("M440 300H490", { part: "low" }),
        text(504, 280, "low", { part: "low", at: "start" }),
        circle(80, 320, 36, "P", { part: "low" }),
        path("M80 284V120H186", { part: "low" }),
        arrow(150, 120, 230, 120, { part: "low" }),
        text(80, 385, "pump", { part: "low" }),
        arrow(490, 345, 600, 345, { part: "high" }),
        text(580, 385, "drain", { part: "high" }),
      ],
    },
    dc: {
      label:
        "A small DC generator sits on the end of a shaft. Its two brushes feed a voltmeter.",
      draw: [
        path("M20 195H150M20 225H150", { part: "shaft" }),
        text(80, 270, "shaft", { part: "shaft" }),
        path("M52 178q-26 32 0 64m-14 -12l14 12l2 -18", {
          part: "shaft",
          tone: "action",
        }),
        circle(220, 210, 70, "DC", { part: "shaft" }),
        box(204, 112, 32, 26, [], { part: "brush", tone: "action" }),
        box(204, 282, 32, 26, [], { part: "brush", tone: "action" }),
        text(248, 296, "brushes", {
          part: "brush",
          tone: "action",
          at: "start",
        }),
        path("M220 112V60H540V160M220 308V380H540V260", { part: "meter" }),
        circle(540, 210, 50, "V", { part: "meter", tone: "action" }),
      ],
    },
    strobe: {
      label:
        "A lamp flashes at a turning disc with one mark. The mark seems to stand still.",
      draw: [
        box(30, 160, 130, 100, "lamp", { part: "lamp" }),
        path("M175 180L310 140M175 210H300M175 240L310 280", {
          part: "lamp",
          tone: "action",
          dashed: true,
        }),
        circle(430, 210, 110, [], { part: "disc" }),
        circle(430, 210, 12, [], { part: "disc" }),
        path("M424 104h12v60h-12z", {
          part: "mark",
          tone: "action",
          fill: true,
        }),
        text(560, 110, "mark", { part: "mark", tone: "action", at: "start" }),
        path("M548 110L444 126", { part: "mark", tone: "action" }),
      ],
    },
    wheel: {
      label:
        "A toothed iron wheel turns in front of a magnet with a coil. Every tooth gives one wave of voltage.",
      draw: [
        path(`M${teeth}Z`, { part: "wheel" }),
        circle(170, 210, 14, [], { part: "wheel" }),
        path("M170 72a138 138 0 0 0 -98 41M94 78l-24 36l42 -8", {
          part: "wheel",
          tone: "action",
        }),
        text(170, 365, "iron wheel", { part: "wheel" }),
        box(296, 194, 120, 32, [], { part: "coil" }),
        path("M340 178v64m14 -64v64m14 -64v64m14 -64v64", { part: "coil" }),
        text(356, 112, "magnet,", { part: "coil" }),
        text(356, 147, "coil", { part: "coil" }),
        trace((x) => [x, 210 - 60 * Math.sin((x - 440) / 9.5)], 440, 660, {
          part: "wave",
          tone: "action",
        }),
        text(550, 310, "one tooth,", { part: "wave" }),
        text(550, 345, "one wave", { part: "wave" }),
      ],
    },
    write: {
      steps: [
        "Rotameter: $\\Delta p$ fixed, area changes",
        "$V_f(\\rho_f - \\rho)g = \\Delta p\\,A_f$",
        "Orifice: area fixed, $Q \\propto \\sqrt{h}$",
        "Level: $d = v\\,t/2$, pump low, drain high",
        "Wheel: $N = 60f/\\text{teeth}$",
        "DC tachogenerator: $V \\propto N$",
      ],
    },
  },
  scenes: [
    {
      id: "rota",
      title: "A float in the flow",
      lines: [
        {
          say: "A rotameter is a glass tube that gets wider to the top. Inside it is a float, and the flow comes from below.",
          cue: "rota:tube,float,flow",
        },
        {
          say: "The flow lifts the float. Higher up, the ring around it is wider, so the flow gets past more easily. There the float stops.",
          cue: "rota:float,ring",
        },
        {
          say: "Three forces are then in balance. The weight pulls down. Buoyancy and the pressure drop push up.",
          cue: "forces:weight,buoy,drop",
          formula: "V_f\\rho_f\\,g = V_f\\rho\\,g + \\Delta p\\,A_f",
        },
        {
          say: "Weight and buoyancy never change. So the pressure drop is also the same at every height.",
          cue: "forces:drop,float",
          formula: "\\Delta p = \\dfrac{V_f(\\rho_f - \\rho)\\,g}{A_f}",
        },
        {
          say: "Only the area of the ring grows with the flow. That is why it's called a variable area meter. You read the height on a scale.",
          cue: "rota:ring,scale",
          formula: "Q \\propto A_{ring}",
        },
      ],
    },
    {
      id: "orifice",
      title: "A plate with a hole",
      lines: [
        {
          say: "An orifice meter works the other way. Its area is fixed, and the pressure drop changes.",
          cue: "orifice:plate,pipe",
        },
        {
          say: "The plate squeezes the flow. It gets faster, and its pressure falls. The narrowest place, just behind the plate, is the vena contracta.",
          cue: "orifice:jet",
        },
        {
          say: "The difference in pressure head gives the flow. C d is about zero point six for a plate, and almost one for a smooth venturi.",
          text: "The difference in pressure head gives the flow. $C_d$ is about 0.6 for a plate, and almost 1 for a smooth venturi.",
          cue: "orifice:head",
          formula: "Q = C_dA_2\\sqrt{\\dfrac{2gh}{1 - (A_2/A_1)^2}}",
        },
      ],
      stop: {
        question:
          "The flow through an orifice doubles. What happens to the head $h$?",
        choices: [
          "It doubles",
          "It becomes four times as big",
          "It stays the same",
          "It becomes 1.4 times as big",
        ],
        answer: 1,
        because:
          "$Q$ goes with $\\sqrt{h}$, so $h$ goes with $Q^2$. In a rotameter the pressure drop would stay the same.",
      },
    },
    {
      id: "level",
      title: "The level of a tank",
      lines: [
        {
          say: "An ultrasonic sensor sends a short sound, too high to hear, and waits for the echo.",
          cue: "tank:sensor,echo",
        },
        {
          say: "The sound goes there and back. So the distance is the speed of sound, times half of the time.",
          cue: "tank:echo",
          formula: "d = \\dfrac{v\\,t}{2}",
        },
        {
          say: "Below the low mark, the controller starts the pump. Above the high mark, it opens the drain.",
          cue: "tank:low,high",
        },
        {
          say: "Between the two marks, both are off. With only one mark, pump and drain would work against each other all the time.",
          cue: "tank:low,high,tank",
        },
      ],
    },
    {
      id: "speed",
      title: "The speed of a shaft",
      lines: [
        {
          say: "A DC tacho generator is a small generator on the shaft. Its voltage is proportional to the speed, and its sign shows the direction.",
          text: "A DC tachogenerator is a small generator on the shaft. Its voltage is proportional to the speed, and its sign shows the direction.",
          cue: "dc:shaft,meter",
          formula: "V = k\\,N",
        },
        {
          say: "But its brushes wear out, and a meter that takes much current bends the straight line.",
          cue: "dc:brush",
        },
        {
          say: "A toothed wheel needs no brushes. Every tooth gives one pulse in a coil, so you count the pulses.",
          cue: "wheel:wheel,coil,wave",
          formula: "N = \\dfrac{60\\,f}{\\text{teeth}}",
        },
        {
          say: "A stroboscope only flashes at the shaft. A mark stands still when the shaft makes full turns between two flashes.",
          cue: "strobe:lamp,disc,mark",
          formula: "N = \\dfrac{f_{max}f_{min}(m - 1)}{f_{max} - f_{min}}",
        },
        {
          say: "Here m is how many flash rates in a row show one still mark. Put in the highest and the lowest of them.",
          text: "Here $m$ is how many flash rates in a row show one still mark. Put in the highest and the lowest of them.",
          cue: "strobe:mark",
        },
      ],
      stop: {
        question:
          "A wheel with 60 teeth gives 1500 pulses in one second. How fast is the shaft?",
        choices: ["25 rpm", "1500 rpm", "90 000 rpm", "150 rpm"],
        answer: 1,
        because:
          "$1500/60 = 25$ turns in a second, times 60 is 1500 rpm. With 60 teeth, the frequency is the speed in rpm.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For a rotameter, draw tube, float and scale. Then write the force balance, and say that only the area changes.",
          cue: "write:2",
        },
        {
          say: "For an orifice, find both areas first, then solve the formula for the head.",
          cue: "write:3",
        },
        {
          say: "For a tank, draw the sensor, the two marks, the pump and the drain. Then tell what happens at each mark.",
          cue: "write:4",
        },
        {
          say: "For a speed, name the sensor, its formula, and one good and one bad side.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const count = rand.of([24, 30, 60]);
    const f = rand.of([600, 900, 1200]);
    const ms = rand.of([6, 8, 10, 12]);
    const gone = (340 * ms) / 2000;
    const q = rand.of([6, 8, 10]);
    const a2 = (Math.PI * 0.075 ** 2) / 4;
    const v = q / 1000 / (0.6 * a2);
    const h = (v * v * (1 - 1 / 16)) / (2 * 9.81);
    const [high, low, m, real] = rand.of([
      [3000, 1500, 3, 6000],
      [4000, 2400, 3, 12000],
      [4500, 2250, 3, 9000],
    ]);
    return [
      choice(
        rand,
        "The flow through a rotameter grows. What stays the same?",
        [
          "The pressure drop across the float",
          "The height of the float",
          "The free area around the float",
          "The scale value beside the float",
        ],
        "The pressure drop only has to carry the weight minus the buoyancy, and these never change. The float rises until the ring is wide enough.",
      ),
      sort(
        rand,
        "Rotameter or orifice meter?",
        {
          Rotameter: [
            "It has to stand upright",
            "Its area changes with the flow",
          ],
          Orifice: [
            "Its pressure drop grows with the square of the flow",
            "It has a discharge coefficient near 0.6",
            "Two pressure taps are needed",
          ],
        },
        "One keeps the pressure drop and changes the area. The other one keeps the area and changes the pressure drop.",
      ),
      number(
        `Water flows at ${q / 1000} m³/s through a 75 mm orifice in a 150 mm pipe, with $C_d = 0.6$ and $g = 9.81$ m/s². How big is the difference in head, in metres of water?`,
        h,
        "m",
        `$A_2 = 4.418 \\times 10^{-3}$ m² and $A_2/A_1 = 0.25$. $Q/(C_dA_2) = ${v.toFixed(3)}$ m/s, so $h = \\frac{${v.toFixed(3)}^2(1 - 0.25^2)}{2 \\times 9.81} = ${h.toFixed(3)}$ m.`,
      ),
      number(
        `An ultrasonic sensor hangs 3 m above the floor of a tank. The echo comes back after ${ms} ms, and sound runs at 340 m/s. How high is the water, in metres?`,
        3 - gone,
        "m",
        `$d = 340 \\times ${ms / 1000}/2 = ${Number(gone.toFixed(2))}$ m down to the water. So it stands $3 - ${Number(gone.toFixed(2))} = ${Number((3 - gone).toFixed(2))}$ m high.`,
        1,
      ),
      order(
        rand,
        "The water in a controlled tank falls. Put what happens in order.",
        [
          "The echo needs more and more time",
          "The level passes the low mark",
          "The controller starts the pump",
          "The level rises to the normal range",
          "The pump stops",
        ],
        "The longer the echo takes, the lower the water. The pump stops a little above the low mark. If it stopped at the mark itself, it would switch all the time.",
      ),
      number(
        `A wheel with ${count} teeth gives ${f} pulses in one second. How fast is the shaft, in rpm?`,
        (60 * f) / count,
        "rpm",
        `$N = 60f/\\text{teeth} = 60 \\times ${f}/${count} = ${(60 * f) / count}$ rpm.`,
      ),
      number(
        `Under a stroboscope, one still mark is seen at three flash rates in a row. The highest is ${high} and the lowest ${low} in a minute. How fast is the shaft, in rpm?`,
        real,
        "rpm",
        `$N = \\frac{${high} \\times ${low} \\times (${m} - 1)}{${high} - ${low}} = ${real}$ rpm.`,
      ),
    ];
  },
  written: [
    () => ({
      ask: "The float of a rotameter stands still at half of its height. Sketch the meter, name the three forces on the float, and show what changes when the flow doubles, and what stays the same.",
      guide: [
        [
          1,
          "The sketch: a tube that gets wider to the top, float, scale, flow from below",
        ],
        [
          1,
          "Working: flow lifts the float until the ring around it is wide enough, and the height shows the flow",
        ],
        [
          2,
          "Balance: weight = buoyancy + pressure drop, $V_f\\rho_f g = V_f\\rho g + \\Delta p\\,A_f$",
        ],
        [
          1,
          "More flow: the float rises until the ring has twice the area. Weight, buoyancy, $\\Delta p$ and the speed in the ring stay the same",
        ],
      ],
      figure: { label: "A rotameter.", draw: rotameter },
    }),
    (rand) => {
      const [big, small] = rand.of([
        [250, 100],
        [300, 120],
        [150, 60],
      ]);
      const q = rand.of([0.01, 0.012]);
      const a2 = (Math.PI * (small / 1000) ** 2) / 4;
      const ratio = (small / big) ** 2;
      const v = q / (0.6 * a2);
      const h = (v * v * (1 - ratio * ratio)) / (2 * 9.81);
      return {
        ask: `Water flows at ${q} m³/s through a ${small} mm orifice in a ${big} mm pipe. $C_d = 0.6$. Find the difference in head across the plate. A venturi with the same throat and $C_d = 0.98$ then takes its place. How big is its head compared with the first one?`,
        guide: [
          [
            1,
            `$A_2 = \\frac{\\pi}{4} \\times ${small / 1000}^2 = ${(a2 * 1000).toFixed(3)} \\times 10^{-3}$ m², $A_2/A_1 = ${Number(ratio.toFixed(3))}$`,
          ],
          [1, "$Q = C_dA_2\\sqrt{\\frac{2gh}{1 - (A_2/A_1)^2}}$"],
          [
            1,
            `$Q/(C_dA_2) = ${v.toFixed(3)}$ m/s, so $h = ${h.toFixed(3)}$ m of water`,
          ],
          [
            1,
            "Same $Q$ and same area: $h \\propto 1/C_d^2$, so the ratio is $(0.6/0.98)^2 = 0.375$",
          ],
        ],
        figure: { label: "A pipe with an orifice plate.", draw: orifice },
      };
    },
  ],
  past: {
    test: [],
    final: [
      "1ca2a863-4652-4bca-ac39-fab902ef27fa",
      "b3b5ad65-bd63-4c99-9807-c8ff6b79f8c7",
      "bb8df0e8-d84d-4de5-90a8-130873647cd5",
      "67f9d467-b3ac-4e41-bd76-804e7e68e2b1",
      "f0645464-9604-4c5a-b21d-7b44af1c970b",
      "0c96731f-6b54-46f6-a1c7-8996092a3603",
    ],
  },
};
export default lesson;
