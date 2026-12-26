import { arrow, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, rect } from "./parts";

/** The sheet, half way into the die, in the zones that feel different things. */
const zone = (d: string, part: string): Draw =>
  path(d, { part, tone: "action", fill: true });

const press: Draw = [
  path("M270 20V280Q270 300 290 300H390Q410 300 410 280V20", { part: "punch" }),
  cut([rect(90, 172, 164, 40), rect(426, 172, 164, 40)], { part: "holder" }),
  cut(
    [
      [
        [70, 228],
        [232, 228],
        [246, 234],
        [254, 250],
        [254, 390],
        [70, 390],
      ],
      [
        [610, 228],
        [448, 228],
        [434, 234],
        [426, 250],
        [426, 390],
        [610, 390],
      ],
    ],
    { part: "die", back: true },
  ),
  zone("M120 212H232V228H120zM448 212H560V228H448z", "flange"),
  zone(
    "M232 212A38 38 0 0 1 270 250H254A22 22 0 0 0 232 228zM448 212A38 38 0 0 0 410 250H426A22 22 0 0 1 448 228z",
    "bend",
  ),
  zone("M254 250H270V280H254zM410 250H426V280H410z", "wall"),
  zone(
    "M254 280H270A20 20 0 0 0 290 300V316A36 36 0 0 1 254 280zM390 300A20 20 0 0 0 410 280H426A36 36 0 0 1 390 316z",
    "base bend",
  ),
  zone("M290 300H390V316H290z", "base"),
  arrow(340, 40, 340, 110, { part: "punch", tone: "action" }),
  text(340, 150, "punch", { part: "punch" }),
  text(375, 60, "F", { part: "punch", tone: "action" }),
  arrow(170, 90, 170, 160, { part: "holder", tone: "action" }),
  arrow(510, 90, 510, 160, { part: "holder", tone: "action" }),
  text(125, 70, "holder", { part: "holder" }),
  text(555, 112, "F_h", { part: "holder", tone: "action" }),
  text(645, 310, "die", { part: "die" }),
  arrow(60, 220, 104, 220, { part: "flange", tone: "action" }),
  arrow(620, 220, 576, 220, { part: "flange", tone: "action" }),
  text(340, 360, "cup", { part: "base" }),
];

