import { arrow, circle, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, flame, rect, tag } from "./parts";

const flames: Draw = [
  flame(120, 70, "neutral", { cone: 80, all: 290 }),
  flame(120, 200, "carburising", { cone: 95, feather: 190, all: 330 }),
  flame(120, 330, "oxidising", { cone: 48, all: 210 }),
  text(480, 70, "neutral", { part: "neutral", at: "start" }),
  text(480, 200, "carburising", { part: "carburising", at: "start" }),
  text(480, 330, "oxidising", { part: "oxidising", at: "start" }),
];

const lesson: Lesson = {
  id: "gas-welding",
  course: "ME 2255",
  title: "Gas welding, gas cutting, soldering and brazing",
  topics: ["Soldering", "Brazing", "Conventional welding processes: Gas"],
  asked:
    "The three flames came in two finals for 4 marks and in a class test for 10. Gas cutting came with them, and once alone for 5.",
  recap: "write",
  stages: {
    torch: {
      label:
        "A torch melts the edges of two plates. Oxygen and acetylene mix in it. A filler rod goes into the melted pool.",
      draw: [
        cut([rect(60, 270, 236, 50), rect(384, 270, 236, 50)], {
          part: "plates",
        }),
        path("M296 270C310 256 370 256 384 270L372 322H308z", {
          part: "pool",
          tone: "action",
          fill: true,
        }),
        path("M560 60L430 160L440 174L572 78z", { part: "torch" }),
        path("M432 164C400 176 372 210 350 256C388 238 418 210 438 172z", {
          part: "flame",
          tone: "action",
        }),
        path("M160 80L318 254", { part: "rod" }),
        path("M168 74L326 250", { part: "rod" }),
        text(130, 55, "filler rod", { part: "rod" }),
        text(560, 30, "O_2 + C_2H_2", { part: "torch" }),
        text(480, 220, "flame", { part: "flame", tone: "action" }),
        tag(340, 372, "melted pool", [340, 352, 340, 296], { part: "pool" }),
      ],
    },
    flames: {
      label:
        "Three flames. The neutral one has a clear inner cone. The carburising one has a second feather around the cone. The oxidising one is short, with a short sharp cone.",
      draw: flames,
    },
    metals: {
      head: ["Flame", "Oxygen", "Metals"],
      rows: [
        ["Neutral", "1 : 1", "steel, cast iron"],
        ["Carburising", "too little", "hard steel, nickel"],
        ["Oxidising", "too much", "brass, bronze"],
      ],
    },
    cutting: {
      label:
        "A cutting tip stands above a steel plate. Small flames heat the steel. A jet of oxygen in the middle burns it, and the slag is blown out below.",
      draw: [
        path("M285 20H395V100L370 130H310L285 100z", { part: "tip" }),
        path("M330 20V130M350 20V130", { part: "jet" }),
        path("M300 128L294 185L316 130zM380 128L386 185L364 130z", {
          part: "heat",
          tone: "action",
          fill: true,
        }),
        path("M340 30V385", { part: "jet", moves: true }),
        cut([rect(50, 200, 272, 90), rect(358, 200, 272, 90)], {
          part: "steel",
        }),
        path(
          "M310 330l8 9M368 338l-7 10M302 360l9 8M380 372l-9 6M322 372l4 10",
          {
            part: "slag",
          },
        ),
        tag(500, 80, "small flames", [488, 98, 382, 160], { part: "heat" }),
        tag(170, 80, "oxygen jet", [200, 98, 334, 150], { part: "jet" }),
        text(130, 340, "steel burns", { part: "steel" }),
        text(505, 355, "slag blown out", { part: "slag" }),
      ],
    },
    tips: {
      label:
        "Two tips seen from the front. A welding tip has one hole. A cutting tip has a big hole for oxygen in the middle and a ring of small holes.",
      draw: [
        circle(180, 180, 90, [], { part: "weld" }),
        path("M166 180a14 14 0 1 0 28 0a14 14 0 1 0 -28 0z", {
          part: "weld",
          tone: "action",
          fill: true,
        }),
        text(180, 320, "welding tip", { part: "weld" }),
        text(180, 360, "one hole", { part: "weld", small: true }),
        circle(500, 180, 90, [], { part: "cut" }),
        path("M478 180a22 22 0 1 0 44 0a22 22 0 1 0 -44 0z", {
          part: "cut",
          fill: true,
        }),
        [0, 60, 120, 180, 240, 300].map((angle) => {
          const x = Math.round(500 + 58 * Math.cos((angle * Math.PI) / 180));
          const y = Math.round(180 + 58 * Math.sin((angle * Math.PI) / 180));
          return path(`M${x - 8} ${y}a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z`, {
            part: "cut",
            tone: "action",
            fill: true,
          });
        }),
        text(500, 320, "cutting tip", { part: "cut" }),
        text(500, 360, "oxygen in the middle", { part: "cut", small: true }),
      ],
    },
    low: {
      label:
        "Two sheets lie on each other with a very small gap. Liquid filler is pulled into the gap. The sheets themselves stay solid.",
      draw: [
        cut([rect(60, 220, 380, 46), rect(240, 158, 380, 46)], {
          part: "sheets",
        }),
        path(
          "M240 205H440V219H240zM240 204C232 178 226 220 200 219H240zM440 220C448 246 454 204 480 205H440z",
          {
            part: "filler",
            tone: "action",
            fill: true,
          },
        ),
        path("M110 90L212 200", { part: "filler" }),
        text(90, 65, "filler", { part: "filler", tone: "action" }),
        arrow(270, 300, 410, 300, { part: "pull", tone: "action" }),
        text(340, 340, "pulled into the gap", { part: "pull" }),
        text(520, 110, "stays solid", { part: "sheets" }),
      ],
    },
    compare: {
      head: ["", "Soldering", "Brazing"],
      rows: [
        ["Filler melts", "below 450 °C", "above 450 °C"],
        ["Filler", "tin alloys", "brass, silver"],
        ["Joint", "weak", "strong"],
        ["For", "circuits, cans", "pipes, tool tips"],
      ],
    },
    write: {
      points: [
        "Neutral, 1 : 1: steel, cast iron",
        "Carburising, a feather: hard steel, nickel",
        "Oxidising, short cone: brass, bronze",
        "Cutting: heat red, oxygen burns the steel",
        "Below 450 °C solder, above it braze",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "A flame that melts steel",
      lines: [
        {
          say: "To weld two plates, you melt their edges, let them run together, and let them freeze as one piece.",
          cue: "torch:plates,pool",
        },
        {
          say: "In gas welding the heat comes from a flame. Acetylene burns with oxygen, and gives more than three thousand degrees.",
          cue: "torch:torch,flame",
          formula: "C_2H_2 + O_2 \\to 2CO + H_2 + \\text{heat}",
        },
        {
          say: "A filler rod of nearly the same metal melts into the gap. It adds the metal that is missing.",
          cue: "torch:rod,pool",
        },
      ],
    },
    {
      id: "flames",
      title: "Three flames",
      lines: [
        {
          say: "The welder turns two valves. The mix of the gases decides the flame, and each flame has its metals.",
          cue: "flames",
        },
        {
          say: "With equal parts, everything burns, and nothing is left over. This neutral flame has one clear inner cone. Use it for steel.",
          cue: "flames:neutral",
        },
        {
          say: "With too little oxygen, a feather shows around the cone. The extra carbon goes into the metal. This is the carburising flame.",
          cue: "flames:carburising",
        },
        {
          say: "It suits hard steel with much carbon, nickel alloys and hard coatings. On mild steel it makes the weld brittle.",
          cue: "metals:2",
        },
        {
          say: "With too much oxygen, the cone is short and sharp, and the flame hisses. This is the oxidising flame. It is the hottest one.",
          cue: "flames:oxidising",
        },
        {
          say: "It burns steel, but it is right for brass. An oxide skin forms on the pool, and keeps the zinc from boiling away.",
          cue: "metals:3",
        },
      ],
      stop: {
        question:
          "You see a second feather around the inner cone. What do you do before you weld mild steel?",
        choices: [
          "Give more acetylene",
          "Give more oxygen",
          "Close both valves a little",
          "Nothing, the flame is right",
        ],
        answer: 1,
        because:
          "The feather is acetylene that has not burned. More oxygen makes it disappear, and the flame is neutral.",
      },
    },
    {
      id: "cutting",
      title: "Cutting with gas",
      lines: [
        {
          say: "The same gases can cut steel. First, small flames heat a spot until it is bright red, about nine hundred degrees.",
          cue: "cutting:heat,steel,tip",
        },
        {
          say: "Then a jet of pure oxygen hits it. The red steel burns, and the jet blows the slag out. You burn a slot.",
          cue: "cutting:jet,slag",
          formula: "3Fe + 2O_2 \\to Fe_3O_4 + \\text{heat}",
        },
        {
          say: "So the tips differ. A welding tip has one hole for the mix. A cutting tip has oxygen in the middle, and a ring of flames.",
          cue: "tips",
        },
      ],
      stop: {
        question: "What cuts the steel plate?",
        choices: [
          "The flame melts a slot into it",
          "The gas pressure breaks it",
          "The acetylene makes it soft",
          "The oxygen burns the hot steel",
        ],
        answer: 3,
        because:
          "The flames only heat the start. After that the steel burns in oxygen and gives heat of its own.",
      },
    },
    {
      id: "low",
      title: "Soldering and brazing",
      lines: [
        {
          say: "Sometimes the parts must not melt. In soldering and brazing only the filler melts. A narrow gap pulls it in by itself.",
          cue: "low",
        },
        {
          say: "Below four hundred and fifty degrees it is soldering. Above that it is brazing, and the joint is much stronger.",
          cue: "compare",
        },
        {
          say: "Both need a flux. It removes the oxide, and keeps air away, so that the filler can wet the metal.",
          cue: "low:filler,pull",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the three flames below each other. For each one, write the mix, the look and the metals.",
          cue: "flames",
        },
        {
          say: "Neutral for steel, carburising for hard steel, oxidising for brass.",
          cue: "write:3",
        },
        {
          say: "Cutting is burning: heat it red, then blow oxygen on it.",
          cue: "write:4",
        },
        {
          say: "And the border between solder and braze is four hundred and fifty degrees.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => [
    sort(
      rand,
      "Which flame do you use?",
      {
        Neutral: ["A frame of mild steel", "A cracked part of cast iron"],
        Carburising: ["A tool with a lot of carbon in its steel"],
        Oxidising: ["A pipe of brass", "A bronze bush"],
      },
      "Steel wants nothing extra. Hard steel must not lose carbon. Brass needs an oxide skin over its zinc.",
    ),
    choice(
      rand,
      "Why is the oxidising flame right for brass?",
      [
        "An oxide skin keeps the zinc from boiling away",
        "Its extra carbon makes the brass harder",
        "It is cooler than the other two flames",
        "It has no inner cone that could touch the metal",
      ],
      "Zinc boils at 907 °C, about the heat at which brass melts. The skin of oxide closes the pool.",
    ),
    order(
      rand,
      "A steel plate is cut with gas. Put the steps in order.",
      [
        "Light the small flames of the tip",
        "Heat the edge until it is bright red",
        "Open the oxygen jet",
        "The steel burns and the slag is blown out",
        "Move the torch along the line",
      ],
      "Cold steel does not burn in oxygen. It has to be bright red before the jet is opened.",
    ),
    sort(
      rand,
      "Gas welding or gas cutting?",
      {
        Welding: [
          "The tip has one hole",
          "A filler rod adds metal",
          "The edges run together",
        ],
        Cutting: [
          "Pure oxygen comes out in the middle",
          "The metal is burned and blown away",
        ],
      },
      "Welding adds metal and joins. Cutting burns metal and parts it.",
    ),
    choice(
      rand,
      "What does flux do in soldering?",
      [
        "It removes the oxide and keeps air away",
        "It fills the gap between the parts",
        "It makes the parts melt sooner",
        "It cools the joint after the work",
      ],
      "Liquid solder does not stick to oxide. On a clean surface it spreads by itself.",
    ),
    choice(
      rand,
      "A carbide tip has to be fixed on a steel tool holder. What do you choose?",
      [
        "Brazing, it is strong enough and nothing but the filler melts",
        "Soldering, because the tip gets very little heat",
        "Gas welding, because carbide and steel melt together",
        "Gas cutting, because the parts are small",
      ],
      "Solder would melt from the heat of cutting. Carbide can't be fused with steel, but a filler can hold both.",
    ),
  ],
  written: [
    () => ({
      ask: "Name the three flames of oxy-acetylene welding. Sketch them, and give the gas mix and two metals for each.",
      guide: [
        [
          1,
          "Neutral: equal parts, one clear inner cone; mild steel, cast iron, stainless steel",
        ],
        [
          1,
          "Carburising: too much acetylene, a feather around the cone; high carbon steel, nickel alloys, hard facing",
        ],
        [
          1,
          "Oxidising: too much oxygen, short sharp cone, hottest; brass and bronze",
        ],
        [1, "Three sketches with cone, feather and outer flame named"],
      ],
      figure: {
        label: "The neutral, the carburising and the oxidising flame.",
        draw: flames,
      },
    }),
    () => ({
      ask: "How does gas cutting work? Compare a welding tip with a cutting tip.",
      guide: [
        [1, "Small flames heat the steel to about 900 °C"],
        [
          1,
          "A jet of pure oxygen burns the hot steel: $3Fe + 2O_2 \\to Fe_3O_4$",
        ],
        [1, "The jet blows the liquid oxide out and leaves a slot"],
        [1, "Welding tip: one hole for the mixed gas"],
        [
          1,
          "Cutting tip: a hole for oxygen in the middle, small holes for the heating flames around it",
        ],
      ],
    }),
  ],
  past: {
    test: ["fbf892ca-e840-44aa-b730-7b1ea6c5f23d"],
    final: [
      "571c0280-8090-4f4d-a0fd-1b61bb5f39f8",
      "b5bd0da2-1f5e-4d97-bf73-b8d9be27e1c0",
      "af0bd3e7-99f7-4e10-9dbf-1e73ef28fb50",
    ],
  },
};
export default lesson;
