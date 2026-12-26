import { arrow, line, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { cut, edge, rect, sand, tag, type Point } from "./parts";

/** A casting like a U. Its legs lean out, or in when `lean` is negative. */
const legs = (x: number, lean: number): Point[] => [
  [x - 72 - lean, 130],
  [x - 48 - lean, 130],
  [x - 48, 262],
  [x + 48, 262],
  [x + 48 + lean, 130],
  [x + 72 + lean, 130],
  [x + 72, 288],
  [x - 72, 288],
];

/** The walls of a moulding box from `left` to `right`. */
const flask = (
  left: number,
  right: number,
  top: number,
  bottom: number,
  part: string,
): Draw =>
  path(`M${left} ${top}V${bottom}M${right} ${top}V${bottom}`, { part });

const allowances: Draw = [
  cut([rect(215, 150, 250, 110)], { part: "part" }),
  edge([rect(175, 115, 330, 180)], { part: "machining", tone: "action" }),
  path("M130 75H550V335H130z", { part: "shrinkage", dashed: true }),
  tag(150, 30, "shrinkage", [150, 50, 150, 94], { part: "shrinkage" }),
  tag(540, 385, "machining", [505, 366, 440, 278], { part: "machining" }),
  text(120, 385, "finished part", { part: "part", at: "start" }),
  line(260, 366, 290, 262, { part: "part" }),
];

const draft: Draw = [
  // Straight sides
  sand(
    [
      [
        [30, 180],
        [95, 180],
        [95, 300],
        [225, 300],
        [225, 180],
        [290, 180],
        [290, 345],
        [30, 345],
      ],
    ],
    { part: "straight" },
  ),
  path("M30 180H80L95 200V300H225V200L240 180H290", { part: "straight" }),
  flask(30, 290, 165, 345, "straight"),
  path("M97 112H223V232H97z", { part: "straight" }),
  arrow(160, 100, 160, 40, { part: "straight" }),
  path("M100 292l9 -8l7 8zM126 294l7 -10l9 10zM200 293l8 -9l9 9z", {
    part: "straight",
    fill: true,
    tone: "action",
  }),
  text(160, 385, "sand breaks", { part: "straight" }),
  // Tapered sides
  sand(
    [
      [
        [390, 180],
        [438, 180],
        [462, 300],
        [578, 300],
        [602, 180],
        [650, 180],
        [650, 345],
        [390, 345],
      ],
    ],
    { part: "taper" },
  ),
  path("M390 180H438L462 300H578L602 180H650", { part: "taper" }),
  flask(390, 650, 165, 345, "taper"),
  path("M438 112H602L578 232H462z", { part: "taper", tone: "action" }),
  arrow(520, 100, 520, 40, { part: "taper", tone: "action" }),
  text(520, 385, "taper: 1° to 3°", { part: "taper", tone: "action" }),
];

const lesson: Lesson = {
  id: "patterns",
  course: "ME 2255",
  title: "Patterns and their allowances",
  topics: ["Patterns and Allowance"],
  asked:
    "A favourite of the first class test, for 4 to 10 marks. Finals ask it for 4 to 6: name the allowances, and explain two with sketches.",
  recap: "write",
  stages: {
    pull: {
      label:
        "A pattern is lifted out of a box full of sand. It leaves a hollow with the same shape.",
      draw: [
        sand(
          [
            [
              [150, 210],
              [252, 210],
              [264, 330],
              [416, 330],
              [428, 210],
              [530, 210],
              [530, 385],
              [150, 385],
            ],
          ],
          { part: "sand" },
        ),
        path("M150 210H252L264 330H416L428 210H530", { part: "sand hollow" }),
        flask(150, 530, 192, 390, "sand"),
        path("M252 50H428L416 170H264z", { part: "pattern", tone: "action" }),
        text(340, 112, "pattern", { part: "pattern", tone: "action" }),
        arrow(475, 165, 475, 60, { part: "pattern", tone: "action" }),
        text(340, 265, "hollow", { part: "hollow" }),
        text(100, 300, "sand", { part: "sand" }),
      ],
    },
    size: {
      label:
        "Three outlines inside each other. The finished part is smallest. The casting is bigger by the metal that is machined off. The pattern is bigger again, for shrinkage.",
      draw: allowances,
    },
    draft: {
      label:
        "Two patterns are lifted out of sand. The one with straight sides breaks the edges of the sand. The tapered one comes free.",
      draw: draft,
    },
    camber: {
      label:
        "A straight pattern gives a casting whose legs have opened. A pattern whose legs lean in gives a straight casting.",
      draw: [
        text(20, 14, "pattern", { at: "start" }),
        text(425, 14, "casting", { at: "start" }),
        [
          { x: 90, y: -72, lean: 0, part: "bad" },
          { x: 500, y: -72, lean: 26, part: "bad" },
          { x: 90, y: 116, lean: -26, part: "good" },
          { x: 500, y: 116, lean: 0, part: "good" },
        ].map(({ x, y, lean, part }) => {
          const ring = legs(x, lean).map(([a, b]): Point => [a, b + y]);
          return x < 200
            ? edge([ring], { part })
            : cut([ring], { part, tone: part === "good" ? "action" : "ink" });
        }),
        arrow(220, 140, 350, 140, { part: "bad" }),
        arrow(220, 335, 350, 335, { part: "good" }),
        text(285, 108, "cools", { part: "bad" }),
        text(285, 303, "cools", { part: "good" }),
      ],
    },
    loose: {
      label:
        "A pattern with a bump on its side, deep in the sand. The main body goes straight up. The bump stays behind, then it is moved sideways and lifted out.",
      draw: [
        sand(
          [
            [
              [90, 170],
              [260, 170],
              [260, 255],
              [195, 255],
              [195, 315],
              [260, 315],
              [260, 345],
              [430, 345],
              [430, 170],
              [590, 170],
              [590, 390],
              [90, 390],
            ],
          ],
          { part: "sand" },
        ),
        path("M90 170H260V255H195V315H260V345H430V170H590", { part: "sand" }),
        flask(90, 590, 152, 395, "sand"),
        path("M262 20H428V195H262z", { part: "body" }),
        text(345, 110, "main body", { part: "body" }),
        arrow(490, 145, 490, 40, { part: "body" }),
        path("M198 258H258V312H198z", {
          part: "piece",
          tone: "action",
          fill: true,
        }),
        arrow(268, 285, 340, 285, { part: "piece", tone: "action" }),
        text(150, 110, "loose piece", { part: "piece", tone: "action" }),
        line(170, 130, 215, 250, { part: "piece", tone: "action" }),
      ],
    },
    types: {
      label:
        "Two more patterns. A split pattern has two halves with pins between them. A match plate has the halves of several patterns on both sides of one plate, with the channel for the metal.",
      draw: [
        path("M40 185V125H85V75H215V125H260V185z", { part: "split" }),
        path("M40 215V275H85V325H215V275H260V215z", { part: "split" }),
        path("M66 178h14v44h-14zM220 178h14v44h-14z", {
          part: "split",
          fill: true,
          tone: "action",
        }),
        text(150, 385, "split", { part: "split" }),
        text(150, 25, "pins", { part: "split", tone: "action" }),
        path("M340 190H660V212H340z", { part: "plate" }),
        path("M365 190V130H450V190M550 190V130H635V190", { part: "plate" }),
        path("M365 212V272H450V212M550 212V272H635V212", { part: "plate" }),
        path("M450 190V174H550V190z", {
          part: "plate",
          fill: true,
          tone: "action",
        }),
        text(500, 385, "match plate", { part: "plate" }),
        text(500, 90, "channel", { part: "plate", tone: "action" }),
        line(500, 110, 500, 170, { part: "plate" }),
      ],
    },
    materials: {
      head: ["Material", "Good", "Weak"],
      rows: [
        ["Wood", "cheap, light", "swells, wears"],
        ["Metal", "exact, lasts", "heavy, costly"],
        ["Plastic", "light, no rust", "breaks easily"],
        ["Foam", "burns away", "one casting"],
      ],
    },
    write: {
      head: ["Allowance", "Why", "Size"],
      rows: [
        ["Shrinkage", "cooling", "+ 1 to 2%"],
        ["Machining", "clean cut", "+ a few mm"],
        ["Draft", "lifting", "1° to 3°"],
        ["Camber", "bending", "bent back"],
        ["Rapping", "shaking", "− a little"],
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "A model of the part",
      lines: [
        {
          say: "To cast a part, you first need a hollow in sand. So you make a model of the part, press sand around it, and pull it out.",
          cue: "pull",
        },
        {
          say: "This model is the pattern. But it must have a slightly different size from the part that you want.",
          cue: "pull:pattern,hollow",
        },
        {
          say: "These planned differences are the pattern allowances. There are five, and each one solves a problem.",
          cue: "pull:pattern",
        },
      ],
    },
    {
      id: "bigger",
      title: "Make it bigger",
      lines: [
        {
          say: "Hot metal shrinks as it cools. So the pattern must be longer. Grey iron needs about ten millimetres for each metre.",
          cue: "size:shrinkage",
          formula: "\\text{extra} = L \\times \\text{shrinkage}",
        },
        {
          say: "Steel shrinks about twice as much. That is why the same pattern can't be used for both.",
          cue: "size:shrinkage",
        },
        {
          say: "A sand casting is rough. Where the drawing asks for a smooth face, add a few millimetres that the machine will cut off.",
          cue: "size:machining,part",
          formula: "",
        },
      ],
      stop: {
        question:
          "A steel casting shrinks 20 mm per metre. It has to be 500 mm long. How much longer is the pattern?",
        choices: ["2 mm", "10 mm", "20 mm", "40 mm"],
        answer: 1,
        because:
          "500 mm is half a metre, so it needs half of 20 mm. The pattern is 510 mm long.",
      },
    },
    {
      id: "shape",
      title: "Change its shape",
      lines: [
        {
          say: "If the sides are straight, they rub on the sand all the way up, and the edges break.",
          cue: "draft:straight",
        },
        {
          say: "So the sides get a taper of one to three degrees. The pattern comes free at once. This is the draft allowance.",
          cue: "draft:taper",
        },
        {
          say: "Some shapes bend when they cool unevenly. The legs of a U open outwards.",
          cue: "camber:bad",
        },
        {
          say: "So bend the pattern the other way. The casting then pulls itself straight. This is the camber or distortion allowance.",
          cue: "camber:good",
        },
        {
          say: "The last one is rapping. You shake the pattern to loosen it, and the hollow grows. So here the pattern is made a little smaller.",
          cue: "pull:hollow,sand",
        },
      ],
      stop: {
        question: "Which allowance makes the pattern smaller?",
        choices: ["Machining", "Shrinkage", "Draft on the outside", "Rapping"],
        answer: 3,
        because:
          "Shaking makes the hollow bigger than the pattern. All the others add material, or only change the shape.",
      },
    },
    {
      id: "types",
      title: "Types and materials",
      lines: [
        {
          say: "Now the types. A simple block is a single piece pattern. A rounder part is split in two, and pins keep the halves in line.",
          cue: "types:split",
        },
        {
          say: "What if there is a bump on the side? It would tear the sand. So the bump is a loose piece.",
          cue: "loose:piece,sand",
        },
        {
          say: "The main body goes up first. Then you slide the loose piece into the empty space, and lift it out.",
          cue: "loose:body,piece",
        },
        {
          say: "For thousands of small castings, use a match plate. One pressing makes both halves of the mould, with the channel in it.",
          cue: "types:plate",
        },
        {
          say: "Wood is the usual material. Metal lasts longer, so it is right for large numbers. Foam stays in the mould and burns away.",
          cue: "materials",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Define the pattern, then the allowance: a planned difference in size or shape.",
          cue: "write",
        },
        {
          say: "Shrinkage and machining make it bigger.",
          cue: "write:2",
        },
        {
          say: "Draft gives it a taper, and camber bends it the other way.",
          cue: "write:4",
        },
        {
          say: "Rapping makes it a little smaller. For each one, draw the pattern and the casting side by side.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const length = rand.of([250, 400, 600, 800]);
    const shrink = rand.of([10, 15, 20]);
    const width = rand.of([80, 100, 120, 150]);
    const side = rand.of([2, 3, 4]);
    return [
      number(
        `A casting has to be ${length} mm long when it is cold. The metal shrinks ${shrink} mm per metre. How much longer must the pattern be?`,
        (length * shrink) / 1000,
        "mm",
        `${length} mm is ${length / 1000} m, so $${length / 1000} \\times ${shrink} = ${(length * shrink) / 1000}$ mm.`,
      ),
      number(
        `A plate is ${width} mm wide after machining, and ${side} mm is cut off on each side. The metal shrinks 10 mm per metre. How wide is the pattern? Give two decimals.`,
        (width + 2 * side) * 1.01,
        "mm",
        `First the casting: $${width} + 2 \\times ${side} = ${width + 2 * side}$ mm. Then 1 percent for shrinkage: ${((width + 2 * side) * 1.01).toFixed(2)} mm.`,
        0.2,
      ),
      sort(
        rand,
        "Which allowance solves each problem?",
        {
          Draft: ["The edge of the sand breaks when the pattern is lifted"],
          Camber: ["The legs of a U shape open while it cools"],
          Machining: ["The face of the casting is too rough for a seal"],
          Rapping: ["Shaking the pattern makes the hollow too big"],
        },
        "Name the problem first, and the allowance follows from it.",
      ),
      choice(
        rand,
        "Why is a loose piece used on a pattern?",
        [
          "A part of the shape sticks out under the sand and would tear it",
          "The pattern would be too heavy to lift in one piece",
          "The metal shrinks more in that place",
          "It lets the metal flow into the mould faster",
        ],
        "The main body leaves first and makes room. Then the piece moves sideways into that room and comes out.",
      ),
      order(
        rand,
        "A pattern with a loose piece is taken out. What comes first?",
        [
          "Ram the sand around the whole pattern",
          "Lift the main body straight up",
          "Slide the loose piece into the empty space",
          "Lift the loose piece out",
        ],
        "The main body has to go first, because the loose piece needs its space.",
      ),
      choice(
        rand,
        "You need 20 000 small castings. Which pattern do you choose?",
        [
          "A metal match plate, because one pressing makes both halves of the mould",
          "A wooden single piece, because it is the cheapest one to make",
          "A loose piece pattern, because it comes out of the sand easily",
          "A foam pattern, because it never has to be taken out",
        ],
        "The plate costs a lot, but it is paid once. It is fast, and the halves always fit. Foam would need a new pattern for every casting.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Define pattern and pattern allowance. Explain any two allowances with neat sketches.",
      guide: [
        [
          1,
          "Pattern: a model of the part that makes the hollow in the sand. Allowance: a planned change of its size or shape",
        ],
        [
          1,
          "Shrinkage: metal shrinks as it cools, so the pattern is larger, about 10 mm per metre for grey iron and 21 for steel",
        ],
        [1, "Sketch: pattern outline around the casting outline"],
        [
          1,
          "Draft: a taper of 1° to 3° on the upright sides, so that the pattern leaves without breaking the sand",
        ],
        [1, "Sketch: straight sides with broken sand, and tapered sides"],
        [1, "Clear labels, and one example with a number"],
      ],
      figure: {
        label:
          "Two patterns are lifted out of sand, one with straight and one with tapered sides.",
        draw: draft,
      },
    }),
    () => ({
      ask: "Name the usual pattern materials. Give one advantage and one limit of each. Which one would you take for 10 castings, and which one for 50 000?",
      guide: [
        [1, "Wood: cheap and easy to shape, but it takes up water and wears"],
        [1, "Metal: exact and long life, but heavy and costly"],
        [1, "Plastic: light, no rust, smooth, but it breaks easily"],
        [1, "10 castings: wood. 50 000 castings: metal, on a match plate"],
      ],
    }),
  ],
  past: {
    test: [
      "13c18578-8ff4-4749-a41e-8e63a57a8ef0",
      "158694f9-95f0-49cf-bbe9-4a9d7fba24f5",
      "c28fd745-aeec-4c32-912e-edda0309172d",
      "2ff45de6-1000-49b3-a13d-45728969c363",
    ],
    final: [
      "3ffae207-a167-4e09-8f13-54142243d9ea",
      "e07dbf6d-fe39-477f-b577-665bddbf16a3",
    ],
  },
};
export default lesson;
