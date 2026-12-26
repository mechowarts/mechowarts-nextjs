import { arrow, dot, line, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { turn } from "./parts";

const taper: Draw = [
  path("M130 80L500 140V270L130 330z", { part: "cone" }),
  path("M70 205H560", { part: "axis", dashed: true }),
  path("M130 80H60M130 330H60", { part: "large" }),
  arrow(80, 180, 80, 84, { part: "large", tone: "action" }),
  arrow(80, 230, 80, 326, { part: "large", tone: "action" }),
  text(45, 205, "D", { part: "large", tone: "action" }),
  path("M500 140H570M500 270H570", { part: "small" }),
  arrow(555, 185, 555, 144, { part: "small", tone: "action" }),
  arrow(555, 225, 555, 266, { part: "small", tone: "action" }),
  text(590, 205, "d", { part: "small", tone: "action" }),
  path("M130 340V400M500 280V400", { part: "long" }),
  arrow(290, 385, 134, 385, { part: "long", tone: "action" }),
  arrow(340, 385, 496, 385, { part: "long", tone: "action" }),
  text(315, 385, "L", { part: "long", tone: "action" }),
  path("M130 80H420", { part: "angle", dashed: true }),
  path("M365 80Q367 100 361 117", { part: "angle", tone: "action" }),
  text(400, 104, "α", { part: "angle", tone: "action" }),
];

const chuck = (x: number, y: number, part: string) =>
  path(`M${x} ${y - 52}H${x + 24}V${y + 52}H${x}z`, { part });

/** Four ways to turn a cone, one in each corner. */
const methods: Draw = [
  // The tailstock is moved to the side
  path("M20 96L46 105L20 114M284 105L250 119L284 133", { part: "offset" }),
  path("M48 76L250 104V134H48z", { part: "offset" }),
  path("M20 105H300", { part: "offset", dashed: true }),
  path("M150 134L142 170H158z", { part: "offset", tone: "action", fill: true }),
  arrow(134, 156, 74, 156, { part: "offset", tone: "action" }),
  arrow(310, 88, 310, 122, { part: "offset", tone: "action" }),
  text(160, 30, "move tailstock", { part: "offset" }),
  // The compound rest is turned
  chuck(380, 110, "rest"),
  path("M404 72H440L530 92V128L440 148H404", { part: "rest" }),
  path("M485 139L488 180H506z", { part: "rest", tone: "action", fill: true }),
  arrow(600, 137, 520, 154, { part: "rest", tone: "action" }),
  path("M520 176H620", { part: "rest", dashed: true }),
  text(510, 30, "turn the rest", { part: "rest" }),
  // A guide bar leads the tool
  chuck(20, 300, "guide"),
  path("M44 262L230 280V320L44 338", { part: "guide" }),
  path("M70 392L270 372L271 382L71 402z", { part: "guide", tone: "action" }),
  path("M150 330L142 352H158z", { part: "guide", tone: "action", fill: true }),
  path("M150 352V389", { part: "guide" }),
  dot(150, 389, { part: "guide", tone: "action" }),
  text(150, 222, "guide bar", { part: "guide" }),
  // A tool with the shape of the cone
  chuck(380, 300, "form"),
  path("M404 256H440L500 276V324L440 344H404", { part: "form" }),
  path("M440 347L500 327V385H440z", {
    part: "form",
    tone: "action",
    fill: true,
  }),
  arrow(540, 390, 540, 335, { part: "form", tone: "action" }),
  text(500, 222, "form tool", { part: "form" }),
];

const lesson: Lesson = {
  id: "turning",
  course: "ME 2255",
  title: "Turning: speed, time and tapers",
  topics: ["Cutting tools and their analyses in turning"],
  asked:
    "Cutting time and metal removal came in three finals and four class tests. The taper came in three finals and three class tests.",
  recap: "write",
  stages: {
    turn: {
      label:
        "A bar turns, and a tool moves along it to the left. Left of the tool the bar is thick, right of it thin. Marked are the diameter, the depth of cut and the feed.",
      draw: [
        path("M110 90H380V280H110z", { part: "work" }),
        path("M380 120H600V250H380", { part: "work" }),
        path("M60 185H640", { part: "axis", dashed: true }),
        turn(210, 185, 62, 250, 110, { part: "speed", tone: "action" }),
        text(245, 140, "V", { part: "speed", tone: "action" }),
        arrow(70, 160, 70, 94, { part: "size" }),
        arrow(70, 210, 70, 276, { part: "size" }),
        text(40, 185, "D", { part: "size" }),
        path("M380 254L362 335H428z", { part: "tool" }),
        path("M356 280H290", { part: "depth", dashed: true }),
        path("M380 250H290", { part: "depth", dashed: true }),
        arrow(310, 222, 310, 247, { part: "depth", tone: "action" }),
        arrow(310, 310, 310, 283, { part: "depth", tone: "action" }),
        text(280, 318, "d", { part: "depth", tone: "action" }),
        arrow(520, 320, 445, 320, { part: "feed", tone: "action" }),
        text(560, 320, "f", { part: "feed", tone: "action" }),
        text(395, 380, "tool", { part: "tool" }),
      ],
    },
    worked: {
      head: ["Step", "Result"],
      rows: [
        ["$N = 2 \\times 60\\,000/(80\\pi)$", "477 rpm"],
        ["$T = 300/(0.25 \\times 477)$", "2.5 min"],
        ["$2000 \\times 0.25 \\times 1.5$", "750 mm³/s"],
      ],
    },
    passes: {
      label:
        "A bar from the end. Each pass takes a thin ring off, and the ring is as thick as the depth of cut. The diameter gets smaller by twice the depth.",
      draw: [
        path("M480 200A140 140 0 1 1 200 200A140 140 0 1 1 480 200", {
          part: "outer",
        }),
        path("M455 200A115 115 0 1 1 225 200A115 115 0 1 1 455 200", {
          part: "rings",
          tone: "action",
        }),
        path("M430 200A90 90 0 1 1 250 200A90 90 0 1 1 430 200", {
          part: "rings",
          tone: "action",
        }),
        path("M200 200V370M480 200V370", { part: "outer", dashed: true }),
        path("M250 200V320M430 200V320", { part: "inner", dashed: true }),
        arrow(320, 310, 254, 310, { part: "inner" }),
        arrow(360, 310, 426, 310, { part: "inner" }),
        text(340, 268, "D_2", { part: "inner" }),
        arrow(315, 362, 204, 362, { part: "outer" }),
        arrow(365, 362, 476, 362, { part: "outer" }),
        text(340, 392, "D_1", { part: "outer" }),
        text(560, 130, "d each", { part: "rings", tone: "action" }),
        text(560, 164, "pass", { part: "rings", tone: "action" }),
        line(508, 146, 452, 168, { part: "rings" }),
      ],
    },
    taper: {
      label:
        "A cone with the large diameter D, the small diameter d and the length L. The angle alpha lies between its side and the axis.",
      draw: taper,
    },
    methods: {
      label:
        "Four ways to turn a cone: move the tailstock to the side, turn the compound rest, lead the tool with a slanted guide bar, or push in a wide tool with the right shape.",
      draw: methods,
    },
    write: {
      points: [
        "$N = 1000V/(\\pi D)$, $V$ in m/min",
        "$T = L/(f N)$ for each pass",
        "$MRR = V f d$, watch the units",
        "$\\tan\\alpha = (D-d)/2L$, $K = 2\\tan\\alpha$",
        "Tailstock, rest, guide bar, form tool",
      ],
    },
  },
  scenes: [
    {
      id: "three",
      title: "Three numbers for each cut",
      lines: [
        {
          say: "Before you start a lathe, you set three things. They decide the time, the surface, and the life of the tool.",
          cue: "turn:work,tool",
        },
        {
          say: "Cutting speed is how fast the surface runs past the tool. A thick bar runs faster than a thin one at the same turns.",
          cue: "turn:speed,size",
          formula: "V = \\frac{\\pi D N}{1000}",
        },
        {
          say: "Feed is how far the tool moves along the bar in one turn. A large feed is fast, but it leaves a rough surface.",
          cue: "turn:feed,tool",
        },
        {
          say: "Depth of cut is how deep the tool goes in. It takes metal off on both sides, so the diameter shrinks by twice the depth.",
          cue: "turn:depth",
          formula: "d = \\frac{D_1 - D_2}{2}",
        },
      ],
      stop: {
        question:
          "A bar of 60 mm shall become 54 mm. The depth of cut is 1 mm. How many passes?",
        choices: ["6 passes", "3 passes", "12 passes", "2 passes"],
        answer: 1,
        because:
          "Each pass takes 1 mm on each side, so 2 mm of the diameter. $6 / 2 = 3$ passes.",
      },
    },
    {
      id: "time",
      title: "How long does it take?",
      lines: [
        {
          say: "Take a bar of eighty millimetres. The speed is two metres a second. First find the turns in a minute.",
          cue: "worked:1",
          formula: "N = \\frac{1000\\,V}{\\pi D}",
        },
        {
          say: "In one minute the tool goes feed times turns. So the time is the length divided by this.",
          cue: "worked:2",
          formula: "T = \\frac{L}{f\\,N}",
        },
        {
          say: "How much metal goes away in a second? The chip has the area feed times depth, and it runs with the cutting speed.",
          cue: "worked:3",
          formula: "MRR = V\\,f\\,d",
        },
        {
          say: "If the cut is too deep for one pass, take several. Multiply the time by the number of passes.",
          cue: "passes:rings,outer,inner",
          formula: "\\text{passes} = \\frac{D_1 - D_2}{2d}",
        },
      ],
      stop: {
        question: "Someone doubles the feed and leaves the rest. What happens?",
        choices: [
          "The time doubles",
          "The time is halved, and the surface gets rougher",
          "The cutting speed doubles",
          "The metal removal rate stays the same",
        ],
        answer: 1,
        because:
          "$T = L/(fN)$, so twice the feed is half the time. The tool leaves a wider track.",
      },
    },
    {
      id: "taper",
      title: "Turning a cone",
      lines: [
        {
          say: "A drill shank holds in its sleeve because it is a cone. A taper is a diameter that changes evenly with the length.",
          cue: "taper:cone,large,small,long",
        },
        {
          say: "Alpha is the angle between the side and the axis. It is half of the whole angle, so half of the difference counts.",
          cue: "taper:angle,axis",
          formula: "\\tan\\alpha = \\frac{D - d}{2L}",
        },
        {
          say: "The conicity takes the whole difference over the length. So it is twice the tangent of alpha.",
          cue: "taper:large,small,long",
          formula: "K = \\frac{D - d}{L} = 2\\tan\\alpha",
        },
        {
          say: "How do you turn it? For a long, flat cone, move the tailstock to the side. Then the bar stands at an angle.",
          cue: "methods:offset",
          formula: "",
        },
        {
          say: "For a short, steep one, turn the compound rest to the angle alpha, and move the tool by hand.",
          cue: "methods:rest",
          formula: "\\tan\\alpha = \\frac{D - d}{2L}",
        },
        {
          say: "For many equal parts, a guide bar leads the tool. And for a very short cone, push in a wide tool with that shape.",
          cue: "methods:guide,form",
          formula: "",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Write the turns first. If the speed is in metres a second, multiply by sixty.",
          cue: "write:1",
        },
        {
          say: "Then the time of one pass, and the number of passes if the bar needs more than one.",
          cue: "write:2",
        },
        {
          say: "For the metal removal rate, bring the speed to millimetres, and give the unit.",
          cue: "write:3",
        },
        {
          say: "For a taper, write both: half of the angle, and the conicity. Then name the four methods.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const D = rand.of([60, 75, 90, 110]);
    const L = rand.of([200, 350, 600]);
    const V = rand.of([1.5, 2, 3]);
    const f = rand.of([0.2, 0.25, 0.4]);
    const depth = rand.of([1, 1.5, 2.5]);
    const N = (V * 60000) / (Math.PI * D);
    const small = rand.of([30, 40, 50]);
    const more = rand.of([10, 15, 24]);
    const long = rand.of([120, 160, 200]);
    const alpha = (Math.atan(more / (2 * long)) * 180) / Math.PI;
    const last = rand.of([40, 50, 70]);
    const passes = rand.of([4, 5, 6]);
    return [
      number(
        `A bar of ${D} mm is cut with ${V} m/s. How many turns a minute does it need?`,
        N,
        "rpm",
        `$V = ${V * 60}$ m/min. $N = 1000 \\times ${V * 60}/(\\pi \\times ${D}) = ${N.toFixed(0)}$ rpm.`,
      ),
      number(
        `The bar is ${D} mm thick and ${L} mm long, with ${V} m/s and a feed of ${f} mm/rev. How long does one pass take?`,
        L / (f * N),
        "min",
        `$N = ${N.toFixed(0)}$ rpm. $T = ${L}/(${f} \\times ${N.toFixed(0)}) = ${(L / (f * N)).toFixed(2)}$ min.`,
        3,
      ),
      number(
        `Speed ${V} m/s, feed ${f} mm/rev, depth ${depth} mm. Find the metal removal rate.`,
        V * 1000 * f * depth,
        "mm³/s",
        `$${V * 1000} \\times ${f} \\times ${depth} = ${Number((V * 1000 * f * depth).toFixed(1))}$ mm³/s. The speed has to be in mm/s.`,
      ),
      number(
        `A cone goes from ${small + more} mm to ${small} mm over a length of ${long} mm. What is half of its angle?`,
        alpha,
        "°",
        `$\\tan\\alpha = ${more}/(2 \\times ${long}) = ${(more / (2 * long)).toFixed(4)}$, so $\\alpha = ${alpha.toFixed(2)}$°. The conicity is $${more}/${long} = ${(more / long).toFixed(3)}$.`,
        3,
      ),
      sort(
        rand,
        "Which way to turn the cone?",
        {
          "Move the tailstock": ["A long bar with a slight taper"],
          "Turn the rest": ["A steep cone, 40 mm long"],
          "Form tool": ["A chamfer that is 5 mm wide"],
          "Guide bar": ["Hundreds of equal, exact tapers"],
        },
        "The tailstock moves only a little. The rest has a short travel. A form tool shakes if it is wide.",
      ),
      number(
        `A bar of ${last + 2 * passes * depth} mm is turned to ${last} mm with a depth of ${depth} mm. How many passes?`,
        passes,
        "",
        `$(${last + 2 * passes * depth} - ${last})/(2 \\times ${depth}) = ${passes}$.`,
      ),
      choice(
        rand,
        "Two bars turn with the same rpm, one is 40 mm and one 80 mm thick. What is true?",
        [
          "The thick one has twice the cutting speed",
          "Both have the same cutting speed",
          "The thin one has twice the cutting speed",
          "The thick one has half the feed",
        ],
        "$V = \\pi DN/1000$ grows with the diameter.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "A bar of 80 mm diameter and 300 mm length is turned with $V = 2$ m/s, $f = 0.25$ mm/rev and $d = 1.5$ mm. Find the cutting time and the metal removal rate.",
      guide: [
        [1, "$N = 2 \\times 60 \\times 1000/(\\pi \\times 80) = 477.5$ rpm"],
        [1, "$T = 300/(0.25 \\times 477.5) = 2.51$ min"],
        [1, "$MRR = V f d = 2000 \\times 0.25 \\times 1.5$"],
        [1, "$= 750$ mm³/s $= 45\\,000$ mm³/min"],
      ],
    }),
    () => ({
      ask: "A taper has 90 mm and 66 mm diameter and is 200 mm long. Find half of the taper angle and the conicity. Name four methods of taper turning, and say when each is used.",
      guide: [
        [
          1,
          "$\\tan\\alpha = (90 - 66)/(2 \\times 200) = 0.06$, $\\alpha = 3.43$°",
        ],
        [1, "$K = (90 - 66)/200 = 0.12$"],
        [1, "Tailstock set over: long work, small angle"],
        [1, "Compound rest turned: short, steep"],
        [1, "Taper attachment: many parts. Form tool: very short"],
      ],
      figure: { label: "A taper with its sizes.", draw: taper },
    }),
  ],
  past: {
    test: [
      "006bdfbd-090c-432c-82ce-9714646b43a5",
      "49f4d534-0176-48f7-ab87-1e622c4b12dd",
      "590050fa-00eb-4809-912a-c62cd0ccd98a",
      "9db29d5f-d3a1-4d8b-a85a-2d4dcb2a932b",
    ],
    final: [
      "006bdfbd-090c-432c-82ce-9714646b43a5",
      "b9542ac0-88d3-40ef-b70b-8ef20572c5eb",
      "3079edcf-65b0-49cb-a4d3-9fda0dbd909e",
      "2214d5a8-26bc-4743-b40f-09482ed6f046",
      "e0353400-9e1c-4d07-86cc-b3d3f964c7fa",
    ],
  },
};
export default lesson;
