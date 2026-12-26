import { arrow, circle, line, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, melt, rect, tag, turn } from "./parts";

/** A solid bar while it freezes, seen from the end. */
const bar: Draw = [
  circle(230, 205, 180, [], { part: "mould" }),
  circle(230, 205, 158, [], { part: "mould" }),
  [0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
    const [u, v] = [
      Math.cos((angle * Math.PI) / 180),
      Math.sin((angle * Math.PI) / 180),
    ];
    const to = (r: number, along: number): [number, number] => [
      Math.round(230 + r * u + along * u),
      Math.round(205 + r * v + along * v),
    ];
    return [
      arrow(...to(82, 0), ...to(82, 62), { part: "wall", tone: "action" }),
      arrow(...to(40, 0), ...to(40, 18), { part: "centre" }),
    ];
  }),
  path("M212 190l16 -12l18 8l6 18l-14 16l-20 -2l-10 -12z", {
    part: "hole",
    fill: true,
  }),
  tag(470, 80, "strong pull", [462, 98, 355, 150], {
    part: "wall",
    tone: "action",
    at: "start",
  }),
  tag(470, 205, "slag, holes", [462, 205, 238, 200], {
    part: "hole",
    at: "start",
  }),
  tag(470, 330, "weak pull", [462, 318, 262, 236], {
    part: "centre",
    at: "start",
  }),
];