/** A cup seen from the side. `rim` gives the height of the rim at an angle. */
function rim(x: number, y: number, a: number, wave: number, count: number) {
  let d = "";
  for (let i = 0; i <= 72; i++) {
    const angle = (i * Math.PI) / 36;
    const px = x + a * Math.cos(angle);
    const py = y + a * 0.28 * Math.sin(angle) - wave * Math.cos(count * angle);
    d += `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return d;
}
const walls = (x: number, y: number) =>
  `M${x - 60} ${y}V${y + 95}Q${x - 60} ${y + 118} ${x} ${y + 118}Q${x + 60} ${y + 118} ${x + 60} ${y + 95}V${y}`;

const defects: Draw = [
  // Wrinkles in the flange
  path(rim(110, 45, 60, 0, 1), { part: "flange" }),
  path(rim(110, 45, 95, 6, 12), { part: "flange", tone: "action" }),
  path("M50 72V140Q50 163 110 163Q170 163 170 140V72", { part: "flange" }),
  text(230, 100, "wrinkles", { part: "flange", at: "start" }),
  // Tearing near the base
  path(rim(450, 45, 60, 0, 1), { part: "tear" }),
  path(walls(450, 45), { part: "tear" }),
  path("M396 128L412 138L424 128L438 142L452 130L468 142L482 130L496 137", {
    part: "tear",
    tone: "action",
  }),
  text(535, 100, "tearing", { part: "tear", at: "start" }),
  // Ears
  path(rim(110, 260, 60, 11, 4), { part: "ears", tone: "action" }),
  path("M50 252V355Q50 378 110 378Q170 378 170 355V252", { part: "ears" }),
  text(230, 315, "ears", { part: "ears", at: "start" }),
  // Scratches
  path(rim(450, 255, 60, 0, 1), { part: "scratches" }),
  path(walls(450, 255), { part: "scratches" }),
  path("M412 290V350M430 296V362M455 292V345M474 296V360", {
    part: "scratches",
    tone: "action",
  }),
  text(535, 315, "scratches", { part: "scratches", at: "start" }),
];

const lesson: Lesson = {
  id: "deep-drawing",
  course: "ME 2255",
  title: "Deep drawing: from a disc to a cup",
  topics: ["Drawing"],
  asked:
    "Deep drawing came in three finals and in two class tests, with the ratio, the forces and the defects, for up to 10 marks.",
  recap: "write",
  stages: {
    press: {
      label:
        "A punch pushes a sheet into a die. A holder presses on the rim of the sheet. The sheet bends over the edge of the die, and becomes the wall of a cup.",
      draw: press,
    },
    defects: {
      label:
        "Four cups with faults: wrinkles in the rim, a tear near the base, ears at the top edge, scratches on the wall.",
      draw: defects,
    },
    sizes: {
      label:
        "A flat disc with the diameter of the blank. Below it a cup with the diameter of the punch.",
      draw: [
        path("M100 90H580V106H100z", {
          part: "blank",
          tone: "action",
          fill: true,
        }),
        path("M100 78V30M580 78V30", { part: "blank" }),
        arrow(300, 48, 104, 48, { part: "blank" }),
        arrow(380, 48, 576, 48, { part: "blank" }),
        text(340, 48, "D_b", { part: "blank" }),
        text(630, 98, "t", { part: "blank" }),
        arrow(340, 125, 340, 180, { part: "cup" }),
        path(
          "M212 200H228V306Q228 320 242 320H438Q452 320 452 306V200H468V310Q468 336 442 336H238Q212 336 212 310z",
          { part: "cup", tone: "action", fill: true },
        ),
        path("M228 330V385M452 330V385", { part: "cup" }),
        arrow(300, 374, 232, 374, { part: "cup" }),
        arrow(380, 374, 448, 374, { part: "cup" }),
        text(340, 374, "D_p", { part: "cup" }),
      ],
    },
    tests: {
      head: ["Measure", "One stroke if"],
      rows: [
        ["$DR = D_b / D_p$", "$\\le 2$"],
        ["$r = (D_b - D_p)/D_b$", "$\\le 0.5$"],
        ["$t / D_b$", "$\\ge 1$ %"],
      ],
    },
    write: {
      points: [
        "Sketch: punch, holder, die, blank",
        "Bend, straighten, squeeze the rim",
        "$DR \\le 2$, $r \\le 0.5$, $t/D_b \\ge 1$ %",
        "$F = \\pi D_p t(TS)(D_b/D_p - 0.7)$",
        "$F_h = 0.015\\,Y\\pi(D_b^2 - D^2)$, $D = D_p + 2.2\\,t + 2R_d$",
        "Low $F_h$: wrinkles, high $F_h$: tearing",
      ],
    },
  },
  scenes: [
    {
      id: "press",
      title: "A disc becomes a cup",
      lines: [
        {
          say: "A pot, a can, a sink. They have no seam, because each one was a flat disc that a punch pushed into a die.",
          cue: "press:punch,die,base",
        },
        {
          say: "The disc is called the blank. A blank holder presses on its rim, but it still lets the metal slide in.",
          cue: "press:holder,flange",
        },
        {
          say: "Between punch and die there is a gap, ten percent wider than the sheet. A smaller gap would thin the wall. That is called ironing.",
          cue: "press:wall,punch,die",
          formula: "c = 1.1\\,t",
        },
        {
          say: "Nothing is cut off and nothing is added. The metal only changes its shape, so deep drawing is a forming process.",
          cue: "press:flange,bend,wall,base",
          formula: "",
        },
      ],
    },
    {
      id: "stages",
      title: "What the metal goes through",
      lines: [
        {
          say: "First the sheet is bent over the edge of the punch and over the edge of the die.",
          cue: "press:bend",
        },
        {
          say: "Then the bent part is pulled straight in the gap, and becomes the wall.",
          cue: "press:wall",
        },
        {
          say: "New metal has to follow from the rim. It moves to a smaller circle, so it is squeezed all around, and gets thicker.",
          cue: "press:flange",
        },
        {
          say: "Thin sheet does not like to be squeezed. It folds into wrinkles. The holder is there to keep it flat.",
          cue: "press:flange,holder",
        },
      ],
      stop: {
        question:
          "Which part of the sheet wants to wrinkle while the cup is drawn?",
        choices: [
          "The base under the punch",
          "The sheet in the gap",
          "The whole sheet",
          "The rim under the holder",
        ],
        answer: 3,
        because:
          "The rim moves in to a smaller circle. It is pressed together along the circle, and a thin sheet folds there.",
      },
    },
    {
      id: "defects",
      title: "Too loose, too tight",
      lines: [
        {
          say: "If the holder force is too small, wrinkles come in the rim, and later in the wall.",
          cue: "defects:flange",
        },
        {
          say: "If it is too large, the rim cannot slide in. The punch goes on, so the wall gets thin and tears near the base.",
          cue: "defects:tear",
        },
        {
          say: "Sharp edges on punch or die also tear the sheet. A lubricant on the die helps the rim to slide.",
          cue: "defects:tear",
        },
        {
          say: "Rolled sheet is stronger in one direction. This gives ears at the top edge. A rough die leaves scratches.",
          cue: "defects:ears,scratches",
        },
      ],
      stop: {
        question: "The cups tear near the base. What do you try first?",
        choices: [
          "A little less holder force, and oil",
          "More holder force",
          "A larger blank",
          "Sharper edges on the punch",
        ],
        answer: 0,
        because:
          "The rim is held too tightly. Less force and less friction let it slide in, so the wall is not stretched.",
      },
    },
    {
      id: "ratio",
      title: "Is one stroke enough?",
      lines: [
        {
          say: "How deep can you go in one stroke? Compare the diameter of the blank with that of the punch. This is the drawing ratio.",
          cue: "sizes:blank,cup",
          formula: "DR = \\frac{D_b}{D_p}",
        },
        {
          say: "The ratio should not be more than two, and the sheet not thinner than one percent of the blank. If not, draw it in several strokes.",
          cue: "tests:3",
        },
        {
          say: "The force must be known to choose a press. The larger the ratio, the more force the punch needs.",
          cue: "press:punch",
          formula: "F = \\pi D_p t\\,(TS)\\left(\\frac{D_b}{D_p} - 0.7\\right)",
        },
        {
          say: "The holder needs roughly a third of this force. Use this only when the yield strength is not given.",
          cue: "press:holder",
          formula: "F_h \\approx \\tfrac{1}{3} F",
        },
        {
          say: "If you know the yield strength Y, use this formula. The holder presses only on the ring outside the diameter D.",
          cue: "press:holder,flange",
          formula: "F_h = 0.015\\,Y\\pi\\,(D_b^2 - D^2)",
        },
        {
          say: "D is the punch, plus the gap on both sides, plus twice the radius of the die edge.",
          cue: "press:punch,wall,bend",
          formula: "D = D_p + 2.2\\,t + 2R_d",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Start with the sketch, and name the four parts.",
          cue: "write:1",
        },
        {
          say: "Tell what happens to the sheet: bending, straightening, and squeezing in the rim.",
          cue: "write:2",
        },
        {
          say: "In a problem, first check the three limits. Then find the drawing force and the holder force.",
          cue: "write:5",
        },
        {
          say: "For defects, give the cause with each one. Too little force wrinkles, too much force tears.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const Dp = rand.of([50, 60, 70]);
    const Db = Dp + rand.of([35, 40, 45]);
    const t = rand.of([1.5, 2, 2.5]);
    const TS = rand.of([300, 350, 420]);
    const DR = Db / Dp;
    const base = Math.PI * Dp * t * TS;
    const force = base * (DR - 0.7);
    const cup = rand.of([40, 50, 60]);
    const Y = rand.of([170, 210, 240]);
    const R = rand.of([5, 6]);
    const ring = Dp + 2.2 * t + 2 * R;
    const hold = 0.015 * Y * Math.PI * (Db ** 2 - ring ** 2);
    return [
      number(
        `A cup of ${Dp} mm is drawn from a blank of ${Db} mm. What is the drawing ratio?`,
        DR,
        "",
        `$DR = ${Db} / ${Dp} = ${DR.toFixed(2)}$. It is below 2, so one stroke is enough.`,
      ),
      number(
        `A blank of ${Db} mm becomes a cup of ${Dp} mm. The sheet is ${t} mm thick, with ${TS} N/mm² tensile strength. Find the drawing force.`,
        force / 1000,
        "kN",
        `$\\pi \\times ${Dp} \\times ${t} \\times ${TS} = ${base.toFixed(0)}$ N, times $(${DR.toFixed(3)} - 0.7)$ gives ${(force / 1000).toFixed(1)} kN.`,
      ),
      number(
        `A blank of ${Db} mm becomes a cup of ${Dp} mm. The sheet is ${t} mm thick, its yield strength is ${Y} N/mm², and the radius of the die edge ${R} mm. Find the holder force.`,
        hold / 1000,
        "kN",
        `$D = ${Dp} + 2.2 \\times ${t} + 2 \\times ${R} = ${ring.toFixed(1)}$ mm. $F_h = 0.015 \\times ${Y}\\pi(${Db}^2 - ${ring.toFixed(1)}^2) = ${hold.toFixed(0)}$ N.`,
      ),
      number(
        `What is the largest blank that you may draw to a cup of ${cup} mm in one stroke?`,
        2 * cup,
        "mm",
        `$DR \\le 2$, so $D_b \\le 2 \\times ${cup}$ mm.`,
      ),
      sort(
        rand,
        "Was the holder force too low or too high?",
        {
          "Too low": ["Folds in the rim", "Waves in the wall"],
          "Too high": ["A crack near the base", "The wall is stretched thin"],
        },
        "A loose rim folds. A rim that can't slide makes the punch stretch the wall.",
      ),
      order(
        rand,
        "What happens to the sheet? Put it in order.",
        [
          "The holder clamps the blank on the die",
          "The sheet bends over punch and die",
          "The bent part is pulled straight in the gap",
          "The rim moves in and gets thicker",
          "The finished cup is pushed off the punch",
        ],
        "Metal goes from the rim over the edge of the die into the wall.",
      ),
      choice(
        rand,
        "The drawing ratio of a cup is 2.6. What do you do?",
        [
          "Draw it in two or more strokes",
          "Use a holder without force",
          "Use thinner sheet",
          "Make the edge of the die sharp",
        ],
        "Above 2 the wall would tear in one stroke. A wider cup comes first, and is drawn again to the size.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "A cup with 60 mm punch diameter is drawn from a blank of 110 mm. The sheet is 2 mm thick, with $TS = 350$ and $Y = 200$ N/mm². The die edge has a radius of 6 mm. Is one stroke enough? Find the drawing force and the holder force.",
      guide: [
        [1, "$DR = 110/60 = 1.83$, less than 2"],
        [1, "$r = (110 - 60)/110 = 0.45$, less than 0.5"],
        [1, "$t/D_b = 2/110 = 1.8$ %, more than 1 %. So one stroke is enough"],
        [
          2,
          "$F = \\pi \\times 60 \\times 2 \\times 350 (1.833 - 0.7) = 149.5$ kN",
        ],
        [1, "$D = 60 + 2.2 \\times 2 + 2 \\times 6 = 76.4$ mm"],
        [
          2,
          "$F_h = 0.015 \\times 200\\pi(110^2 - 76.4^2) = 59.0$ kN. Without $Y$, estimate $F/3 \\approx 50$ kN",
        ],
      ],
    }),
    () => ({
      ask: "Describe deep drawing with a sketch. Name three defects, and give the cause and the cure of each.",
      guide: [
        [2, "Sketch: punch, blank holder, die, blank"],
        [2, "Bending, straightening in the gap, squeezing of the rim"],
        [1, "Wrinkles: holder force too low, raise it"],
        [
          1,
          "Tearing: force too high or edges too sharp, larger radius and oil",
        ],
        [1, "Ears: sheet stronger in one direction, trim the edge"],
      ],
      figure: {
        label: "A sheet half way into the die, with punch and holder.",
        draw: press,
      },
    }),
  ],
  past: {
    test: [
      "b79eae17-6747-43ef-a4c0-2fea5e4840ea",
      "5a7b88b1-9d01-4992-b020-106179e650b6",
    ],
    final: [
      "b79eae17-6747-43ef-a4c0-2fea5e4840ea",
      "ac950a7c-6c8d-465f-b5ae-1949e8d7a976",
      "d0854010-2fe2-4f85-b09d-7f0b027eb955",
      "516f59d9-09b5-4bbd-894c-e9619ae701ae",
    ],
  },
};
export default lesson;
