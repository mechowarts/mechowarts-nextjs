import { arrow, dot, line, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, quickReturn, rect, tag, turn, type Point } from "./parts";

const mechanism: Draw = [
  quickReturn(80, 45),
  turn(340, 210, 102, -15, -65, { part: "gear", tone: "action" }),
  text(400, 38, "ram", { part: "ram" }),
  tag(545, 215, "bull gear", [482, 215, 455, 215], { part: "gear" }),
  tag(130, 170, "sliding pin", [204, 168, 278, 156], {
    part: "pin",
    tone: "action",
  }),
  tag(130, 330, "slotted lever", [214, 326, 324, 300], { part: "lever" }),
  text(430, 385, "pivot", { part: "pivot" }),
];

/** The two ends of the stroke, with the angles between them. */
const angles: Draw = [
  path("M215 160A110 110 0 1 1 435 160A110 110 0 1 1 215 160", {
    part: "gear",
    dashed: true,
  }),
  dot(325, 160, { part: "gear" }),
  // r / AC is a half, so the pin stands 60 degrees from the line below
  line(325, 380, 173, 117, { part: "ends" }),
  line(325, 380, 477, 117, { part: "ends" }),
  line(325, 160, 325, 380, { part: "ends", dashed: true }),
  path("M325 160L229.7 215M325 160L420.3 215", { part: "ends" }),
  dot(229.7, 215, { part: "ends" }),
  dot(420.3, 215, { part: "ends" }),
  turn(325, 160, 70, 30, -210, { part: "cut", tone: "action" }),
  text(325, 24, "β, cutting", { part: "cut", tone: "action" }),
  turn(325, 160, 44, 150, 30, { part: "back" }),
  text(450, 290, "α, return", { part: "back", at: "start" }),
  line(442, 284, 352, 196, { part: "back" }),
  text(355, 375, "A", { part: "ends" }),
  text(355, 150, "C", { part: "gear" }),
  text(266, 226, "r", { part: "ends" }),
];

/** What moves in the shaper, the planer and the slotter. */
const tool = (x: number, y: number, part: string) =>
  path(
    `M${x - 14} ${y - 70}H${x + 14}V${y - 16}L${x} ${y}L${x - 14} ${y - 16}z`,
    {
      part,
      tone: "action",
      fill: true,
    },
  );
const ring: [Point[], Point[]] = [
  [
    [480, 200],
    [540, 200],
    [540, 320],
    [480, 320],
  ],
  [
    [600, 200],
    [660, 200],
    [660, 320],
    [600, 320],
  ],
];
const three: Draw = [
  cut([rect(20, 220, 170, 90)], { part: "shaper" }),
  tool(105, 220, "shaper"),
  arrow(110, 120, 40, 120, { part: "shaper", tone: "action" }),
  arrow(100, 120, 175, 120, { part: "shaper", tone: "action" }),
  text(105, 350, "shaper", { part: "shaper" }),
  cut([rect(225, 220, 220, 90)], { part: "planer" }),
  tool(300, 220, "planer"),
  tool(375, 220, "planer"),
  arrow(340, 335, 250, 335, { part: "planer", tone: "action" }),
  arrow(330, 335, 420, 335, { part: "planer", tone: "action" }),
  text(335, 375, "planer", { part: "planer" }),
  cut(ring, { part: "slotter" }),
  path("M578 90H606V250L578 262z", {
    part: "slotter",
    tone: "action",
    fill: true,
  }),
  arrow(640, 130, 640, 80, { part: "slotter", tone: "action" }),
  arrow(640, 120, 640, 175, { part: "slotter", tone: "action" }),
  text(570, 350, "slotter", { part: "slotter" }),
];

