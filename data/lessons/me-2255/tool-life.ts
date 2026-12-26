import {
  arrow,
  dot,
  graph,
  line,
  path,
  placeIn,
  text,
  type Draw,
  type Graph,
} from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { hatch, melt, rect } from "./parts";

const wear = (t: number) =>
  0.3 * (1 - Math.exp(-t / 0.7)) + 0.03 * t + Math.exp((t - 10.2) * 1.4);
const wearGraph: Graph = {
  at: [70, 60, 560, 290],
  x: [0, 10],
  y: [0, 1.1],
  xName: "time",
  yName: "flank wear",
  curves: [{ f: wear, part: "curve", tone: "action" }],
};
const onWear = placeIn(wearGraph);
const wearCurve: Draw = [
  graph(wearGraph),
  [2.4, 8].map((t) => {
    const [x] = onWear(t, 0);
    return line(x, 60, x, 350, { part: "regions", dashed: true });
  }),
  text(onWear(1.2, 0)[0], 190, "break-in", { part: "first" }),
  text(onWear(5.2, 0)[0], 190, "steady wear", { part: "second" }),
  text(onWear(9.1, 0)[0], 300, "failure", { part: "third" }),
];

/** Life in minutes for the constants of a carbide tool. */
const life = (speed: number) => (500 / speed) ** 4;
const lifeGraph: Graph = {
  at: [90, 50, 530, 300],
  x: [100, 300],
  y: [0, 200],
  xName: "V, m/min",
  yName: "T, min",
  xMarks: [150, 200],
  yMarks: [
    [39, "39"],
    [123, "123"],
  ],
  curves: [{ f: life, from: 137, part: "curve", tone: "action" }],
};
const onLife = placeIn(lifeGraph);

const costs: Graph = {
  at: [70, 50, 540, 300],
  x: [0, 10],
  y: [0, 10],
  xName: "pieces",
  yName: "cost",
  curves: [
    { f: (q) => 1 + 0.9 * q, part: "simple" },
    { f: (q) => 4 + 0.35 * q, part: "special", tone: "action" },
  ],
};
const onCosts = placeIn(costs);
const [crossX, crossY] = onCosts(3 / 0.55, 1 + (0.9 * 3) / 0.55);