const lesson: Lesson = {
  id: "centrifugal-casting",
  course: "ME 2255",
  title: "Centrifugal casting, and moulds of plaster, shell and wax",
  topics: [
    "Centrifugal",
    "Slush",
    "Plaster mold",
    "Precision investment casting",
  ],
  asked:
    "Whether a solid bar can be cast by spinning came in two finals for 4 marks and in a class test for 10. Plaster moulds came in two finals.",
  recap: "write",
  stages: {
    pipe: {
      label:
        "A section through a long mould that turns about its axis on rollers. Metal is poured in at one end. It lies on the wall as an even layer, and the middle stays empty.",
      draw: [
        cut([rect(150, 90, 440, 34), rect(150, 276, 440, 34)], {
          part: "mould",
        }),
        path("M150 125H590V165H150zM150 235H590V275H150z", {
          part: "metal",
          tone: "action",
          fill: true,
        }),
        path("M95 200H640", { part: "axis", dashed: true }),
        text(400, 182, "axis", { part: "axis" }),
        circle(230, 336, 25, [], { part: "mould" }),
        circle(510, 336, 25, [], { part: "mould" }),
        path("M20 90H90L78 140H32z", { part: "pour" }),
        path("M66 140V180L190 224", { part: "pour", moves: true }),
        text(55, 60, "pour", { part: "pour" }),
        text(370, 55, "mould turns", { part: "mould" }),
        text(370, 393, "no core needed", { part: "hollow", tone: "action" }),
        turn(602, 200, 58, -60, 60, { part: "mould" }),
      ],
    },
    bar: {
      label:
        "A solid bar in a turning mould, seen from the end. Long arrows near the wall show a strong pull. Short arrows near the middle show a weak one. In the centre there is a hole with slag and gas.",
      draw: bar,
    },
    three: {
      label:
        "Three kinds. True: a mould turns about its own axis and makes a pipe. Semi: a wheel with a core turns about an upright axis. Centrifuge: several moulds sit around one sprue and turn with it.",
      draw: [
        // True
        cut([rect(20, 110, 170, 22), rect(20, 218, 170, 22)], { part: "true" }),
        path("M20 133H190V155H20zM20 195H190V217H20z", {
          part: "true",
          tone: "action",
          fill: true,
        }),
        path("M5 175H210", { part: "true", dashed: true }),
        text(105, 290, "true", { part: "true" }),
        // Semi
        melt(
          [
            [262, 150],
            [292, 150],
            [292, 165],
            [318, 165],
            [318, 110],
            [362, 110],
            [362, 165],
            [388, 165],
            [388, 150],
            [418, 150],
            [418, 200],
            [388, 200],
            [388, 187],
            [292, 187],
            [292, 200],
            [262, 200],
          ],
          { part: "semi" },
        ),
        path("M245 100H435V240H245z", { part: "semi" }),
        path("M340 60V270", { part: "semi", dashed: true }),
        text(340, 290, "semi", { part: "semi" }),
        turn(340, 62, 34, 150, 380, { part: "semi" }),
        // Centrifuge
        melt(
          [
            [480, 140],
            [520, 140],
            [520, 165],
            [555, 165],
            [555, 95],
            [585, 95],
            [585, 165],
            [620, 165],
            [620, 140],
            [660, 140],
            [660, 205],
            [620, 205],
            [620, 182],
            [520, 182],
            [520, 205],
            [480, 205],
          ],
          { part: "centrifuge" },
        ),
        path("M465 85H675V240H465z", { part: "centrifuge" }),
        path("M570 50V270", { part: "centrifuge", dashed: true }),
        text(570, 290, "centrifuge", { part: "centrifuge" }),
        turn(570, 52, 34, 150, 380, { part: "centrifuge" }),
        text(105, 345, "pipes", { part: "true", small: true }),
        text(340, 345, "wheels", { part: "semi", small: true }),
        text(570, 345, "small parts", { part: "centrifuge", small: true }),
      ],
    },
    others: {
      head: ["Mould", "How", "For"],
      rows: [
        ["Shell", "baked crust", "smooth iron"],
        ["Plaster", "gypsum", "light metals"],
        ["Investment", "wax model", "blades"],
        ["Slush", "poured out", "hollow toys"],
      ],
    },
    wax: {
      label:
        "Investment casting in three pictures. A wax model. The model covered with a ceramic shell. The empty shell, filled with metal after the wax has run out.",
      draw: [
        path("M50 110H90V70H140V110H180V190H50z", { part: "one" }),
        text(115, 145, "wax", { part: "one" }),
        path("M285 110H325V70H375V110H415V190H285z", { part: "two" }),
        path("M267 92H307V52H393V92H433V208H267z", { part: "two" }),
        text(350, 145, "wax", { part: "two" }),
        path(
          "M502 92H542V52H560V110H520V190H650V110H610V52H628V92H668V208H502z",
          {
            part: "three",
          },
        ),
        melt(
          [
            [521, 111],
            [561, 111],
            [561, 65],
            [609, 65],
            [609, 111],
            [649, 111],
            [649, 189],
            [521, 189],
          ],
          { part: "three" },
        ),
        path("M585 -5V58", { part: "three", moves: true }),
        arrow(195, 145, 250, 145, { part: "two" }),
        arrow(445, 145, 490, 145, { part: "three" }),
        text(115, 260, "model", { part: "one" }),
        text(350, 260, "ceramic shell", { part: "two" }),
        text(585, 260, "metal in", { part: "three", tone: "action" }),
        text(465, 330, "heat: the wax runs out", { part: "three" }),
        line(465, 308, 465, 160, { part: "three" }),
      ],
    },
    write: {
      points: [
        "Spin: $F = m\\omega^2 r$ presses metal on the wall",
        "Good for pipes, no core, dense outside",
        "Solid bar: weak centre, so slag and holes",
        "Centrifuge: moulds stand off the axis",
        "Plaster: fine detail, only for metals that melt low",
      ],
    },
  },
  scenes: [
    {
      id: "spin",
      title: "Pour it and spin it",
      lines: [
        {
          say: "A wet umbrella throws its water outwards when you turn it. Centrifugal casting does the same with liquid metal.",
          cue: "pipe:mould,pour",
        },
        {
          say: "The mould turns fast. The metal is pressed on its wall and freezes there, from the outside to the inside.",
          cue: "pipe:metal,mould",
          formula: "F = m\\omega^2 r",
        },
        {
          say: "The middle stays empty. So you get a pipe without a core, and also without a riser.",
          cue: "pipe:hollow,axis,metal",
        },
        {
          say: "Slag and gas are lighter than metal, so they collect at the inside. The outside becomes dense and clean.",
          cue: "pipe:metal",
        },
      ],
    },
    {
      id: "bar",
      title: "Can you cast a solid bar?",
      lines: [
        {
          say: "This is a favourite of exams. Suppose you fill the mould completely. Look at the force: it grows with the distance from the axis.",
          cue: "bar:wall,centre",
          formula: "F = m\\omega^2 r",
        },
        {
          say: "At the wall the pull is strong. In the centre r is zero, so there is no pull at all.",
          cue: "bar:centre",
          formula: "r \\to 0 \\;\\Rightarrow\\; F \\to 0",
        },
        {
          say: "All the slag and gas gather in the centre. And it freezes last, with no more metal to fill the shrinkage.",
          cue: "bar:hole",
        },
        {
          say: "So the answer is no. The core of the bar is weak and full of holes. The process is right for hollow parts.",
          cue: "bar:hole,mould",
        },
      ],
      stop: {
        question:
          "A bushing needs a hole of 40 mm along its axis. Is spinning a good way to make it?",
        choices: [
          "No, the centre would be full of slag",
          "Yes, the bad centre is where the hole is",
          "No, a hole always needs a core",
          "Yes, but only with a slow speed",
        ],
        answer: 1,
        because:
          "The slag and holes sit in the thin layer at the inside, and that layer is bored away.",
      },
    },
    {
      id: "three",
      title: "Three kinds",
      lines: [
        {
          say: "In true centrifugal casting the mould turns about its own axis, and the hole forms by itself. It is for pipes and liners.",
          cue: "three:true",
        },
        {
          say: "In semi centrifugal casting the mould is full and turns slower. A wheel is made like this. Its hub is weak, and it is bored out.",
          cue: "three:semi",
        },
        {
          say: "In a centrifuge, many small moulds stand around one sprue. They are off the axis, so the parts need not be round.",
          cue: "three:centrifuge",
        },
      ],
      stop: {
        question: "What is special about centrifuge casting?",
        choices: [
          "The part has its hole on the axis",
          "The mould does not turn at all",
          "Only long pipes can be made",
          "The parts lie away from the axis",
        ],
        answer: 3,
        because:
          "In a true centrifugal machine the axis of the part and the axis of turning are the same. Here they are apart.",
      },
    },
    {
      id: "others",
      title: "Other special moulds",
      lines: [
        {
          say: "Four more moulds are asked now and then. A shell mould is a thin crust of sand and resin, baked on a hot metal pattern.",
          cue: "others:1",
        },
        {
          say: "Plaster of Paris is a powder of heated gypsum. Mixed with water, it sets hard, and it copies every fine detail.",
          cue: "others:2",
        },
        {
          say: "But plaster can't bear the heat of iron, and gas can hardly pass through it. So it is only for metals like aluminium.",
          cue: "others:2",
        },
        {
          say: "Investment casting uses a wax model with a ceramic shell. The wax melts out, and metal takes its place.",
          cue: "wax",
        },
        {
          say: "For slush casting, pour the metal in, wait a moment, and pour the rest out again. A thin, hollow shell stays in the mould.",
          cue: "others:4",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Begin with the force. It presses the metal on the wall, and it is zero on the axis.",
          cue: "write:1",
        },
        {
          say: "So pipes are good, and a solid bar is bad: slag, gas and shrinkage stay in its centre.",
          cue: "write:3",
        },
        {
          say: "True means the part is on the axis. Centrifuge means it is off the axis.",
          cue: "write:4",
        },
        {
          say: "For plaster, write fine detail and a smooth face, but slow, and only for metals that melt at a low heat.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const speed = rand.of([2, 3]);
    const outer = rand.of([200, 240, 300]);
    const inner = rand.of([0.5, 0.25]);
    return [
      number(
        `A mould turns ${speed} times as fast as before. How many times stronger is the pull on the metal at the wall?`,
        speed * speed,
        "times",
        `The pull is $m\\omega^2r$, so it grows with the square of the speed: $${speed}^2 = ${speed * speed}$.`,
      ),
      number(
        `At the wall, ${outer} mm from the axis, the pull is 60 times gravity. How many times gravity is it at ${outer * inner} mm from the axis?`,
        60 * inner,
        "times",
        `The speed is the same, so the pull goes with the distance: $60 \\times ${outer * inner}/${outer} = ${60 * inner}$.`,
      ),
      choice(
        rand,
        "Why does a solid bar from a spinning mould have a bad centre?",
        [
          "The pull is almost zero there, so slag, gas and shrinkage holes stay",
          "The pull is strongest there and tears the metal apart",
          "The centre freezes first and blocks the way for more metal",
          "The centre touches the cold mould and becomes too hard",
        ],
        "It freezes from the wall inwards. The centre is last, with no pull and no metal left to feed it.",
      ),
      sort(
        rand,
        "Which kind of spinning is it?",
        {
          True: ["A long water pipe", "The hole forms without a core"],
          Semi: ["A wheel whose hub is bored out later"],
          Centrifuge: [
            "Many small parts around one sprue",
            "The part does not lie on the axis",
          ],
        },
        "Ask where the axis is: in an empty middle, in a full middle, or outside the part.",
      ),
      sort(
        rand,
        "Which mould do you choose?",
        {
          Investment: ["A turbine blade with a difficult shape"],
          Plaster: ["An aluminium part with fine letters on it"],
          Slush: ["A hollow metal figure, poured out before it is solid"],
          Shell: ["Iron cylinder heads with a smooth face"],
        },
        "Wax for difficult shapes, plaster for detail in light metals, slush for hollow figures, shell for smooth iron parts.",
      ),
      choice(
        rand,
        "Why is plaster not used as a mould for steel?",
        [
          "It breaks down at the heat of liquid steel",
          "Steel shrinks too little to come out",
          "Plaster lets too much gas through",
          "Its surface is too rough for steel",
        ],
        "Plaster bears about 1200 °C at most. Steel is poured at about 1600 °C.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Can a sound solid bar be made by centrifugal casting? Give reasons, and describe the process.",
      guide: [
        [1, "No, the centre will not be sound"],
        [1, "$F = m\\omega^2r$: strong at the wall, zero on the axis"],
        [
          1,
          "Slag and gas are lighter and gather in the centre, where nothing pushes them out",
        ],
        [
          1,
          "It freezes from the wall inwards. The centre is last, and no metal feeds its shrinkage",
        ],
        [
          2,
          "Process: coat the mould, turn it, pour a measured amount, keep turning until it is solid, take the pipe out",
        ],
      ],
      figure: {
        label:
          "A bar in a turning mould, with long arrows at the wall, short arrows near the middle and a hole in the centre.",
        draw: bar,
      },
    }),
    () => ({
      ask: "State the difference between true centrifugal casting and centrifuge casting in four points.",
      guide: [
        [1, "Axis: the axis of the part, or outside the part"],
        [1, "Shape: round and hollow, or any small shape"],
        [1, "Number: one long part, or many parts in one pour"],
        [1, "Metal: poured straight on the wall, or through a sprue and gates"],
      ],
    }),
  ],
  past: {
    test: ["2ac6ec1a-3245-4761-aa0c-7d83a3e7f244"],
    final: [
      "b30ebd16-f551-42ec-bbd4-3c205dcf1772",
      "db31920e-52fa-4803-a192-63838bf955be",
      "d290e754-6276-490d-8a83-28f6b6a20530",
      "82fa4cca-c9df-40b3-b3d5-42d531b5997e",
      "3728945b-7284-4d08-a2a7-e0f6d231934c",
    ],
  },
};
export default lesson;