const lesson: Lesson = {
  id: "shaping",
  course: "ME 2255",
  title: "Shaping and the quick return",
  topics: ["Shaping"],
  asked:
    "The shaper came in four finals from 2019 to 2023: the quick return, the comparison with planer and slotter, the size, and the time.",
  recap: "write",
  stages: {
    mechanism: {
      label:
        "Crank and slotted lever. A pin on the bull gear slides in the slot of a lever. The lever swings about a pivot below, and moves the ram with the tool.",
      draw: mechanism,
    },
    ends: {
      label:
        "The lever at both ends of its swing. It then touches the circle of the pin. The large angle above belongs to the cutting stroke, the small angle below to the return.",
      draw: [
        quickReturn(80, 120, true),
        text(380, 38, "ram", { part: "ram" }),
        text(130, 150, "end", { part: "ends" }),
        text(560, 150, "end", { part: "ends" }),
      ],
    },
    angles: {
      label:
        "The circle of the pin with its centre C, and the pivot A below. Two lines from A touch the circle. Between the touching points lies the large angle beta above and the small angle alpha below.",
      draw: angles,
    },
    worked: {
      head: ["Find", "Work"],
      rows: [
        ["Strokes", "$90 / 0.3 = 300$"],
        ["Time", "$300 / 60 = 5$ min"],
        ["Rate", "$240 \\times 0.3 \\times 1.5 \\times 60$"],
        ["", "$= 6480$ mm³/min"],
      ],
    },
    three: {
      label:
        "In the shaper the tool moves back and forth. In the planer the work moves under fixed tools. In the slotter the tool moves up and down inside a hole.",
      draw: three,
    },
    compare: {
      head: ["", "Shaper", "Planer", "Slotter"],
      rows: [
        ["Moves", "tool", "work", "tool"],
        ["Path", "level", "level", "upright"],
        ["Feed", "work", "tool", "work"],
        ["Work", "small", "large", "keyways"],
        ["Tools", "one", "several", "one"],
      ],
    },
    write: {
      points: [
        "Gear, pin, slotted lever, link, ram",
        "Cut on the long arc, return on the short",
        "$\\cos(\\alpha/2) = r/AC$, ratio $\\beta/\\alpha$",
        "$T = B/(f N)$, $MRR = L f d N$",
        "Size: the longest stroke of the ram",
      ],
    },
  },
  scenes: [
    {
      id: "why",
      title: "Why return quickly?",
      lines: [
        {
          say: "A shaper planes metal. The tool cuts on its way forward, and the table moves the work a little after each stroke.",
          cue: "three:shaper",
        },
        {
          say: "On the way back the tool cuts nothing. This time is lost, so the machine should return faster than it cuts.",
          cue: "three:shaper",
        },
        {
          say: "But the motor turns evenly. How do you get a slow and a fast stroke from it? With a crank and a slotted lever.",
          cue: "mechanism:gear,lever,ram",
        },
      ],
    },
    {
      id: "quick",
      title: "The quick return",
      lines: [
        {
          say: "The motor turns the large bull gear. A pin sits on the gear, and slides in the slot of the lever.",
          cue: "mechanism:gear,pin",
        },
        {
          say: "The lever is fixed at its lower end. So the pin swings it to the left and to the right, and its top pulls the ram.",
          cue: "mechanism:lever,pivot,ram",
        },
        {
          say: "Look at the two ends of the swing. There the lever just touches the circle of the pin.",
          cue: "ends:ends,gear",
        },
        {
          say: "Above, the way from one end to the other is long. Below, it is short. The gear turns evenly, so the short way takes less time.",
          cue: "angles:cut,back,ends",
        },
      ],
      stop: {
        question:
          "The pin moves on the short, lower arc. What does the ram do?",
        choices: [
          "It cuts slowly",
          "It stands still",
          "It cuts quickly",
          "It returns quickly",
        ],
        answer: 3,
        because:
          "On the lower arc the pin is close to the pivot, so the lever swings fast. This is the idle return.",
      },
    },
    {
      id: "ratio",
      title: "How much faster?",
      lines: [
        {
          say: "Half of the return angle sits in a right triangle. Its sides are the crank and the distance from pivot to centre.",
          cue: "angles:back,ends",
          formula: "\\cos\\frac{\\alpha}{2} = \\frac{r}{AC}",
        },
        {
          say: "The cutting angle is the rest of the circle. The ratio of both angles is the ratio of the times.",
          cue: "angles:cut,back",
          formula: "\\frac{\\beta}{\\alpha} = \\frac{360° - \\alpha}{\\alpha}",
        },
        {
          say: "A longer crank gives a longer stroke, and also a quicker return. That is how you set the stroke for your work.",
          cue: "ends:pin,ends,ram",
        },
      ],
      stop: {
        question:
          "The crank is half as long as $AC$. How long does cutting take, compared with the return?",
        choices: [
          "Twice as long",
          "Equally long",
          "Three times as long",
          "Half as long",
        ],
        answer: 0,
        because:
          "$\\cos(\\alpha/2) = 0.5$, so $\\alpha = 120$° and $\\beta = 240$°. The ratio is 2.",
      },
    },
    {
      id: "time",
      title: "How long does a face take?",
      lines: [
        {
          say: "How long does a surface take? Divide its width by the feed, and you have the number of strokes. Here the feed is per stroke.",
          cue: "worked:2",
          formula: "T = \\frac{B}{f\\,N}",
        },
        {
          say: "Each stroke takes off length times feed times depth. Times the strokes in a minute, this is the removal rate.",
          cue: "worked",
          formula: "MRR = L\\,f\\,d\\,N",
        },
      ],
    },
    {
      id: "three",
      title: "Shaper, planer, slotter",
      lines: [
        {
          say: "Large work is too heavy for a shaper. In a planer the table moves with the work, and several tools stand still.",
          cue: "three:planer",
        },
        {
          say: "A slotter is a shaper that stands upright. Its tool goes up and down, and cuts keyways inside a hole.",
          cue: "three:slotter",
        },
        {
          say: "In the exam a table like this earns the marks.",
          cue: "compare",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw gear, pin, lever and ram. Mark the long arc for cutting, and the short one for the return.",
          cue: "write:2",
        },
        {
          say: "Add the formula for the angle, and the ratio.",
          cue: "write:3",
        },
        {
          say: "In a problem, the stroke goes along the length, and the feed across the width.",
          cue: "write:4",
        },
        {
          say: "The size of a shaper is its longest stroke. It makes flat faces, steps, grooves, and slopes.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const B = rand.of([60, 80, 120]);
    const f = rand.of([0.2, 0.25, 0.4]);
    const N = rand.of([40, 50, 75]);
    const L = rand.of([150, 220, 300]);
    const d = rand.of([1, 1.5, 2.5]);
    const AC = rand.of([240, 300, 360]);
    const share = rand.of([0.4, 0.5, 0.6]);
    const half = (Math.acos(share) * 180) / Math.PI;
    return [
      number(
        `A face of ${L} × ${B} mm is shaped along its length, with a feed of ${f} mm per stroke and ${N} strokes a minute. How long does it take?`,
        B / (f * N),
        "min",
        `Strokes: $${B}/${f} = ${Number((B / f).toFixed(1))}$. Time: $${Number((B / f).toFixed(1))}/${N} = ${(B / f / N).toFixed(2)}$ min.`,
      ),
      number(
        `The stroke is ${L} mm, the feed ${f} mm, the depth ${d} mm, with ${N} strokes a minute. Find the removal rate.`,
        L * f * d * N,
        "mm³/min",
        `$${L} \\times ${f} \\times ${d} \\times ${N} = ${Number((L * f * d * N).toFixed(1))}$ mm³/min.`,
      ),
      number(
        `The crank is ${share * AC} mm long, and the pivot is ${AC} mm below the centre of the gear. What is the return angle $\\alpha$?`,
        2 * half,
        "°",
        `$\\cos(\\alpha/2) = ${share * AC}/${AC} = ${share}$, so $\\alpha/2 = ${half.toFixed(1)}$° and $\\alpha = ${(2 * half).toFixed(1)}$°.`,
      ),
      sort(
        rand,
        "Which machine fits?",
        {
          Shaper: ["A flat face on a small block"],
          Planer: [
            "The bed of a lathe, 3 m long",
            "Many equal blocks in one row",
          ],
          Slotter: ["A keyway inside a gear wheel"],
        },
        "Small work: the tool moves. Large work: the table moves. Inside a hole: the tool moves up and down.",
      ),
      order(
        rand,
        "How does the turning of the motor reach the tool?",
        [
          "Motor",
          "Bull gear",
          "Sliding pin",
          "Slotted lever",
          "Ram with the tool",
        ],
        "The gear carries the pin, the pin swings the lever, and the lever moves the ram.",
      ),
      choice(
        rand,
        "You move the pin further from the centre of the gear. What changes?",
        [
          "The stroke gets longer and the return quicker",
          "The stroke gets shorter and the return quicker",
          "Only the number of strokes a minute",
          "The stroke gets longer and the return slower",
        ],
        "A larger $r$ swings the lever further. $\\cos(\\alpha/2) = r/AC$ grows, so $\\alpha$ gets smaller.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Describe the crank and slotted lever mechanism of a shaper with a sketch. Why is the return quicker?",
      guide: [
        [
          1,
          "Sketch: bull gear, crank pin with sliding block, slotted lever, link, ram",
        ],
        [
          1,
          "The pin turns with the gear and slides in the slot, so the lever swings",
        ],
        [
          1,
          "Cutting on the long arc $\\beta$, return on the short arc $\\alpha$",
        ],
        [
          1,
          "Even turning: time ratio $\\beta/\\alpha$ with $\\cos(\\alpha/2) = r/AC$",
        ],
      ],
      figure: {
        label: "Crank and slotted lever with the ram.",
        draw: mechanism,
      },
    }),
    () => ({
      ask: "Compare the shaper, the planer and the slotter in four points. How is the size of a shaper given?",
      guide: [
        [1, "Motion: tool level, work level, tool upright"],
        [1, "Feed: work, tool, work"],
        [1, "Work: small flat faces, large and heavy work, inner keyways"],
        [1, "Size of a shaper: its longest stroke"],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "d3bdbf80-7a83-4750-ab81-f7962afb222a",
      "fb590429-df47-4dc1-be2f-3583f52823df",
      "530c9a4a-8104-4dd1-a76a-63bb42f64222",
      "0c782c0a-e1be-47d8-a8d2-a72900d8a684",
    ],
  },
};
export default lesson;