const lesson: Lesson = {
  id: "tool-life",
  course: "ME 2255",
  title: "Tool wear, tool life and cost",
  topics: ["Tool life", "Economics of metal cutting"],
  asked:
    "Taylor's equation came in two finals for 4 marks. Wear, failure and the variables came in two more, and the wear curve in a class test.",
  recap: "write",
  stages: {
    tip: {
      label:
        "A worn tool. On its face, where the chip slides, there is a hollow called the crater. Below, the flank has a flat land that rubs on the work.",
      draw: [
        hatch([rect(40, 310, 610, 60)], { part: "work" }),
        path("M40 225H150M262 310H650", { part: "work" }),
        path("M150 225L262 310", { part: "work" }),
        path("M150 225L205 50", { part: "chip" }),
        path("M620 50H340L317 125Q345 165 296 196L262 310H330L620 240", {
          part: "tool",
        }),
        melt(
          [
            [317, 125],
            [328, 141],
            [331, 160],
            [325, 176],
            [312, 187],
            [296, 196],
          ],
          { part: "crater" },
        ),
        melt(
          [
            [262, 310],
            [266, 297],
            [330, 297],
            [330, 310],
          ],
          { part: "flank" },
        ),
        text(500, 130, "tool", { part: "tool" }),
        text(120, 130, "chip", { part: "chip" }),
        text(420, 195, "crater", { part: "crater", tone: "action" }),
        line(368, 192, 334, 170, { part: "crater" }),
        text(400, 395, "flank wear", { part: "flank", tone: "action" }),
        line(322, 385, 302, 304, { part: "flank" }),
        arrow(230, 150, 246, 90, { part: "chip" }),
      ],
    },
    fail: {
      head: ["End by", "Why", "Seen as"],
      rows: [
        ["Fracture", "large force", "edge breaks"],
        ["Heat", "too fast", "edge bends"],
        ["Slow wear", "rubbing", "flat, crater"],
      ],
    },
    wear: {
      label:
        "Flank wear against time. It rises fast at first, then slowly and evenly, and at the end very fast.",
      draw: wearCurve,
    },
    taylor: {
      label:
        "Tool life against cutting speed. At 150 metres a minute the tool lasts 123 minutes, at 200 only 39.",
      draw: [
        graph(lifeGraph),
        [150, 200].map((speed) => {
          const [x, y] = onLife(speed, life(speed));
          return [
            path(`M90 ${y}H${x}V350`, { part: "points", dashed: true }),
            dot(x, y, { part: "points", tone: "action" }),
          ];
        }),
        text(440, 170, "a bit faster,", { part: "points", at: "start" }),
        text(440, 206, "much less life", { part: "points", at: "start" }),
      ],
    },
    even: {
      label:
        "Cost against the number of pieces for two methods. One starts low and rises fast, the other starts high and rises slowly. They cross at one quantity.",
      draw: [
        graph(costs),
        text(330, 95, "simple lathe", { part: "simple" }),
        text(530, 285, "special tool", { part: "special", tone: "action" }),
        path(`M${crossX} ${crossY}V350`, { part: "cross", dashed: true }),
        dot(crossX, crossY, { part: "cross" }),
        text(crossX, 378, "Q₁", { part: "cross" }),
      ],
    },
    write: {
      points: [
        "Wear: break-in, steady, failure region",
        "Failure: fracture, heat, slow wear",
        "$VT^n = C$, $n = \\log(V_2/V_1)/\\log(T_1/T_2)$",
        "Speed, feed, depth, tool, work, coolant",
        "$Q_1 = (F_B - F_A)/(v_A - v_B)$",
      ],
    },
  },
  scenes: [
    {
      id: "tip",
      title: "Where a tool wears",
      lines: [
        {
          say: "The chip slides over the face, hot and under high pressure. After a while it digs a hollow there, the crater.",
          cue: "tip:chip,crater",
        },
        {
          say: "Below, the flank rubs on the new surface. It gets a flat strip. This flank wear is the one that we measure.",
          cue: "tip:flank,work",
        },
        {
          say: "A tool can end in three ways: it breaks, it gets so hot that the edge bends, or it wears slowly.",
          cue: "fail",
        },
        {
          say: "Slow wear is the best one, since you can see it coming and change the tool in time.",
          cue: "fail:3",
        },
      ],
    },
    {
      id: "curve",
      title: "The wear curve",
      lines: [
        {
          say: "Measure the flank wear again and again. At first it grows fast, because the new sharp edge is rounded. This is the break-in.",
          cue: "wear:first,curve",
        },
        {
          say: "Then the wear grows evenly for a long time. This is the steady region, where the tool should work.",
          cue: "wear:second,curve",
        },
        {
          say: "At last the wide strip rubs so much that heat and wear rise quickly. Change the tool before this failure region begins.",
          cue: "wear:third,curve,regions",
        },
      ],
      stop: {
        question: "When should you change the tool?",
        choices: [
          "When the break-in ends",
          "When the edge has melted",
          "When the wear is steady for the first time",
          "Near the end of the steady region",
        ],
        answer: 3,
        because:
          "Then its life is used, and the wear has not yet run away. Later the tool could spoil the work.",
      },
    },
    {
      id: "taylor",
      title: "Speed against life",
      lines: [
        {
          say: "How long does a tool last? Taylor tested it for years. Speed times life to the power of n stays the same.",
          cue: "taylor:curve",
          formula: "V\\,T^{\\,n} = C",
        },
        {
          say: "C is the speed that gives a life of just one minute. And n belongs to the tool, about a quarter for carbide.",
          cue: "taylor:curve",
        },
        {
          say: "Look at the numbers. The speed goes up by a third, and the life drops to less than a third.",
          cue: "taylor:points",
        },
        {
          say: "With two tests you find n. Divide the two equations, so that C goes away, and take the logarithm.",
          cue: "taylor:points,curve",
          formula: "n = \\frac{\\log (V_2/V_1)}{\\log (T_1/T_2)}",
        },
        {
          say: "Speed hurts the tool most, then the feed, then the depth of cut. Tool material, angles, work and coolant count too.",
          cue: "write:4",
          formula: "",
        },
      ],
      stop: {
        question:
          "For a tool $n = 0.5$. The speed is doubled. What happens to its life?",
        choices: [
          "It becomes a quarter",
          "It becomes half",
          "It doubles",
          "It stays the same",
        ],
        answer: 0,
        because:
          "$T = (C/V)^{1/n} = (C/V)^2$. Twice the speed gives $1/4$ of the life.",
      },
    },
    {
      id: "even",
      title: "Which method is cheaper?",
      lines: [
        {
          say: "A simple lathe costs little to set up, but each piece costs much. A special tool is dear at first, then each piece is cheap.",
          cue: "even:simple,special",
        },
        {
          say: "The lines cross at the breakeven quantity. For fewer pieces take the simple way, for more pieces the special one.",
          cue: "even:cross",
          formula: "Q_1 = \\frac{F_B - F_A}{v_A - v_B}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the wear curve with its three regions, and name the axes.",
          cue: "write:1",
        },
        {
          say: "Name the three modes of failure, and say that slow wear is the one we want.",
          cue: "write:2",
        },
        {
          say: "For a problem write Taylor's equation twice, find n, and then the new speed or life.",
          cue: "write:3",
        },
        {
          say: "Then list the variables, and for costs give the quantity where both lines cross.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const C = rand.of([300, 400, 500]);
    const T = rand.of([30, 45, 60]);
    const V = C / T ** 0.25;
    const [V1, T1, V2, T2] = rand.of([
      [90, 100, 150, 25],
      [100, 60, 160, 12],
      [70, 120, 110, 30],
    ]);
    const n = Math.log(V2 / V1) / Math.log(T1 / T2);
    const FA = rand.of([5000, 8000, 10000]);
    const more = rand.of([12000, 18000, 24000]);
    const [vA, vB] = rand.of([
      [80, 40],
      [90, 60],
      [100, 50],
    ]);
    return [
      number(
        `A carbide tool has $n = 0.25$ and $C = ${C}$ m/min. Which speed gives a life of ${T} min?`,
        V,
        "m/min",
        `$V = C/T^n = ${C}/${T}^{0.25} = ${C}/${(T ** 0.25).toFixed(3)} = ${V.toFixed(0)}$ m/min.`,
      ),
      number(
        `At ${V1} m/min a tool lasts ${T1} min, at ${V2} m/min it lasts ${T2} min. Find $n$.`,
        n,
        "",
        `$n = \\log(${V2}/${V1})/\\log(${T1}/${T2}) = ${Math.log10(V2 / V1).toFixed(3)}/${Math.log10(T1 / T2).toFixed(3)} = ${n.toFixed(3)}$.`,
        3,
      ),
      sort(
        rand,
        "Crater or flank?",
        {
          Crater: ["The chip slides over it", "A hollow on the face"],
          Flank: [
            "It rubs on the finished surface",
            "Its flat strip is measured for the wear curve",
          ],
        },
        "The face carries the chip, and the flank meets the work.",
      ),
      number(
        `Method A costs ${FA} Tk to set up and ${vA} Tk for each piece. Method B costs ${FA + more} Tk and ${vB} Tk. From how many pieces is B cheaper?`,
        more / (vA - vB),
        "pieces",
        `$Q_1 = (${FA + more} - ${FA})/(${vA} - ${vB}) = ${more / (vA - vB)}$.`,
      ),
      choice(
        rand,
        "What does $C$ in $VT^n = C$ mean?",
        [
          "The speed at which the tool lasts one minute",
          "The life at a speed of one metre a minute",
          "The wear after one minute",
          "The longest life of the tool",
        ],
        "Put $T = 1$. Then $V \\cdot 1^n = C$.",
      ),
      choice(
        rand,
        "You want to remove metal faster, and lose as little tool life as possible. What do you raise first?",
        ["The depth of cut", "The cutting speed", "The feed", "The rake angle"],
        "Life suffers most from the speed, less from the feed, and least from the depth of cut.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "A tool lasts 90 min at 80 m/min, and 15 min at 140 m/min. At which speed does it last 40 min?",
      guide: [
        [1, "$80 \\times 90^n = 140 \\times 15^n$"],
        [1, "$n = \\log(140/80)/\\log(90/15) = 0.312$"],
        [1, "$V = 80 \\times (90/40)^{0.312}$"],
        [1, "$V = 103$ m/min"],
      ],
    }),
    () => ({
      ask: "Draw the curve of tool wear against time and explain its regions. Which modes of tool failure do you know?",
      guide: [
        [1, "Axes: cutting time and flank wear"],
        [
          2,
          "Break-in: fast, the edge is rounded. Steady: even growth. Failure: wear and heat run away",
        ],
        [1, "The tool is changed before the failure region"],
        [2, "Fracture by force, softening by heat, slow wear, which is wanted"],
      ],
      figure: { label: "Flank wear against cutting time.", draw: wearCurve },
    }),
  ],
  past: {
    test: [
      "79c941c2-5190-4ce9-912b-d4fbba4b6a56",
      "9c604dad-2786-4505-b22e-52f5eb129f77",
    ],
    final: [
      "423b1e32-e408-4156-8160-c6dd76431922",
      "0c156602-2e81-4818-8687-45dd04cecaf2",
      "418c992a-7f0c-40d6-8b48-d6c23a8d8ecf",
    ],
  },
};
export default lesson;
